import { prisma } from "@/lib/prisma";
import type { SessionUser } from "@/lib/auth";

interface RateBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateBucket>();

export function checkRateLimit(
  key: string,
  limit = 20,
  windowMs = 60_000
): { allowed: boolean; remaining: number; resetInMs: number } {
  const now = Date.now();
  const existing = rateBuckets.get(key);

  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetInMs: windowMs };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      resetInMs: Math.max(0, existing.resetAt - now),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    resetInMs: Math.max(0, existing.resetAt - now),
  };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") ?? "local";
}

export function verifySameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const parsedOrigin = new URL(origin);
    const allowedHosts = [
      request.headers.get("host"),
      request.headers.get("x-forwarded-host"),
      process.env.VERCEL_URL,
      process.env.VERCEL_PROJECT_PRODUCTION_URL,
    ]
      .filter(Boolean)
      .flatMap((v) => v!.split(",").map((s) => s.trim()))
      .filter(Boolean);

    if (allowedHosts.length === 0) return true;
    return allowedHosts.includes(parsedOrigin.host);
  } catch {
    return false;
  }
}

export async function logAudit(params: {
  session?: SessionUser | null;
  action: string;
  entity: string;
  entityId?: string | null;
  details?: string | null;
  request?: Request;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.session?.id ?? null,
        userName: params.session?.name ?? "Publik / Sistem",
        userRole: params.session?.role ?? "PENGUNJUNG",
        action: params.action,
        entity: params.entity,
        entityId: params.entityId ?? null,
        details: params.details ?? null,
        ipAddress: params.request ? getClientIp(params.request) : null,
      },
    });
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}

