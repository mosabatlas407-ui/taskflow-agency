import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE_NAME = "taskflow_session";
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

const JWT_ISSUER = "taskflow-agency";
const JWT_AUDIENCE = "taskflow-agency-web";
const MIN_JWT_SECRET_LENGTH = 32;

export interface SessionPayload {
  userId: string;
  email: string;
  role: "MANAGER" | "EMPLOYEE";
}

function getJwtSecretBytes(): Uint8Array {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret.length < MIN_JWT_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET environment variable must be set and at least ${MIN_JWT_SECRET_LENGTH} characters long.`
    );
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getJwtSecretBytes());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes(), {
      algorithms: ["HS256"],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    const userId = payload.sub;
    const email = payload.email;
    const role = payload.role;

    if (
      typeof userId !== "string" ||
      typeof email !== "string" ||
      (role !== "MANAGER" && role !== "EMPLOYEE")
    ) {
      return null;
    }

    return { userId, email, role };
  } catch {
    return null;
  }
}
