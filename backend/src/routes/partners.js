import { Router } from "express";
import { query } from "../db/pool.js";
import { pick } from "../utils/http.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const { type } = req.query;
    const values = [];
    const filters = ["is_active = true"];
    if (type) {
      values.push(String(type));
      filters.push(`partner_type = $${values.length}`);
    }
    const result = await query(`select * from partners where ${filters.join(" and ")} order by created_at desc`, values);
    return res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const payload = pick(req.body, ["name", "partner_type", "city", "state", "description", "discount_description", "contact_url", "whatsapp", "image_url", "is_active"]);
    const fields = Object.keys(payload);
    const values = fields.map((field) => payload[field]);
    const placeholders = fields.map((_, index) => `$${index + 1}`);
    const result = await query(`insert into partners (${fields.join(", ")}) values (${placeholders.join(", ")}) returning *`, values);
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

export default router;
