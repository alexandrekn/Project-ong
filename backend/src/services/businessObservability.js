import { trace } from "@opentelemetry/api";
import { query } from "../db/pool.js";
import { addLog } from "../middleware/observability.js";

const EVENT_LABELS = {
  LOGIN: "Login de usuário",
  REGISTER: "Cadastro de usuário",
  RF001: "Cadastro de animal",
  RF002: "Solicitação de adoção",
  RF003: "Agendamento de videochamada",
  RF004: "Mensagem no chat",
  RF005: "Doação realizada",
  PET_VIEWED: "Animal visualizado",
  FORUM_POST_CREATED: "Post no fórum",
  FORUM_COMMENT_CREATED: "Comentário no fórum",
  VOLUNTEER_SIGNUP: "Inscrição de voluntariado",
  ADOPTION_STATUS_UPDATED: "Status de adoção atualizado",
  FAVORITE_ADDED: "Pet favoritado",
};

export function eventLabel(eventCode) {
  return EVENT_LABELS[eventCode] || eventCode || "Evento do sistema";
}

function safeUuid(value) {
  return value && String(value).match(/^[0-9a-f-]{36}$/i) ? value : null;
}

function normalizeMetadata(metadata = {}) {
  if (!metadata || typeof metadata !== "object") return {};
  return metadata;
}

export async function logBusinessEvent({
  req,
  eventCode,
  eventType = "business",
  action,
  entityType = null,
  entityId = null,
  entityName = null,
  description = null,
  userId = null,
  userName = null,
  metadata = {},
  severity = "info",
} = {}) {
  const resolvedUserId = safeUuid(userId || req?.user?.id);
  const resolvedUserName = userName || req?.user?.full_name || req?.user?.email || "Visitante";
  const resolvedAction = action || eventLabel(eventCode);
  const traceId = req?.traceId || null;

  const event = {
    trace_id: traceId,
    event_code: eventCode || "BUSINESS_EVENT",
    event_type: eventType,
    severity,
    user_id: resolvedUserId,
    user_name: resolvedUserName,
    action: resolvedAction,
    entity_type: entityType,
    entity_id: safeUuid(entityId),
    entity_name: entityName,
    description,
    metadata: normalizeMetadata(metadata),
  };


  const activeSpan = trace.getActiveSpan();
  if (activeSpan) {
    activeSpan.addEvent(`petconecta.${event.event_code}`, {
      "petconecta.event_type": event.event_type,
      "petconecta.action": event.action,
      "petconecta.user_name": event.user_name,
      "petconecta.entity_type": event.entity_type || "",
      "petconecta.entity_name": event.entity_name || "",
      "petconecta.severity": event.severity,
    });
  }

  try {
    const result = await query(
      `insert into event_logs (
        trace_id, event_code, event_type, severity, user_id, user_name,
        action, entity_type, entity_id, entity_name, description, metadata
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb)
      returning *`,
      [
        event.trace_id,
        event.event_code,
        event.event_type,
        event.severity,
        event.user_id,
        event.user_name,
        event.action,
        event.entity_type,
        event.entity_id,
        event.entity_name,
        event.description,
        JSON.stringify(event.metadata),
      ]
    );

    addLog(severity === "error" ? "error" : "info", "business_event", {
      trace_id: traceId,
      event_code: event.event_code,
      usuario: resolvedUserName,
      acao: resolvedAction,
      entidade: entityName || entityId || null,
    });

    return result.rows[0];
  } catch (error) {
    addLog("warn", "business_event_not_persisted", {
      trace_id: traceId,
      event_code: event.event_code,
      error_message: error.message,
    });
    return null;
  }
}

export async function recordAdoptionTrace({
  req,
  adoptionRequestId,
  petId = null,
  ongId = null,
  actorUserId = null,
  stepCode,
  stepOrder,
  title,
  description = null,
  status = "completed",
  metadata = {},
} = {}) {
  const adoptionId = safeUuid(adoptionRequestId);
  if (!adoptionId) return null;

  try {
    const result = await query(
      `insert into adoption_trace_steps (
        adoption_request_id, pet_id, ong_id, actor_user_id, trace_id,
        step_code, step_order, title, description, status, metadata
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb)
      returning *`,
      [
        adoptionId,
        safeUuid(petId),
        safeUuid(ongId),
        safeUuid(actorUserId || req?.user?.id),
        req?.traceId || null,
        stepCode,
        stepOrder,
        title,
        description,
        status,
        JSON.stringify(normalizeMetadata(metadata)),
      ]
    );

    await logBusinessEvent({
      req,
      eventCode: stepCode,
      eventType: "adoption_trace",
      action: title,
      entityType: "adoption_request",
      entityId: adoptionId,
      entityName: metadata?.pet_name || null,
      description,
      userId: actorUserId,
      metadata: { step_order: stepOrder, status, ...normalizeMetadata(metadata) },
    });

    return result.rows[0];
  } catch (error) {
    addLog("warn", "adoption_trace_not_persisted", {
      trace_id: req?.traceId,
      adoption_request_id: adoptionId,
      step_code: stepCode,
      error_message: error.message,
    });
    return null;
  }
}

