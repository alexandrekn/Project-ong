import { Router } from "express";
import { query } from "../db/pool.js";
import { pick } from "../utils/http.js";

const router = Router();

router.get("/", async (_req, res, next) => {
  try {
    const result = await query(
      `select c.*, o.name as ong_name, o.slug as ong_slug, o.image_url as ong_image_url
       from campaigns c
       left join ongs o on o.id = c.ong_id
       where c.is_active = true
       order by c.created_at desc`
    );
    return res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const payload = pick(req.body, ["ong_id", "title", "campaign_type", "description", "goal_text", "goal_amount", "raised_amount", "image_url", "starts_at", "ends_at", "is_active"]);
    const fields = Object.keys(payload);
    const values = fields.map((field) => payload[field]);
    const placeholders = fields.map((_, index) => `$${index + 1}`);
    const result = await query(`insert into campaigns (${fields.join(", ")}) values (${placeholders.join(", ")}) returning *`, values);
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

export default router;
