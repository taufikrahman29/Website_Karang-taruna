import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import type { Role } from "@prisma/client";
import { hasPermission, type AdminModule, type PermissionAction } from "@/lib/rbac";

export const SESSION_COOKIE_NAME = "kt_cikancung_session";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  villageId: string | null;
  villageName: string | null;
}

const DEV_FALLBACK_SECRET = crypto.randomBytes(32).toString("hex");

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET environment variable must be set in production.");
    }
    return new TextEncoder().encode(DEV_FALLBACK_SECRET);
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(user: {
  id: string;
  email: string;
  role: Role;
}): Promise<string> {
  return new SignJWT({
    sub: user.id,
    email: user.email,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<{ sub: string; email: string; role: Role } | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub || typeof payload.sub !== "string") return null;
    return {
      sub: payload.sub,
      email: String(payload.email ?? ""),
      role: payload.role as Role,
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const decoded = await verifySessionToken(token);
    if (!decoded) return null;

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        villageId: true,
        isActive: true,
        village: { select: { name: true } },
      },
    });

    if (!user || !user.isActive) return null;

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      villageId: user.villageId,
      villageName: user.village?.name ?? null,
    };
  } catch {
    return null;
  }
}

export async function requireApiPermission(
  module: AdminModule,
  action: PermissionAction = "read"
): Promise<{ session: SessionUser } | { error: Response }> {
  const session = await getSession();
  if (!session) {
    return {
      error: Response.json(
        { error: "Autentikasi diperlukan. Silakan masuk terlebih dahulu." },
        { status: 401 }
      ),
    };
  }

  if (!hasPermission(session.role, module, action)) {
    return {
      error: Response.json(
        { error: "Akses ditolak. Peran Anda tidak memiliki izin untuk tindakan ini." },
        { status: 403 }
      ),
    };
  }

  return { session };
}

export function enforceVillageScope(
  session: SessionUser,
  targetVillageId: string | null | undefined
): Response | null {
  if (session.role !== "ADMIN_DESA") return null;
  if (!session.villageId) {
    return Response.json(
      { error: "Akun Admin Desa belum terhubung ke data desa." },
      { status: 403 }
    );
  }
  if (!targetVillageId || targetVillageId !== session.villageId) {
    return Response.json(
      { error: "Admin Desa hanya diizinkan mengelola data desanya sendiri." },
      { status: 403 }
    );
  }
  return null;
}

