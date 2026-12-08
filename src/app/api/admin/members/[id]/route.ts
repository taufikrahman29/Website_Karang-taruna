import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceVillageScope, requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";

const updateSchema = z.object({
  fullName: z.string().min(2).max(120).optional(),
  phone: z.string().optional(),
  address: z.string().nullable().optional(),
  skills: z.string().nullable().optional(),
  interests: z.string().nullable().optional(),
  status: z.enum(["PENDING", "ACTIVE", "SUSPENDED", "ALUMNI"]).optional(),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("members", "write");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.member.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Anggota tidak ditemukan." }, { status: 404 });

  const scopeErr = enforceVillageScope(auth.session, existing.villageId);
  if (scopeErr) return scopeErr;

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data tidak valid." }, { status: 400 });
  }

  const updated = await prisma.member.update({
    where: { id },
    data: parsed.data,
  });

  await logAudit({
    session: auth.session,
    action: "UPDATE_MEMBER",
    entity: "Member",
    entityId: id,
    details: `${updated.fullName} (${updated.status})`,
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
  const auth = await requireApiPermission("members", "delete");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.member.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Anggota tidak ditemukan." }, { status: 404 });

  const scopeErr = enforceVillageScope(auth.session, existing.villageId);
  if (scopeErr) return scopeErr;

  await prisma.member.delete({ where: { id } });
  await logAudit({
    session: auth.session,
    action: "DELETE_MEMBER",
    entity: "Member",
    entityId: id,
    details: existing.fullName,
    request,
  });

  return NextResponse.json({ ok: true });
}

