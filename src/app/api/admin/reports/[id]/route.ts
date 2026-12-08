import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceVillageScope, requireApiPermission } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";

const updateSchema = z.object({
  title: z.string().min(4).max(200).optional(),
  reportType: z.enum(["KEGIATAN_DESA", "PROGRAM_KERJA", "KEUANGAN", "EVALUASI"]).optional(),
  activityDate: z.string().optional(),
  location: z.string().min(2).max(160).optional(),
  programId: z.string().nullable().optional(),
  documentationUrls: z.string().nullable().optional(),
  summary: z.string().min(10).optional(),
  outcomes: z.string().nullable().optional(),
  participantsCount: z.number().int().min(0).optional(),
  status: z.enum(["SUBMITTED", "REVIEWED", "VERIFIED", "REJECTED"]).optional(),
  verifierNotes: z.string().nullable().optional(),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;

  const { id } = await context.params;
  const existing = await prisma.activityReport.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Laporan tidak ditemukan." }, { status: 404 });

  const body = await request.json();
  const parsed = updateSchema.safeParse({
    ...body,
    participantsCount:
      body.participantsCount !== undefined ? Number(body.participantsCount) : undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data tidak valid." }, { status: 400 });
  }

  const isVerifying = parsed.data.status !== undefined && parsed.data.status !== existing.status;
  const auth = await requireApiPermission("reports", isVerifying ? "verify" : "write");
  if ("error" in auth) return auth.error;

  const scopeErr = enforceVillageScope(auth.session, existing.villageId);
  if (scopeErr) return scopeErr;

  if (isVerifying && !hasPermission(auth.session.role, "reports", "verify")) {
    return NextResponse.json(
      { error: "Anda tidak memiliki izin memverifikasi laporan." },
      { status: 403 }
    );
  }

  const { activityDate, programId, ...rest } = parsed.data;
  const updated = await prisma.activityReport.update({
    where: { id },
    data: {
      ...rest,
      ...(activityDate ? { activityDate: new Date(activityDate) } : {}),
      ...(programId !== undefined ? { programId: programId || null } : {}),
      ...(isVerifying
        ? {
            verifiedById: auth.session.id,
            verifiedAt: new Date(),
          }
        : {}),
    },
  });

  await logAudit({
    session: auth.session,
    action: isVerifying ? "VERIFY_REPORT" : "UPDATE_REPORT",
    entity: "ActivityReport",
    entityId: id,
    details: `${updated.title} (${updated.status})`,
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
  const auth = await requireApiPermission("reports", "delete");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.activityReport.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Laporan tidak ditemukan." }, { status: 404 });

  const scopeErr = enforceVillageScope(auth.session, existing.villageId);
  if (scopeErr) return scopeErr;

  await prisma.activityReport.delete({ where: { id } });
  await logAudit({
    session: auth.session,
    action: "DELETE_REPORT",
    entity: "ActivityReport",
    entityId: id,
    details: existing.title,
    request,
  });

  return NextResponse.json({ ok: true });
}

