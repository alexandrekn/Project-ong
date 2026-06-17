import { Router } from "express";
import { query } from "../db/pool.js";
import { requireAuth } from "../middleware/auth.js";
import { logBusinessEvent } from "../services/businessObservability.js";

const router = Router();

router.get("/slots", async (_req, res, next) => {
  try {
    const result = await query(
      `select vs.*, o.name as ong_name
       from volunteer_slots vs
       left join ongs o on o.id = vs.ong_id
       where vs.slot_date >= current_date
       order by vs.slot_date asc, vs.start_time asc`
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.post("/signups", requireAuth, async (req, res, next) => {
  try {
    const result = await query(
      `insert into volunteer_signups (user_id, slot_id, ong_id, status, notes)
       values ($1, $2, $3, $4, $5)
       returning *`,
      [req.user.id, req.body.slot_id || null, req.body.ong_id || null, req.body.status || "pending", req.body.notes || null]
    );
    await logBusinessEvent({
      req,
      eventCode: "VOLUNTEER_SIGNUP",
      action: "Inscrição de voluntariado",
      entityType: "volunteer_signup",
      entityId: result.rows[0].id,
      description: "Usuário se cadastrou para ajudar como voluntário.",
      metadata: { slot_id: result.rows[0].slot_id, ong_id: result.rows[0].ong_id, status: result.rows[0].status },
    });
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

export default router;
