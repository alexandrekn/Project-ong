import { Router } from "express";
import { query } from "../db/pool.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { httpError, pick, toSlug } from "../utils/http.js";
import { logBusinessEvent } from "../services/businessObservability.js";

const router = Router();

function withAgeLabel(pet) {
  if (!pet) return pet;

  return {
    ...pet,
    ong_name: pet.ong_name,
    age_label:
      pet.age_label ||
      (pet.age_years
        ? `${pet.age_years} ano${pet.age_years > 1 ? "s" : ""}`
        : `${pet.age_months || 0} meses`),
  };
}

function canManagePets(user) {
  return user && ["ong_admin", "admin"].includes(user.role);
}

function normalizeMediaUrls(input) {
  if (!input) return [];

  if (Array.isArray(input)) {
    return input
      .map((item) => {
        if (typeof item === "string") return item;
        return item?.url;
      })
      .filter(Boolean);
  }

  if (typeof input === "string") return [input];

  return [];
}

const PET_SELECT = `
  p.*,
  o.name as ong_name,
  o.slug as ong_slug,
  o.whatsapp as ong_whatsapp,
  o.image_url as ong_image_url
`;

router.get("/", optionalAuth, async (req, res, next) => {
  try {
    const { species, featured, urgent, ong_id, search } = req.query;
    const filters = ["p.status <> 'inactive'"];
    const values = [];

    if (species) {
      values.push(String(species));
      filters.push(`lower(p.species) = lower($${values.length})`);
    }

    if (featured === "true") filters.push("p.is_featured = true");
    if (urgent === "true") filters.push("(p.is_urgent = true or p.status = 'urgent')");

    if (ong_id) {
      values.push(String(ong_id));
      filters.push(`(p.ong_id::text = $${values.length} or o.slug = $${values.length})`);
    }

    if (search) {
      values.push(`%${String(search).toLowerCase()}%`);
      filters.push(`(
        lower(p.name) like $${values.length} or
        lower(coalesce(p.breed, '')) like $${values.length} or
        lower(coalesce(p.city, '')) like $${values.length} or
        lower(coalesce(o.name, '')) like $${values.length}
      )`);
    }

    const result = await query(
      `select ${PET_SELECT}
       from pets p
       left join ongs o on o.id = p.ong_id
       where ${filters.join(" and ")}
       order by p.is_urgent desc, p.is_featured desc, p.created_at desc`,
      values
    );

    res.json(result.rows.map(withAgeLabel));
  } catch (error) {
    next(error);
  }
});

