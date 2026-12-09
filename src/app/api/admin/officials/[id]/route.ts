import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceVillageScope, requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";

const updateSchema = z.object({
  fullName: z.string().min(2).max(120).optional(),
  position: z.string().min(2).max(120).optional(),
  division: z.string().min(2).max(120).optional(),
  level: z.enum(["KECAMATAN", "DESA"]).optional(),
  villageId: z.string().nullable().optional(),
  period: z.string().optional(),
  orderIndex: z.number().int().optional(),
  bio: z.string().nullable().optional(),
  photoUrl: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  history: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("officials", "write");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.official.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Pengurus tidak ditemukan." }, { status: 404 });

  const scopeErr = enforceVillageScope(auth.session, existing.villageId);
  if (scopeErr) return scopeErr;

  const body = await request.json();
  const parsed = updateSchema.safeParse({
    ...body,
    orderIndex: body.orderIndex !== undefined ? Number(body.orderIndex) : undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data tidak valid." }, { status: 400 });
  }

  const updated = await prisma.official.update({
    where: { id },
    data: {
      ...parsed.data,
      ...(auth.session.role === "ADMIN_DESA"
        ? { level: "DESA", villageId: auth.session.villageId }
        : {}),
    },
  });

  await logAudit({
    session: auth.session,
    action: "UPDATE_OFFICIAL",
    entity: "Official",
    entityId: id,
    details: `${updated.fullName} — ${updated.position}`,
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
  const auth = await requireApiPermission("officials", "delete");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.official.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Pengurus tidak ditemukan." }, { status: 404 });

  const scopeErr = enforceVillageScope(auth.session, existing.villageId);
  if (scopeErr) return scopeErr;

  await prisma.official.delete({ where: { id } });
  await logAudit({
    session: auth.session,
    action: "DELETE_OFFICIAL",
    entity: "Official",
    entityId: id,
    details: existing.fullName,
    request,
  });

  return NextResponse.json({ ok: true });
}

