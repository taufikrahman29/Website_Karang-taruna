import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";

const updateSchema = z.object({
  organizationName: z.string().min(2).max(160).optional(),
  sector: z.enum(["PEMERINTAH", "SWASTA_BUMN", "AKADEMISI", "KOMUNITAS", "MEDIA"]).optional(),
  contactPerson: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(1).max(30).optional(),
  cooperationType: z.string().min(2).max(160).optional(),
  proposalSummary: z.string().min(5).optional(),
  status: z.enum(["PENGAJUAN", "REVIEW", "AKTIF", "SELESAI", "DITOLAK"]).optional(),
  collaborationHistory: z.string().nullable().optional(),
  isFeatured: z.boolean().optional(),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("partnerships", "write");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data tidak valid." }, { status: 400 });
  }

  const updated = await prisma.partnership.update({
    where: { id },
    data: parsed.data,
  });

  await logAudit({
    session: auth.session,
    action: "UPDATE_PARTNERSHIP",
    entity: "Partnership",
    entityId: id,
    details: `${updated.organizationName} (${updated.status})`,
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
  const auth = await requireApiPermission("partnerships", "delete");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const deleted = await prisma.partnership.delete({ where: { id } });
  await logAudit({
    session: auth.session,
    action: "DELETE_PARTNERSHIP",
    entity: "Partnership",
    entityId: id,
    details: deleted.organizationName,
    request,
  });

  return NextResponse.json({ ok: true });
}

