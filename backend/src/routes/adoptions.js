import { Router } from "express";
import { query } from "../db/pool.js";
import { requireAuth } from "../middleware/auth.js";
import { httpError, pick } from "../utils/http.js";
import { adoptionStepFromStatus, logBusinessEvent, recordAdoptionTrace } from "../services/businessObservability.js";

const router = Router();

async function resolvePet(idOrSlug) {
  const result = await query(
    `select p.id, p.name, p.slug, p.ong_id, o.name as ong_name
     from pets p
     left join ongs o on o.id = p.ong_id
     where p.id::text = $1 or p.slug = $1
     limit 1`,
    [idOrSlug]
  );
  if (!result.rows[0]) throw httpError(404, "Pet não encontrado.");
  return result.rows[0];
}

router.post("/", requireAuth, async (req, res, next) => {
  try {
    if (!req.body.pet_id) throw httpError(400, "Informe o pet da solicitação de adoção.");

    const pet = await resolvePet(req.body.pet_id);
    const payload = {
      pet_id: pet.id,
      adopter_id: req.user.id,
      ong_id: req.body.ong_id || pet.ong_id || null,
      status: req.body.status || "analysis",
      current_step: req.body.current_step || 3,
      motivation: req.body.motivation || null,
      home_type: req.body.home_type || null,
      has_other_pets: req.body.has_other_pets ?? null,
      has_children: req.body.has_children ?? null,
      notes: req.body.notes || null,
    };

    const fields = Object.keys(payload);
    const values = fields.map((field) => payload[field]);
    const placeholders = fields.map((_, index) => `$${index + 1}`);

    const result = await query(
      `insert into adoption_requests (${fields.join(", ")})
       values (${placeholders.join(", ")})
       returning *`,
      values
    );

    const adoption = result.rows[0];

    await logBusinessEvent({
      req,
      eventCode: "RF002",
      action: "Solicitou adoção",
      entityType: "adoption_request",
      entityId: adoption.id,
      entityName: pet.name,
      description: `${req.user.full_name} solicitou adoção do animal ${pet.name}.`,
      metadata: {
        rf: "RF002",
        pet_id: pet.id,
        pet_name: pet.name,
        ong_id: adoption.ong_id,
        ong_name: pet.ong_name,
        current_step: adoption.current_step,
      },
    });

    await recordAdoptionTrace({
      req,
      adoptionRequestId: adoption.id,
      petId: pet.id,
      ongId: adoption.ong_id,
      stepCode: "PET_VIEWED",
      stepOrder: 1,
      title: "Usuário visualizou animal",
      description: "O adotante visualizou o perfil do animal antes de solicitar a adoção.",
      metadata: { pet_name: pet.name, ong_name: pet.ong_name },
    });

    await recordAdoptionTrace({
      req,
      adoptionRequestId: adoption.id,
      petId: pet.id,
      ongId: adoption.ong_id,
      stepCode: "ADOPTION_FORM_FILLED",
      stepOrder: 2,
      title: "Preencheu formulário",
      description: "O adotante enviou as primeiras informações para análise.",
      metadata: { pet_name: pet.name, home_type: adoption.home_type },
    });

    await recordAdoptionTrace({
      req,
      adoptionRequestId: adoption.id,
      petId: pet.id,
      ongId: adoption.ong_id,
      stepCode: "ONG_ANALYSIS_STARTED",
      stepOrder: 3,
      title: "ONG analisa pedido",
      description: "A solicitação foi enviada para a ONG responsável.",
      metadata: { pet_name: pet.name, ong_name: pet.ong_name },
    });

    res.status(201).json(adoption);
  } catch (error) {
    next(error);
  }
});

