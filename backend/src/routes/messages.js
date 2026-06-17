import { Router } from "express";
import { query } from "../db/pool.js";
import { requireAuth } from "../middleware/auth.js";
import { httpError } from "../utils/http.js";
import { logBusinessEvent } from "../services/businessObservability.js";

const router = Router();

router.get("/:conversationId", requireAuth, async (req, res, next) => {
  try {
    const result = await query(
      `select m.*, u.full_name as sender_name, u.avatar_url as sender_avatar_url
       from messages m
       left join users u on u.id = m.sender_id
       where m.conversation_id = $1
       order by m.created_at asc`,
      [req.params.conversationId]
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.post("/conversations", requireAuth, async (req, res, next) => {
  try {
    const payload = {
      user_id: req.user.id,
      ong_id: req.body.ong_id || null,
      pet_id: req.body.pet_id || null,
      conversation_type: req.body.conversation_type || "adoption",
      status: req.body.status || "open",
    };

    const result = await query(
      `insert into conversations (user_id, ong_id, pet_id, conversation_type, status)
       values ($1, $2, $3, $4, $5)
       returning *`,
      [payload.user_id, payload.ong_id, payload.pet_id, payload.conversation_type, payload.status]
    );
    await logBusinessEvent({
      req,
      eventCode: "CONVERSATION_CREATED",
      action: "Conversa criada",
      entityType: "conversation",
      entityId: result.rows[0].id,
      description: "Usuário iniciou uma conversa no PetConecta.",
      metadata: { conversation_type: result.rows[0].conversation_type, pet_id: result.rows[0].pet_id, ong_id: result.rows[0].ong_id },
    });
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    if (!req.body.conversation_id) throw httpError(400, "Informe a conversa.");
    if (!req.body.body) throw httpError(400, "Escreva a mensagem.");
    const result = await query(
      `insert into messages (conversation_id, sender_id, body)
       values ($1, $2, $3)
       returning *`,
      [req.body.conversation_id, req.user.id, req.body.body]
    );
    const message = result.rows[0];
    await logBusinessEvent({
      req,
      eventCode: "RF004",
      action: "Mensagem no chat",
      entityType: "message",
      entityId: message.id,
      description: "Usuário enviou uma mensagem no chat.",
      metadata: { rf: "RF004", conversation_id: message.conversation_id },
    });
    res.status(201).json(message);
  } catch (error) {
    next(error);
  }
});

export default router;
