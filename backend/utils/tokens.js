import jwt from "jsonwebtoken";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 bytes");
  }
  return secret;
}

export function signAccessToken(user) {
  return jwt.sign(
    { accountType: user.accountType },
    getJwtSecret(),
    { algorithm: "HS256", subject: user._id.toString(), expiresIn: "15m" },
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, getJwtSecret(), { algorithms: ["HS256"] });
}
