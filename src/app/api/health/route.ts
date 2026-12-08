import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const dbUrl = process.env.DATABASE_URL || "";
  const hasDatabaseUrl = Boolean(dbUrl);
  const hasAuthSecret = Boolean(process.env.AUTH_SECRET);
  const isVercel = process.env.VERCEL === "1";

  try {
    const [settingsCount, villagesCount, usersCount] = await Promise.all([
      prisma.websiteSetting.count(),
      prisma.village.count(),
      prisma.user.count(),
    ]);

    return NextResponse.json({
      ok: true,
      dbConnected: true,
      hasDatabaseUrl,
      hasAuthSecret,
      isVercel,
      counts: { settingsCount, villagesCount, usersCount },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        dbConnected: false,
        hasDatabaseUrl,
        hasAuthSecret,
        isVercel,
        hint: !hasDatabaseUrl
          ? "DATABASE_URL belum diatur di Environment Variables. Tambahkan PostgreSQL (Neon/Supabase/Vercel Postgres)."
          : isVercel && dbUrl.startsWith("file:")
          ? "SQLite (file:./dev.db) tidak didukung di Vercel serverless. Gunakan PostgreSQL (postgresql://...)."
          : "Database terhubung namun tabel belum dimigrasi atau kredensial database salah.",
        error: err instanceof Error ? err.message : "Database error",
      },
      { status: 503 }
    );
  }
}

