import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceVillageScope, requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const reportSchema = z.object({
  title: z.string().min(4).max(200),
  villageId: z.string().optional().nullable(),
  programId: z.string().optional().nullable(),
  reportType: z.enum(["KEGIATAN_DESA", "PROGRAM_KERJA", "KEUANGAN", "EVALUASI"]),
  activityDate: z.string(),
  location: z.string().min(2).max(160),
  participantsCount: z.number().int().min(0).default(0),
  summary: z.string().min(10),
  outcomes: z.string().optional().nullable(),
  budgetUsed: z.number().nonnegative().optional().nullable(),
  documentationUrls: z.string().optional().nullable(),
});

export async function GET() {
  const auth = await requireApiPermission("reports", "read");
  if ("error" in auth) return auth.error;
  const { session } = auth;

  const items = await prisma.activityReport.findMany({
    where:
      session.role === "ADMIN_DESA" && session.villageId
        ? { villageId: session.villageId }
        : {},
    orderBy: { activityDate: "desc" },
    include: {
      village: { select: { name: true } },
      program: { select: { title: true } },
      submittedBy: { select: { name: true } },
      verifiedBy: { select: { name: true } },
    },
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("reports", "write");
  if ("error" in auth) return auth.error;
  const { session } = auth;

  const body = await request.json();
  const parsed = reportSchema.safeParse({
    ...body,
    participantsCount: Number(body.participantsCount ?? 0),
    budgetUsed: body.budgetUsed ? Number(body.budgetUsed) : null,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data laporan tidak valid." }, { status: 400 });
  }

  const targetVillageId =
    session.role === "ADMIN_DESA" ? session.villageId : parsed.data.villageId || null;

  if (session.role === "ADMIN_DESA") {
    const err = enforceVillageScope(session, targetVillageId);
    if (err) return err;
  }

  const created = await prisma.activityReport.create({
    data: {
      title: sanitizePlainText(parsed.data.title),
      villageId: targetVillageId,
      programId: parsed.data.programId || null,
      reportType: parsed.data.reportType,
      activityDate: new Date(parsed.data.activityDate),
      location: sanitizePlainText(parsed.data.location),
      participantsCount: parsed.data.participantsCount,
      summary: sanitizePlainText(parsed.data.summary),
      outcomes: parsed.data.outcomes || null,
      budgetUsed: parsed.data.budgetUsed ?? null,
      documentationUrls: parsed.data.documentationUrls || null,
      status: "SUBMITTED",
      submittedById: session.id,
    },
  });

  await logAudit({
    session,
    action: "CREATE_REPORT",
    entity: "ActivityReport",
    entityId: created.id,
    details: created.title,
    request,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}

