import { SignJWT, jwtVerify } from "jose";

const MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 180 days

function getSecretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET environment variable is not set");
  }
  return new TextEncoder().encode(secret);
}

export type SessionPayload = {
  sub: string;
  name: string;
  isAdmin: boolean;
};

export { MAX_AGE_SECONDS };

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.sub === "string" &&
      typeof payload.name === "string" &&
      typeof payload.isAdmin === "boolean"
    ) {
      return { sub: payload.sub, name: payload.name, isAdmin: payload.isAdmin };
    }
    return null;
  } catch {
    return null;
  }
}
