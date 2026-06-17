import { Router } from "express";
import { query } from "../db/pool.js";
import { requireAuth } from "../middleware/auth.js";
import { httpError, toSlug } from "../utils/http.js";
import { logBusinessEvent } from "../services/businessObservability.js";

const router = Router();

function canManageOng(user) {
  return user && ["ong_admin", "admin"].includes(user.role);
}

router.get("/", async (_req, res, next) => {
  try {
    const result = await query(`select * from ongs where is_active = true order by name`);
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.get("/mine", requireAuth, async (req, res, next) => {
  try {
    if (!canManageOng(req.user)) {
      throw httpError(403, "Somente contas de ONG podem acessar esta área.");
    }

    if (!req.user.ong_id) {
      return res.json({ ong: null });
    }

    const result = await query(`select * from ongs where id = $1 limit 1`, [req.user.ong_id]);

    return res.json({ ong: result.rows[0] || null });
  } catch (error) {
    next(error);
  }
});

router.post("/mine", requireAuth, async (req, res, next) => {
  try {
    if (!canManageOng(req.user)) {
      throw httpError(403, "Somente contas de ONG podem cadastrar dados da ONG.");
    }

    const {
      name,
      city,
      state = "RS",
      pix_key,
      whatsapp,
      email,
      website_url,
      social_url,
      description,
      history,
      image_url,
    } = req.body;

    if (!name) throw httpError(400, "Informe o nome da ONG.");

    let result;

    if (req.user.ong_id) {
      result = await query(
        `update ongs
         set name = $1,
             city = $2,
             state = $3,
             pix_key = $4,
             whatsapp = $5,
             email = $6,
             website_url = $7,
             social_url = $8,
             description = $9,
             history = $10,
             image_url = $11
         where id = $12
         returning *`,
        [
          name,
          city || null,
          state || "RS",
          pix_key || null,
          whatsapp || null,
          email || req.user.email,
          website_url || null,
          social_url || null,
          description || null,
          history || null,
          image_url || null,
          req.user.ong_id,
        ]
      );
    } else {
      result = await query(
        `insert into ongs
          (name, slug, city, state, pix_key, whatsapp, email, website_url, social_url, description, history, image_url)
         values
          ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         returning *`,
        [
          name,
          `${toSlug(name)}-${Date.now()}`,
          city || null,
          state || "RS",
          pix_key || null,
          whatsapp || null,
          email || req.user.email,
          website_url || null,
          social_url || null,
          description || null,
          history || null,
          image_url || null,
        ]
      );

      await query(`update users set ong_id = $1 where id = $2`, [result.rows[0].id, req.user.id]);
    }

    const ong = result.rows[0];

    await logBusinessEvent({
      req,
      eventCode: "ONG_PROFILE",
      action: "Cadastro ou atualização de ONG",
      entityType: "ong",
      entityId: ong.id,
      entityName: ong.name,
      description: `Dados da ONG ${ong.name} salvos.`,
      metadata: { ong_id: ong.id },
    });

    return res.json(ong);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const ong = await query(`select * from ongs where id::text = $1 or slug = $1 limit 1`, [req.params.id]);

    if (!ong.rows[0]) throw httpError(404, "ONG não encontrada.");

    const pets = await query(
      `select * from pets where ong_id = $1 and status <> 'inactive' order by is_featured desc, created_at desc`,
      [ong.rows[0].id]
    );

    res.json({ ...ong.rows[0], pets: pets.rows });
  } catch (error) {
    next(error);
  }
});

export default router;