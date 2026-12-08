import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const transSchema = z.object({
  title: z.string().min(4).max(200),
  fiscalYear: z.number().int().min(2020).max(2100),
  category: z.enum(["PROGRAM", "SOSIAL", "ANGGARAN", "LPJ", "EVALUASI"]),
  summary: z.string().min(10),
  allocatedAmount: z.number().nonnegative().nullable().optional(),
  realizedAmount: z.number().nonnegative().nullable().optional(),
  beneficiariesCount: z.number().int().nonnegative().nullable().optional(),
  documentUrl: z.string().nullable().optional(),
  isPublic: z.boolean().default(true),
});

export async function GET() {
  const auth = await requireApiPermission("transparency", "read");
  if ("error" in auth) return auth.error;

  const items = await prisma.transparencyRecord.findMany({
    orderBy: [{ fiscalYear: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("transparency", "write");
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const parsed = transSchema.safeParse({
    ...body,
    fiscalYear: Number(body.fiscalYear ?? new Date().getFullYear()),
    allocatedAmount: body.allocatedAmount ? Number(body.allocatedAmount) : null,
    realizedAmount: body.realizedAmount ? Number(body.realizedAmount) : null,
    beneficiariesCount: body.beneficiariesCount ? Number(body.beneficiariesCount) : null,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data transparansi tidak valid." }, { status: 400 });
  }

  const created = await prisma.transparencyRecord.create({
    data: {
      ...parsed.data,
      title: sanitizePlainText(parsed.data.title),
      summary: sanitizePlainText(parsed.data.summary),
      createdById: auth.session.id,
    },
  });

  await logAudit({
    session: auth.session,
    action: "CREATE_TRANSPARENCY",
    entity: "TransparencyRecord",
    entityId: created.id,
    details: created.title,
    request,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}

