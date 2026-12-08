import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";

const updateSchema = z.object({
  title: z.string().min(3).max(160).optional(),
  category: z.string().optional(),
  tagline: z.string().optional(),
  description: z.string().optional(),
  objectives: z.string().optional(),
  status: z.enum(["PLANNED", "ACTIVE", "COMPLETED"]).optional(),
  progress: z.number().int().min(0).max(100).optional(),
  location: z.string().nullable().optional(),
  picName: z.string().nullable().optional(),
  coverImage: z.string().nullable().optional(),
  activitiesJson: z.string().nullable().optional(),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("programs", "write");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = updateSchema.safeParse({
    ...body,
    progress: body.progress !== undefined ? Number(body.progress) : undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data tidak valid." }, { status: 400 });
  }

  const updated = await prisma.program.update({
    where: { id },
    data: parsed.data,
  });

  await logAudit({
    session: auth.session,
    action: "UPDATE_PROGRAM",
    entity: "Program",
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
  const auth = await requireApiPermission("programs", "delete");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const deleted = await prisma.program.delete({ where: { id } });
  await logAudit({
    session: auth.session,
    action: "DELETE_PROGRAM",
    entity: "Program",
    entityId: id,
    details: deleted.title,
    request,
  });

  return NextResponse.json({ ok: true });
}

