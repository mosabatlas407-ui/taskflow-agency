import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface MemoryBucket {
  timestamps: number[];
  windowMs: number;
}

const MAX_MEMORY_BUCKETS = 2000;
const globalRateLimitStore = globalThis as unknown as {
  __taskflowRateLimitBuckets?: Map<string, MemoryBucket>;
};

const memoryBuckets =
  globalRateLimitStore.__taskflowRateLimitBuckets ??
  new Map<string, MemoryBucket>();

if (!globalRateLimitStore.__taskflowRateLimitBuckets) {
  globalRateLimitStore.__taskflowRateLimitBuckets = memoryBuckets;
}

function pruneMemoryBuckets(now: number): void {
  if (memoryBuckets.size < MAX_MEMORY_BUCKETS) return;
  for (const [key, bucket] of memoryBuckets.entries()) {
    const cutoff = now - bucket.windowMs;
    const fresh = bucket.timestamps.filter((ts) => ts > cutoff);
    if (fresh.length === 0) memoryBuckets.delete(key);
    else bucket.timestamps = fresh;
  }
}

function consumeMemoryFallback(
  key: string,
  maxRequests: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  pruneMemoryBuckets(now);
  const cutoff = now - windowMs;
  const existing = memoryBuckets.get(key);
  const fresh = existing ? existing.timestamps.filter((ts) => ts > cutoff) : [];

  if (fresh.length >= maxRequests) {
    const oldest = fresh[0] ?? now;
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)),
    };
  }

  fresh.push(now);
  memoryBuckets.set(key, { timestamps: fresh, windowMs });
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - fresh.length),
    retryAfterSeconds: 0,
  };
}

export function getClientIp(request: Request): string {
  const vercelForwarded = request.headers.get("x-vercel-forwarded-for");
  if (vercelForwarded) {
    const first = vercelForwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }

  return "unknown";
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

function maybePruneExpiredRows(now: Date): void {
  if (Math.random() < 0.05) {
    void prisma.authRateLimit
      .deleteMany({ where: { resetAt: { lte: now } } })
      .catch(() => {});
  }
}

export async function peekRateLimit(
  key: string,
  maxRequests: number
): Promise<RateLimitResult> {
  const now = new Date();
  try {
    const row = await prisma.authRateLimit.findUnique({
      where: { key },
      select: { count: true, resetAt: true },
    });

    if (!row || row.resetAt <= now) {
      return { allowed: true, remaining: maxRequests, retryAfterSeconds: 0 };
    }

    if (row.count >= maxRequests) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((row.resetAt.getTime() - now.getTime()) / 1000)
      );
      return { allowed: false, remaining: 0, retryAfterSeconds };
    }

    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - row.count),
      retryAfterSeconds: 0,
    };
  } catch (err) {
    console.error("Rate limit peek error:", err);
    return { allowed: true, remaining: maxRequests, retryAfterSeconds: 0 };
  }
}

export async function consumeRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): Promise<RateLimitResult> {
  const now = new Date();
  const newResetAt = new Date(now.getTime() + windowMs);
  maybePruneExpiredRows(now);

  try {
    await prisma.authRateLimit.deleteMany({
      where: { key, resetAt: { lte: now } },
    });

    const row = await prisma.authRateLimit.upsert({
      where: { key },
      create: {
        key,
        count: 1,
        resetAt: newResetAt,
      },
      update: {
        count: { increment: 1 },
      },
      select: { count: true, resetAt: true },
    });

    if (row.count > maxRequests) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((row.resetAt.getTime() - now.getTime()) / 1000)
      );
      return { allowed: false, remaining: 0, retryAfterSeconds };
    }

    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - row.count),
      retryAfterSeconds: 0,
    };
  } catch (err) {
    console.error("Rate limit consume error (using memory fallback):", err);
    return consumeMemoryFallback(key, maxRequests, windowMs);
  }
}

export async function resetRateLimit(key: string): Promise<void> {
  memoryBuckets.delete(key);
  try {
    await prisma.authRateLimit.deleteMany({ where: { key } });
  } catch (err) {
    console.error("Rate limit reset error:", err);
  }
}

export function rateLimitedResponse(
  retryAfterSeconds: number,
  message = "Too many attempts. Please wait a moment and try again."
) {
  return NextResponse.json(
    { error: message },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
        "Cache-Control": "no-store",
      },
    }
  );
}
