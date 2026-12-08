import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceVillageScope, requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";

const updateSchema = z.object({
  title: z.string().min(4).max(200).optional(),
  description: z.string().min(10).optional(),
  scope: z.enum(["NASIONAL", "DAERAH", "KECAMATAN", "DESA"]).optional(),
  category: z.string().optional(),
  location: z.string().optional(),
  startDate: z.string().optional(),
  status: z.enum(["UPCOMING", "ONGOING", "COMPLETED", "CANCELLED"]).optional(),
  maxParticipants: z.number().int().positive().nullable().optional(),
  invitationNote: z.string().nullable().optional(),
  reminderNote: z.string().nullable().optional(),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("agenda", "write");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.agenda.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Agenda tidak ditemukan." }, { status: 404 });

  const scopeErr = enforceVillageScope(auth.session, existing.villageId);
  if (scopeErr) return scopeErr;

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data tidak valid." }, { status: 400 });
  }

  const updated = await prisma.agenda.update({
    where: { id },
    data: {
      ...parsed.data,
      startDate: parsed.data.startDate ? new Date(parsed.data.startDate) : undefined,
    },
  });

  await logAudit({
    session: auth.session,
    action: "UPDATE_AGENDA",
    entity: "Agenda",
    entityId: id,
    details: updated.title,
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
  const auth = await requireApiPermission("agenda", "delete");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.agenda.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Agenda tidak ditemukan." }, { status: 404 });

  const scopeErr = enforceVillageScope(auth.session, existing.villageId);
  if (scopeErr) return scopeErr;

  await prisma.agenda.delete({ where: { id } });
  await logAudit({
    session: auth.session,
    action: "DELETE_AGENDA",
    entity: "Agenda",
    entityId: id,
    details: existing.title,
    request,
  });

  return NextResponse.json({ ok: true });
}

