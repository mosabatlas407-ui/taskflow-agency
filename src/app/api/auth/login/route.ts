import { NextResponse } from "next/server";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  consumeRateLimit,
  getClientIp,
  peekRateLimit,
  rateLimitedResponse,
  resetRateLimit,
} from "@/lib/rate-limit";
import { badRequestResponse } from "@/lib/rbac";
import { getZodValidationError, loginSchema } from "@/lib/validation";

const LOGIN_IP_LIMIT = 25;
const LOGIN_IP_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const LOGIN_FAILED_EMAIL_LIMIT = 8;
const LOGIN_FAILED_EMAIL_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

// Valid cost-12 bcrypt hash used when email does not exist to equalize verification timing
const DUMMY_PASSWORD_HASH =
  "$2a$12$invaliduserdummyhash000123456789abcdefghijklmNOPQRSTU";

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const ipLimit = await consumeRateLimit(
      `login:ip:${clientIp}`,
      LOGIN_IP_LIMIT,
      LOGIN_IP_WINDOW_MS
    );
    if (!ipLimit.allowed) {
      return rateLimitedResponse(
        ipLimit.retryAfterSeconds,
        "Too many sign-in attempts. Please wait a few minutes and try again."
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return badRequestResponse("Invalid JSON request body");
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = getZodValidationError(parsed.error);
      return badRequestResponse(message, fieldErrors);
    }

    const { email, password } = parsed.data;
    const failedKey = `login:failed:${clientIp}:${email}`;
    const failedCheck = await peekRateLimit(
      failedKey,
      LOGIN_FAILED_EMAIL_LIMIT
    );
    if (!failedCheck.allowed) {
      return rateLimitedResponse(
        failedCheck.retryAfterSeconds,
        "Too many failed sign-in attempts for this account. Please try again later."
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        role: true,
        jobTitle: true,
        department: true,
        avatarColor: true,
      },
    });

    if (!user) {
      await verifyPassword(password, DUMMY_PASSWORD_HASH);
      await consumeRateLimit(
        failedKey,
        LOGIN_FAILED_EMAIL_LIMIT,
        LOGIN_FAILED_EMAIL_WINDOW_MS
      );
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      await consumeRateLimit(
        failedKey,
        LOGIN_FAILED_EMAIL_LIMIT,
        LOGIN_FAILED_EMAIL_WINDOW_MS
      );
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    await resetRateLimit(failedKey);

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      jobTitle: user.jobTitle,
      department: user.department,
      avatarColor: user.avatarColor,
    };

    return NextResponse.json({ user: safeUser }, { status: 200 });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again." },
      { status: 500 }
    );
  }
}
