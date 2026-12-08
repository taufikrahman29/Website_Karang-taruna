import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";

const updateSchema = z.object({
  subject: z.string().min(3).max(200).optional(),
  sender: z.string().optional(),
  recipient: z.string().optional(),
  summary: z.string().nullable().optional(),
  contentBody: z.string().nullable().optional(),
  status: z.enum(["DRAFT", "TERKIRIM", "DITERIMA", "ARSIP"]).optional(),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("letters", "write");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data tidak valid." }, { status: 400 });
  }

  const updated = await prisma.letter.update({
    where: { id },
    data: parsed.data,
  });

  await logAudit({
    session: auth.session,
    action: "UPDATE_LETTER",
    entity: "Letter",
    entityId: id,
    details: `${updated.letterNumber} (${updated.status})`,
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
  const auth = await requireApiPermission("letters", "delete");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const deleted = await prisma.letter.delete({ where: { id } });
  await logAudit({
    session: auth.session,
    action: "DELETE_LETTER",
    entity: "Letter",
    entityId: id,
    details: deleted.letterNumber,
    request,
  });

  return NextResponse.json({ ok: true });
}

