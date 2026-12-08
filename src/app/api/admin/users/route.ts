import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const userSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().trim().toLowerCase(),
  password: z.string().min(8, "Kata sandi minimal 8 karakter"),
  role: z.enum([
    "SUPER_ADMIN",
    "ADMIN_KECAMATAN",
    "SEKRETARIAT",
    "ADMIN_DESA",
    "HUMAS",
    "BENDAHARA",
    "PENGUNJUNG",
  ]),
  villageId: z.string().optional().nullable(),
});

export async function GET() {
  const auth = await requireApiPermission("users", "read");
  if ("error" in auth) return auth.error;

  const items = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      villageId: true,
      village: { select: { name: true } },
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("users", "write");
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const parsed = userSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data pengguna tidak valid." }, { status: 400 });
  }

  if (parsed.data.role === "SUPER_ADMIN" && auth.session.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Hanya Super Admin yang dapat membuat akun Super Admin." },
      { status: 403 }
    );
  }

  if (parsed.data.role === "ADMIN_DESA" && !parsed.data.villageId) {
    return NextResponse.json(
      { error: "Akun Admin Desa wajib memilih Desa." },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return NextResponse.json({ error: "Email sudah terdaftar." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const created = await prisma.user.create({
    data: {
      name: sanitizePlainText(parsed.data.name),
      email: parsed.data.email,
      passwordHash,
      role: parsed.data.role,
      villageId: parsed.data.role === "ADMIN_DESA" ? parsed.data.villageId : null,
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      villageId: true,
      isActive: true,
    },
  });

  await logAudit({
    session: auth.session,
    action: "CREATE_USER",
    entity: "User",
    entityId: created.id,
    details: `${created.email} (${created.role})`,
    request,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}

