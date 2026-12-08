import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";

const updateSchema = z.object({
  isActive: z.boolean().optional(),
  role: z
    .enum([
      "SUPER_ADMIN",
      "ADMIN_KECAMATAN",
      "SEKRETARIAT",
      "ADMIN_DESA",
      "HUMAS",
      "BENDAHARA",
      "PENGUNJUNG",
    ])
    .optional(),
  villageId: z.string().nullable().optional(),
  password: z.string().min(8).optional(),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("users", "write");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return NextResponse.json({ error: "User tidak ditemukan." }, { status: 404 });

  if (target.role === "SUPER_ADMIN" && auth.session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }

  if (parsed.data.role === "SUPER_ADMIN" && auth.session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Hanya Super Admin yang berhak menetapkan Super Admin." }, { status: 403 });
  }

  const { password, ...rest } = parsed.data;
  const passwordHash = password ? await bcrypt.hash(password, 10) : undefined;

  const updated = await prisma.user.update({
    where: { id },
    data: {
      ...rest,
      ...(passwordHash ? { passwordHash } : {}),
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
    action: "UPDATE_USER",
    entity: "User",
    entityId: id,
    details: `${updated.email} (${updated.role}, active=${updated.isActive})`,
    request,
  });

  return NextResponse.json({ item: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("users", "delete");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  if (id === auth.session.id) {
    return NextResponse.json({ error: "Tidak dapat menghapus akun sendiri." }, { status: 400 });
  }

  const deleted = await prisma.user.delete({ where: { id } });
  await logAudit({
    session: auth.session,
    action: "DELETE_USER",
    entity: "User",
    entityId: id,
    details: deleted.email,
    request,
  });

  return NextResponse.json({ ok: true });
}

