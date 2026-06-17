import jwt from "jsonwebtoken";

const DEFAULT_SECRET = "petconecta-dev-secret-change-me";

export function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET || DEFAULT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET || DEFAULT_SECRET);
}
