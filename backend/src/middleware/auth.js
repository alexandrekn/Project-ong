import { query } from "../db/pool.js";
import { httpError } from "../utils/http.js";
import { verifyToken } from "../utils/jwt.js";

function getBearerToken(req) {
  const header = req.get("authorization") || "";
  if (!header.toLowerCase().startsWith("bearer ")) return null;
  return header.slice(7).trim();
}

function sanitizeUser(user) {
  if (!user) return null;
  const { password_hash, ...safeUser } = user;
  return safeUser;
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = getBearerToken(req);
    if (!token) return next();

    const payload = verifyToken(token);

    const result = await query(
      `select id, full_name, email, phone, city, state, role, ong_id, avatar_url, points, last_login_at, created_at, updated_at
       from users
       where id = $1`,
      [payload.sub]
    );

    if (result.rows[0]) {
      req.accessToken = token;
      req.user = sanitizeUser(result.rows[0]);
      req.profile = req.user;
    }

    return next();
  } catch (_error) {
    return next();
  }
}

export async function requireAuth(req, res, next) {
  await optionalAuth(req, res, () => {});
  if (!req.user) return next(httpError(401, "Você precisa estar logado para acessar este recurso."));
  return next();
}