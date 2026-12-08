import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";

const updateSchema = z.object({
  title: z.string().min(4).max(200).optional(),
  fiscalYear: z.number().int().min(2020).max(2100).optional(),
  category: z.enum(["PROGRAM", "SOSIAL", "ANGGARAN", "LPJ", "EVALUASI"]).optional(),
  isPublic: z.boolean().optional(),
  summary: z.string().min(10).optional(),
  allocatedAmount: z.number().nonnegative().nullable().optional(),
  realizedAmount: z.number().nonnegative().nullable().optional(),
  documentUrl: z.string().nullable().optional(),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("transparency", "write");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }

  const updated = await prisma.transparencyRecord.update({
    where: { id },
    data: parsed.data,
  });

  await logAudit({
    session: auth.session,
    action: "UPDATE_TRANSPARENCY",
    entity: "TransparencyRecord",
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
  const auth = await requireApiPermission("transparency", "delete");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const deleted = await prisma.transparencyRecord.delete({ where: { id } });
  await logAudit({
    session: auth.session,
    action: "DELETE_TRANSPARENCY",
    entity: "TransparencyRecord",
    entityId: id,
    details: deleted.title,
    request,
  });

  return NextResponse.json({ ok: true });
}