export function adoptionStepFromStatus(status, currentStep) {
  if (status === "approved") {
    return { stepCode: "ADOPTION_APPROVED", stepOrder: 4, title: "ONG aprovou a adoção", status: "completed" };
  }
  if (status === "rejected") {
    return { stepCode: "ADOPTION_REJECTED", stepOrder: currentStep || 4, title: "ONG recusou a adoção", status: "failed" };
  }
  if (status === "completed") {
    return { stepCode: "ADOPTION_COMPLETED", stepOrder: 5, title: "Adoção concluída", status: "completed" };
  }
  if (status === "cancelled") {
    return { stepCode: "ADOPTION_CANCELLED", stepOrder: currentStep || 1, title: "Adoção cancelada", status: "failed" };
  }
  return { stepCode: "ADOPTION_STATUS_UPDATED", stepOrder: currentStep || 1, title: "Status da adoção atualizado", status: "completed" };
}

export async function getBusinessMetrics({ days = 30 } = {}) {
  const periodDays = Number.isFinite(Number(days)) ? Math.max(1, Number(days)) : 30;

  const result = await query(
    `with params as (
       select now() - ($1::int * interval '1 day') as since
     )
     select
       (select count(*)::int from users) as total_users,
       (select count(*)::int from users, params where coalesce(last_login_at, created_at) >= params.since) as active_users,
       (select count(*)::int from pets) as total_pets,
       (select count(*)::int from pets where status in ('available', 'urgent')) as available_pets,
       (select count(*)::int from pets where status = 'adopted') as adopted_pets,
       (select count(*)::int from pets, params where pets.created_at >= params.since) as pets_registered_period,
       (select count(*)::int from adoption_requests) as total_adoption_requests,
       (select count(*)::int from adoption_requests where status = 'completed') as completed_adoptions,
       (select count(*)::int from adoption_requests where status in ('analysis', 'approved')) as open_adoption_requests,
       (select count(*)::int from adoption_requests, params where adoption_requests.created_at >= params.since) as adoption_requests_period,
       (select count(*)::int from donations) as total_donations,
       coalesce((select sum(amount)::numeric(12,2) from donations where status = 'paid'), 0) as paid_donations_amount,
       coalesce((select sum(amount)::numeric(12,2) from donations, params where donations.created_at >= params.since and status = 'paid'), 0) as paid_donations_amount_period,
       (select count(*)::int from messages) as total_chat_messages,
       (select count(*)::int from messages, params where messages.created_at >= params.since) as chat_messages_period,
       (select count(*)::int from forum_posts) as forum_posts,
       (select count(*)::int from volunteer_signups) as volunteer_signups,
       (select count(*)::int from event_logs, params where event_logs.created_at >= params.since) as events_period`,
    [periodDays]
  );

  return { period_days: periodDays, ...result.rows[0] };
}

export async function getEventLogs({ limit = 80, eventCode, eventType, userId, entityType } = {}) {
  const filters = [];
  const values = [];

  if (eventCode) {
    values.push(eventCode);
    filters.push(`event_code = $${values.length}`);
  }
  if (eventType) {
    values.push(eventType);
    filters.push(`event_type = $${values.length}`);
  }
  if (userId) {
    values.push(userId);
    filters.push(`user_id::text = $${values.length}`);
  }
  if (entityType) {
    values.push(entityType);
    filters.push(`entity_type = $${values.length}`);
  }

  values.push(Math.min(Math.max(Number(limit) || 80, 1), 250));
  const limitPlaceholder = `$${values.length}`;

  const result = await query(
    `select id, trace_id, event_code, event_type, severity, user_id, user_name,
            action, entity_type, entity_id, entity_name, description, metadata, created_at
     from event_logs
     ${filters.length ? `where ${filters.join(" and ")}` : ""}
     order by created_at desc
     limit ${limitPlaceholder}`,
    values
  );

  return result.rows;
}

export async function getAdoptionTrace(adoptionRequestId) {
  const result = await query(
    `select ats.*, u.full_name as actor_name, p.name as pet_name, o.name as ong_name
     from adoption_trace_steps ats
     left join users u on u.id = ats.actor_user_id
     left join pets p on p.id = ats.pet_id
     left join ongs o on o.id = ats.ong_id
     where ats.adoption_request_id::text = $1
     order by ats.step_order asc, ats.created_at asc`,
    [adoptionRequestId]
  );

  return result.rows;
}
