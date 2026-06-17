import { Router } from "express";
import { query } from "../db/pool.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const result = await query(
      `select * from notifications where user_id = $1 order by created_at desc`,
      [req.user.id]
    );
    return res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/read", requireAuth, async (req, res, next) => {
  try {
    const result = await query(
      `update notifications set read_at = now()
       where id::text = $1 and user_id = $2
       returning *`,
      [req.params.id, req.user.id]
    );
    return res.json(result.rows[0] || { id: req.params.id, read_at: new Date().toISOString() });
  } catch (error) {
    next(error);
  }
});

export default router;
