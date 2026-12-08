import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";

const updateSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().nullable().optional(),
  accessLevel: z.enum(["PUBLIC", "INTERNAL", "PENGURUS"]).optional(),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("archive", "write");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data tidak valid." }, { status: 400 });
  }

  const updated = await prisma.documentArchive.update({
    where: { id },
    data: parsed.data,
  });

  await logAudit({
    session: auth.session,
    action: "UPDATE_ARCHIVE",
    entity: "DocumentArchive",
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
  const auth = await requireApiPermission("archive", "delete");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const deleted = await prisma.documentArchive.delete({ where: { id } });
  await logAudit({
    session: auth.session,
    action: "DELETE_ARCHIVE",
    entity: "DocumentArchive",
    entityId: id,
    details: deleted.title,
    request,
  });

  return NextResponse.json({ ok: true });
}

