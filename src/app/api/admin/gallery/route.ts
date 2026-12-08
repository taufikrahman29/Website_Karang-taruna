import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceVillageScope, requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const gallerySchema = z.object({
  title: z.string().min(3).max(180),
  description: z.string().optional().nullable(),
  mediaType: z.enum(["PHOTO", "VIDEO"]),
  mediaUrl: z.string().min(1),
  category: z.string().min(2).max(80),
  programId: z.string().optional().nullable(),
  villageId: z.string().optional().nullable(),
  isFeatured: z.boolean().optional(),
});

export async function GET() {
  const auth = await requireApiPermission("gallery", "read");
  if ("error" in auth) return auth.error;

  const items = await prisma.galleryItem.findMany({
    where:
      auth.session.role === "ADMIN_DESA" && auth.session.villageId
        ? { villageId: auth.session.villageId }
        : {},
    orderBy: { createdAt: "desc" },
    include: {
      program: { select: { title: true } },
      village: { select: { name: true } },
    },
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("gallery", "write");
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const parsed = gallerySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data galeri tidak valid." }, { status: 400 });
  }

  const targetVillageId =
    auth.session.role === "ADMIN_DESA"
      ? auth.session.villageId
      : parsed.data.villageId || null;

  if (auth.session.role === "ADMIN_DESA") {
    const err = enforceVillageScope(auth.session, targetVillageId);
    if (err) return err;
  }

  const created = await prisma.galleryItem.create({
    data: {
      title: sanitizePlainText(parsed.data.title),
      description: parsed.data.description || null,
      mediaType: parsed.data.mediaType,
      mediaUrl: parsed.data.mediaUrl,
      category: sanitizePlainText(parsed.data.category),
      programId: parsed.data.programId || null,
      villageId: targetVillageId,
      isFeatured: Boolean(parsed.data.isFeatured),
    },
  });

  await logAudit({
    session: auth.session,
    action: "CREATE_GALLERY",
    entity: "GalleryItem",
    entityId: created.id,
    details: created.title,
    request,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}

