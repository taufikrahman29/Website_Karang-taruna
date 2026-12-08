import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const partnerSchema = z.object({
  organizationName: z.string().min(2).max(160),
  sector: z.enum(["PEMERINTAH", "SWASTA_BUMN", "AKADEMISI", "KOMUNITAS", "MEDIA"]),
  contactPerson: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(1).max(30),
  cooperationType: z.string().min(2).max(160),
  proposalSummary: z.string().min(5),
  collaborationHistory: z.string().optional().nullable(),
  status: z.enum(["PENGAJUAN", "REVIEW", "AKTIF", "SELESAI", "DITOLAK"]).optional(),
  isFeatured: z.boolean().optional(),
});

export async function GET() {
  const auth = await requireApiPermission("partnerships", "read");
  if ("error" in auth) return auth.error;

  const items = await prisma.partnership.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("partnerships", "write");
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const parsed = partnerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data mitra tidak valid." }, { status: 400 });
  }

  const created = await prisma.partnership.create({
    data: {
      organizationName: sanitizePlainText(parsed.data.organizationName),
      sector: parsed.data.sector,
      contactPerson: sanitizePlainText(parsed.data.contactPerson),
      email: parsed.data.email,
      phone: parsed.data.phone,
      cooperationType: sanitizePlainText(parsed.data.cooperationType),
      proposalSummary: sanitizePlainText(parsed.data.proposalSummary),
      collaborationHistory: parsed.data.collaborationHistory || null,
      status: parsed.data.status ?? "AKTIF",
      isFeatured: Boolean(parsed.data.isFeatured),
    },
  });

  await logAudit({
    session: auth.session,
    action: "CREATE_PARTNERSHIP",
    entity: "Partnership",
    entityId: created.id,
    details: created.organizationName,
    request,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}

