import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceVillageScope, requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const updateSchema = z.object({
  title: z.string().min(3).max(180).optional(),
  description: z.string().nullable().optional(),
  category: z.string().min(2).max(80).optional(),
  isFeatured: z.boolean().optional(),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("gallery", "write");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.galleryItem.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Item tidak ditemukan." }, { status: 404 });

  const scopeErr = enforceVillageScope(auth.session, existing.villageId);
  if (scopeErr) return scopeErr;

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data galeri tidak valid." }, { status: 400 });
  }

  const updated = await prisma.galleryItem.update({
    where: { id },
    data: {
      ...(parsed.data.title ? { title: sanitizePlainText(parsed.data.title) } : {}),
      ...(parsed.data.category ? { category: sanitizePlainText(parsed.data.category) } : {}),
      ...(parsed.data.description !== undefined ? { description: parsed.data.description } : {}),
      ...(parsed.data.isFeatured !== undefined ? { isFeatured: parsed.data.isFeatured } : {}),
    },
  });

  await logAudit({
    session: auth.session,
    action: "UPDATE_GALLERY",
    entity: "GalleryItem",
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
  const auth = await requireApiPermission("gallery", "delete");
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.galleryItem.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Item tidak ditemukan." }, { status: 404 });

  const scopeErr = enforceVillageScope(auth.session, existing.villageId);
  if (scopeErr) return scopeErr;

  await prisma.galleryItem.delete({ where: { id } });
  await logAudit({
    session: auth.session,
    action: "DELETE_GALLERY",
    entity: "GalleryItem",
    entityId: id,
    details: existing.title,
    request,
  });

  return NextResponse.json({ ok: true });
}