router.get("/mine", requireAuth, async (req, res, next) => {
  try {
    const result = await query(
      `select ar.*, p.name as pet_name, p.image_url as pet_image_url, p.breed as pet_breed, o.name as ong_name
       from adoption_requests ar
       left join pets p on p.id = ar.pet_id
       left join ongs o on o.id = ar.ong_id
       where ar.adopter_id = $1
       order by ar.created_at desc`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const result = await query(
      `select ar.*, row_to_json(p.*) as pet
       from adoption_requests ar
       left join pets p on p.id = ar.pet_id
       where ar.id::text = $1
       limit 1`,
      [req.params.id]
    );

    if (!result.rows[0]) throw httpError(404, "Processo de adoção não encontrado.");

    const docs = await query(`select * from adoption_documents where adoption_request_id = $1 order by created_at`, [result.rows[0].id]);
    const trace = await query(`select * from adoption_trace_steps where adoption_request_id = $1 order by step_order, created_at`, [result.rows[0].id]);
    res.json({ ...result.rows[0], adoption_documents: docs.rows, adoption_trace_steps: trace.rows });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/status", requireAuth, async (req, res, next) => {
  try {
    const payload = pick(req.body, ["status", "current_step", "notes", "responsibility_term_accepted_at"]);
    const fields = Object.keys(payload);
    if (!fields.length) throw httpError(400, "Nenhum campo válido enviado.");
    const setSql = fields.map((field, index) => `${field} = $${index + 2}`).join(", ");
    const values = [req.params.id, ...fields.map((field) => payload[field])];

    const result = await query(
      `update adoption_requests set ${setSql}
       where id::text = $1
       returning *`,
      values
    );
    if (!result.rows[0]) throw httpError(404, "Processo de adoção não encontrado.");

    const adoption = result.rows[0];
    const pet = await query(`select name from pets where id = $1`, [adoption.pet_id]);
    const step = adoptionStepFromStatus(adoption.status, adoption.current_step);

    if (adoption.status === "completed") {
      await query(`update pets set status = 'adopted' where id = $1`, [adoption.pet_id]);
    }

    await recordAdoptionTrace({
      req,
      adoptionRequestId: adoption.id,
      petId: adoption.pet_id,
      ongId: adoption.ong_id,
      stepCode: step.stepCode,
      stepOrder: step.stepOrder,
      title: step.title,
      description: `Status atual: ${adoption.status}.`,
      status: step.status,
      metadata: { pet_name: pet.rows[0]?.name, adoption_status: adoption.status },
    });

    res.json(adoption);
  } catch (error) {
    next(error);
  }
});

router.post("/:id/video-calls", requireAuth, async (req, res, next) => {
  try {
    if (!req.body.scheduled_at) throw httpError(400, "Informe a data e horário da videochamada.");

    const adoptionResult = await query(
      `select ar.*, p.name as pet_name, o.name as ong_name
       from adoption_requests ar
       left join pets p on p.id = ar.pet_id
       left join ongs o on o.id = ar.ong_id
       where ar.id::text = $1
       limit 1`,
      [req.params.id]
    );
    const adoption = adoptionResult.rows[0];
    if (!adoption) throw httpError(404, "Processo de adoção não encontrado.");

    const result = await query(
      `insert into video_calls (adoption_request_id, pet_id, ong_id, user_id, scheduled_at, meeting_url, status, notes)
       values ($1,$2,$3,$4,$5,$6,$7,$8)
       returning *`,
      [
        adoption.id,
        adoption.pet_id,
        adoption.ong_id,
        req.user.id,
        req.body.scheduled_at,
        req.body.meeting_url || null,
        req.body.status || "scheduled",
        req.body.notes || null,
      ]
    );

    await logBusinessEvent({
      req,
      eventCode: "RF003",
      action: "Agendamento de videochamada",
      entityType: "video_call",
      entityId: result.rows[0].id,
      entityName: adoption.pet_name,
      description: `Videochamada agendada para o processo de adoção de ${adoption.pet_name}.`,
      metadata: { rf: "RF003", adoption_request_id: adoption.id, scheduled_at: result.rows[0].scheduled_at },
    });

    await recordAdoptionTrace({
      req,
      adoptionRequestId: adoption.id,
      petId: adoption.pet_id,
      ongId: adoption.ong_id,
      stepCode: "RF003",
      stepOrder: 4,
      title: "Videochamada agendada",
      description: "A conversa por vídeo foi marcada entre adotante e ONG.",
      metadata: { pet_name: adoption.pet_name, scheduled_at: result.rows[0].scheduled_at },
    });

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

export default router;
