import { Router } from "express";
import { query } from "../db/pool.js";
import { requireAuth } from "../middleware/auth.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { signToken } from "../utils/jwt.js";
import { httpError, pick, toSlug } from "../utils/http.js";
import { logBusinessEvent } from "../services/businessObservability.js";

const router = Router();

const ROLE_MAP = { donor: "adopter", ong_member: "ong_admin" };
const ALLOWED_ROLES = new Set(["adopter", "ong_admin", "admin", "volunteer", "partner"]);

function normalizeRole(role) {
  const mapped = ROLE_MAP[role] || role || "adopter";
  return ALLOWED_ROLES.has(mapped) ? mapped : "adopter";
}

const PUBLIC_USER_FIELDS = `
  id, full_name, email, phone, city, state, role, ong_id,
  avatar_url, points, last_login_at, created_at, updated_at
`;

function buildSession(user) {
  return {
    access_token: signToken(user),
    token_type: "bearer",
    expires_in: 60 * 60 * 24 * 7,
    user,
  };
}

router.post("/register", async (req, res, next) => {
  try {
    const {
      fullName,
      full_name,
      email,
      password,
      role = "adopter",
      phone,
      city,
      state = "RS",
      ong_id,
      ongId,
    } = req.body;

    const name = fullName || full_name;
    const normalizedRole = normalizeRole(role);

    if (!name) throw httpError(400, "Informe o nome completo.");
    if (!email) throw httpError(400, "Informe o e-mail.");
    if (!password || password.length < 6) throw httpError(400, "A senha precisa ter pelo menos 6 caracteres.");

    const passwordHash = hashPassword(password);

    const createdUser = await query(
      `insert into users (full_name, email, password_hash, role, phone, city, state)
       values ($1, lower($2), $3, $4, $5, $6, $7)
       returning ${PUBLIC_USER_FIELDS}`,
      [name, email, passwordHash, normalizedRole, phone || null, city || null, state || "RS"]
    );

    let user = createdUser.rows[0];

    if (user.role === "ong_admin") {
      const selectedOngId = ong_id || ongId;

      if (!selectedOngId) {
        throw httpError(400, "Selecione a ONG que você representa.");
      }

      const ongResult = await query(
        `select id, name from ongs where id = $1 and is_active = true limit 1`,
        [selectedOngId]
      );

      if (!ongResult.rows[0]) {
        throw httpError(400, "ONG selecionada não foi encontrada.");
      }

      const updatedUser = await query(
        `update users
        set ong_id = $1
        where id = $2
        returning ${PUBLIC_USER_FIELDS}`,
        [ongResult.rows[0].id, user.id]
      );

      user = updatedUser.rows[0];
    }

    await logBusinessEvent({
      req,
      eventCode: "REGISTER",
      action: "Cadastro de usuário",
      entityType: "user",
      entityId: user.id,
      entityName: user.full_name,
      userId: user.id,
      userName: user.full_name,
      description: "Nova conta criada no PetConecta.",
      metadata: { role: user.role, email: user.email, ong_id: user.ong_id },
    });

    return res.status(201).json({
      user,
      profile: user,
      session: buildSession(user),
      message: "Conta criada com sucesso.",
    });
  } catch (error) {
    if (error.code === "23505") return next(httpError(409, "Já existe uma conta com este e-mail."));
    return next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email) throw httpError(400, "Informe o e-mail.");
    if (!password) throw httpError(400, "Informe a senha.");

    const result = await query(`select * from users where email = lower($1)`, [email]);
    const userWithPassword = result.rows[0];

    if (!userWithPassword || !verifyPassword(password, userWithPassword.password_hash)) {
      throw httpError(401, "E-mail ou senha inválidos.");
    }

    await query(`update users set last_login_at = now() where id = $1`, [userWithPassword.id]);

    const { password_hash, ...user } = {
      ...userWithPassword,
      last_login_at: new Date().toISOString(),
    };

    await logBusinessEvent({
      req,
      eventCode: "LOGIN",
      action: "Login de usuário",
      entityType: "user",
      entityId: user.id,
      entityName: user.full_name,
      userId: user.id,
      userName: user.full_name,
      description: "Usuário entrou no sistema.",
      metadata: { email: user.email, role: user.role, ong_id: user.ong_id },
    });

    return res.json({ user, profile: user, session: buildSession(user) });
  } catch (error) {
    next(error);
  }
});

router.get("/me", requireAuth, async (req, res) => {
  return res.json({ user: req.user, profile: req.profile });
});

router.patch("/me", requireAuth, async (req, res, next) => {
  try {
    const payload = pick(req.body, ["full_name", "avatar_url", "phone", "city", "state", "role"]);
    const fields = Object.keys(payload);

    if (!fields.length) return res.json(req.profile);

    const setSql = fields.map((field, index) => `${field} = $${index + 2}`).join(", ");
    const values = [req.user.id, ...fields.map((field) => payload[field])];

    const result = await query(
      `update users set ${setSql} where id = $1 returning ${PUBLIC_USER_FIELDS}`,
      values
    );

    return res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

export default router;