router.get("/:id", optionalAuth, async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      `select ${PET_SELECT}
       from pets p
       left join ongs o on o.id = p.ong_id
       where p.id::text = $1 or p.slug = $1
       limit 1`,
      [id]
    );

    if (!result.rows[0]) throw httpError(404, "Pet não encontrado.");

    const media = await query(
      `select id, media_type, url, caption, sort_order, created_at
       from pet_media
       where pet_id = $1
       order by sort_order, created_at`,
      [result.rows[0].id]
    );

    const pet = withAgeLabel({ ...result.rows[0], pet_media: media.rows });

    await logBusinessEvent({
      req,
      eventCode: "PET_VIEWED",
      eventType: "adoption_trace",
      action: "Usuário visualizou animal",
      entityType: "pet",
      entityId: pet.id,
      entityName: pet.name,
      description: "Visualização do perfil do animal para possível adoção.",
      metadata: { pet_slug: pet.slug, ong_name: pet.ong_name, species: pet.species },
    });

    res.json(pet);
  } catch (error) {
    next(error);
  }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    if (!canManagePets(req.user)) {
      throw httpError(403, "Somente contas de ONG podem cadastrar animais.");
    }

    const allowed = [
      "ong_id",
      "name",
      "slug",
      "species",
      "breed",
      "gender",
      "age_years",
      "age_months",
      "size",
      "city",
      "state",
      "image_url",
      "video_url",
      "status",
      "status_label",
      "is_featured",
      "is_urgent",
      "vaccinated",
      "neutered",
      "description",
      "history",
      "tags",
    ];

    const payload = pick(req.body, allowed);
    const mediaUrls = normalizeMediaUrls(req.body.media_urls || req.body.pet_media);

    if (!payload.name) throw httpError(400, "Informe o nome do pet.");

    if (req.user.role !== "admin") {
      payload.ong_id = req.user.ong_id;
    }

    if (!payload.ong_id) {
      throw httpError(400, "Cadastre os dados da ONG antes de cadastrar animais.");
    }

    payload.slug = payload.slug || `${toSlug(payload.name)}-${Date.now()}`;
    payload.species = payload.species || "Cachorro";
    payload.status = payload.status || "available";
    payload.tags = Array.isArray(payload.tags) ? payload.tags : [];

    if (!payload.image_url && mediaUrls[0]) {
      payload.image_url = mediaUrls[0];
    }

    const fields = Object.keys(payload);
    const values = fields.map((field) => payload[field]);
    const placeholders = fields.map((_, index) => `$${index + 1}`);

    const result = await query(
      `insert into pets (${fields.join(", ")})
       values (${placeholders.join(", ")})
       returning *`,
      values
    );

    const createdPet = withAgeLabel(result.rows[0]);

    const allMediaUrls = Array.from(new Set([payload.image_url, ...mediaUrls].filter(Boolean)));

    for (let index = 0; index < allMediaUrls.length; index += 1) {
      await query(
        `insert into pet_media (pet_id, media_type, url, sort_order)
         values ($1, 'image', $2, $3)`,
        [createdPet.id, allMediaUrls[index], index]
      );
    }

    const media = await query(
      `select id, media_type, url, caption, sort_order, created_at
       from pet_media
       where pet_id = $1
       order by sort_order, created_at`,
      [createdPet.id]
    );

    await logBusinessEvent({
      req,
      eventCode: "RF001",
      action: "Cadastro de animal",
      entityType: "pet",
      entityId: createdPet.id,
      entityName: createdPet.name,
      description: `Animal ${createdPet.name} cadastrado no sistema.`,
      metadata: {
        rf: "RF001",
        species: createdPet.species,
        status: createdPet.status,
        ong_id: createdPet.ong_id,
        total_images: allMediaUrls.length,
      },
    });

    res.status(201).json({ ...createdPet, pet_media: media.rows });
  } catch (error) {
    if (error.code === "23505") return next(httpError(409, "Já existe um pet com este slug."));
    next(error);
  }
});

router.patch("/:id", requireAuth, async (req, res, next) => {
  try {
    if (!canManagePets(req.user)) {
      throw httpError(403, "Somente contas de ONG podem alterar animais.");
    }

    const current = await query(`select * from pets where id::text = $1 or slug = $1 limit 1`, [req.params.id]);

    if (!current.rows[0]) throw httpError(404, "Pet não encontrado.");

    if (req.user.role !== "admin" && current.rows[0].ong_id !== req.user.ong_id) {
      throw httpError(403, "Você só pode alterar animais da sua ONG.");
    }

    const allowed = [
      "name",
      "slug",
      "species",
      "breed",
      "gender",
      "age_years",
      "age_months",
      "size",
      "city",
      "state",
      "image_url",
      "video_url",
      "status",
      "status_label",
      "is_featured",
      "is_urgent",
      "vaccinated",
      "neutered",
      "description",
      "history",
      "tags",
    ];

    const payload = pick(req.body, allowed);
    const fields = Object.keys(payload);

    if (!fields.length) throw httpError(400, "Nenhum campo válido enviado.");

    const setSql = fields.map((field, index) => `${field} = $${index + 2}`).join(", ");
    const values = [current.rows[0].id, ...fields.map((field) => payload[field])];

    const result = await query(
      `update pets set ${setSql}
       where id = $1
       returning *`,
      values
    );

    return res.json(withAgeLabel(result.rows[0]));
  } catch (error) {
    next(error);
  }
});

export default router;