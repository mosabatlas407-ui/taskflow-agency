import { NextResponse } from "next/server";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  consumeRateLimit,
  getClientIp,
  rateLimitedResponse,
} from "@/lib/rate-limit";
import { badRequestResponse } from "@/lib/rbac";
import { getZodValidationError, signupSchema } from "@/lib/validation";

const SIGNUP_IP_LIMIT = 8;
const SIGNUP_IP_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

const AVATAR_COLORS = [
  "#2563EB",
  "#1D4ED8",
  "#0284C7",
  "#1E293B",
  "#334155",
  "#0F766E",
  "#4338CA",
];

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const ipLimit = await consumeRateLimit(
      `signup:ip:${clientIp}`,
      SIGNUP_IP_LIMIT,
      SIGNUP_IP_WINDOW_MS
    );
    if (!ipLimit.allowed) {
      return rateLimitedResponse(
        ipLimit.retryAfterSeconds,
        "Too many account creation attempts. Please try again later."
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return badRequestResponse("Invalid JSON request body");
    }

    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = getZodValidationError(parsed.error);
      return badRequestResponse(message, fieldErrors);
    }

    const { name, email, password, jobTitle, department } = parsed.data;

    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const avatarColor =
      AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "EMPLOYEE",
        jobTitle:
          jobTitle && jobTitle.length > 0 ? jobTitle : "Marketing Specialist",
        department:
          department && department.length > 0 ? department : "Client Delivery",
        avatarColor,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        jobTitle: true,
        department: true,
        avatarColor: true,
      },
    });

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Unable to create account. Please try again." },
      { status: 500 }
    );
  }
}
