import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  createSessionToken,
  getSession,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  logAudit,
  verifySameOrigin,
} from "@/lib/security";

const loginSchema = z
  .object({
    identifier: z.string().trim().min(3, "Username atau email wajib diisi").optional(),
    email: z.string().trim().min(3).optional(),
    password: z.string().min(6, "Kata sandi minimal 6 karakter"),
  })
  .refine((data) => Boolean(data.identifier || data.email), {
    message: "Username atau email wajib diisi.",
  });

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`login:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan masuk. Coba lagi dalam 1 menit." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Format permintaan login tidak valid." },
        { status: 400 }
      );
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data login tidak valid." },
        { status: 400 }
      );
    }

    const rawIdentifier = (parsed.data.identifier ?? parsed.data.email ?? "").trim();
    const normalized = rawIdentifier.toLowerCase();

    let user;
    try {
      user = await prisma.user.findFirst({
        where: {
          OR: [
            { email: normalized },
            { username: normalized },
            { username: rawIdentifier },
          ],
        },
        include: { village: { select: { name: true } } },
      });

      // Fallback bootstrap on fresh PostgreSQL DB when runtime env vars are set
      if (!user && (await prisma.user.count()) === 0) {
        const bootstrapConfigs = [
          process.env.SEED_KETUA_PASSWORD
            ? {
                name: "Ketua Karang Taruna Cikancung",
                username: (process.env.SEED_KETUA_USERNAME || "ketua_cikancung")
                  .trim()
                  .toLowerCase(),
                email: "ketua_cikancung@karangtarunacikancung.or.id",
                password: process.env.SEED_KETUA_PASSWORD,
              }
            : null,
          process.env.SEED_ADMIN_PASSWORD
            ? {
                name: "Admin Karang Taruna (Karta26)",
                username: "karta26",
                email: "karta26@karangtarunacikancung.or.id",
                password: process.env.SEED_ADMIN_PASSWORD,
              }
            : null,
        ].filter(Boolean) as Array<{
          name: string;
          username: string;
          email: string;
          password: string;
        }>;

        for (const cfg of bootstrapConfigs) {
          const passwordHash = await bcrypt.hash(cfg.password, 10);
          await prisma.user.upsert({
            where: { email: cfg.email },
            update: {},
            create: {
              name: cfg.name,
              username: cfg.username,
              email: cfg.email,
              passwordHash,
              role: "SUPER_ADMIN",
              isActive: true,
            },
          });
        }

        user = await prisma.user.findFirst({
          where: {
            OR: [
              { email: normalized },
              { username: normalized },
              { username: rawIdentifier },
            ],
          },
          include: { village: { select: { name: true } } },
        });
      }
    } catch (dbErr) {
      console.error("Login database query failed:", dbErr);
      return NextResponse.json(
        {
          error:
            "Database belum terhubung atau tabel pengguna belum tersedia. Pastikan DATABASE_URL (PostgreSQL) sudah diatur dan cek /api/health.",
        },
        { status: 503 }
      );
    }

    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "Username/email atau kata sandi salah, atau akun dinonaktifkan." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Username/email atau kata sandi salah." },
        { status: 401 }
      );
    }

    try {
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });
    } catch (updateErr) {
      console.warn("Non-fatal: failed to update lastLoginAt:", updateErr);
    }

    const token = await createSessionToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    await logAudit({
      session: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        villageId: user.villageId,
        villageName: user.village?.name ?? null,
      },
      action: "LOGIN",
      entity: "User",
      entityId: user.id,
      details: `Login berhasil (${user.role})`,
      request,
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        villageId: user.villageId,
        villageName: user.village?.name ?? null,
      },
    });

    const forwardedProto = request.headers.get("x-forwarded-proto") || "";
    const isHttps =
      forwardedProto.toLowerCase().includes("https") ||
      request.url.startsWith("https://");

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses login." },
      { status: 500 }
    );
  }
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user: session });
}

