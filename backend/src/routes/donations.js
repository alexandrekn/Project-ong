import { Router } from "express";
import { query } from "../db/pool.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { httpError } from "../utils/http.js";
import { logBusinessEvent } from "../services/businessObservability.js";

const router = Router();

router.post("/", optionalAuth, async (req, res, next) => {
  try {
    const amount = Number(req.body.amount);
    if (!amount || amount <= 0) throw httpError(400, "Informe um valor válido para a doação.");

    const payload = {
      user_id: req.body.user_id || req.user?.id || null,
      ong_id: req.body.ong_id || null,
      campaign_id: req.body.campaign_id || null,
      amount,
      payment_method: req.body.payment_method || "pix",
      status: req.body.status || "pending",
      donor_name: req.body.donor_name || req.user?.full_name || null,
      donor_email: req.body.donor_email || req.user?.email || null,
      message: req.body.message || null,
    };

    const fields = Object.keys(payload);
    const values = fields.map((field) => payload[field]);
    const placeholders = fields.map((_, index) => `$${index + 1}`);
    const result = await query(`insert into donations (${fields.join(", ")}) values (${placeholders.join(", ")}) returning *`, values);
    const donation = result.rows[0];
    await logBusinessEvent({
      req,
      eventCode: "RF005",
      action: "Doação realizada",
      entityType: "donation",
      entityId: donation.id,
      entityName: donation.donor_name || donation.donor_email || "Doador",
      description: `Doação de R$ ${Number(donation.amount).toFixed(2)} registrada no sistema.`,
      userId: donation.user_id,
      userName: donation.donor_name || req.user?.full_name || "Doador visitante",
      metadata: { rf: "RF005", amount: Number(donation.amount), status: donation.status, ong_id: donation.ong_id, campaign_id: donation.campaign_id },
    });
    res.status(201).json(donation);
  } catch (error) {
    next(error);
  }
});

router.get("/mine", requireAuth, async (req, res, next) => {
  try {
    const result = await query(
      `select d.*, o.name as ong_name, o.image_url as ong_image_url
       from donations d
       left join ongs o on o.id = d.ong_id
       where d.user_id = $1
       order by d.created_at desc`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

export default router;
