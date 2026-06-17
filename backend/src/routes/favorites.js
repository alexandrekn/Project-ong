import { Router } from "express";
import { query } from "../db/pool.js";
import { requireAuth } from "../middleware/auth.js";
import { httpError } from "../utils/http.js";
import { logBusinessEvent } from "../services/businessObservability.js";

const router = Router();

async function resolvePetId(idOrSlug) {
  if (String(idOrSlug).match(/^[0-9a-f-]{36}$/i)) return idOrSlug;
  const result = await query(`select id from pets where slug = $1`, [idOrSlug]);
  if (!result.rows[0]) throw httpError(404, "Pet não encontrado.");
  return result.rows[0].id;
}

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const result = await query(
      `select p.*
       from favorites f
       join pets p on p.id = f.pet_id
       where f.user_id = $1
       order by f.created_at desc`,
      [req.user.id]
    );
    return res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.post("/:petId", requireAuth, async (req, res, next) => {
  try {
    const petId = await resolvePetId(req.params.petId);
    const result = await query(
      `insert into favorites (user_id, pet_id)
       values ($1, $2)
       on conflict (user_id, pet_id) do nothing
       returning *`,
      [req.user.id, petId]
    );
    await logBusinessEvent({
      req,
      eventCode: "FAVORITE_ADDED",
      action: "Pet favoritado",
      entityType: "pet",
      entityId: petId,
      description: "Usuário adicionou um pet aos favoritos.",
      metadata: { pet_id: petId },
    });
    return res.status(201).json(result.rows[0] || { user_id: req.user.id, pet_id: petId });
  } catch (error) {
    next(error);
  }
});

router.delete("/:petId", requireAuth, async (req, res, next) => {
  try {
    const petId = await resolvePetId(req.params.petId);
    await query(`delete from favorites where user_id = $1 and pet_id = $2`, [req.user.id, petId]);
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
