import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceVillageScope, requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const updateSchema = z.object({
  title: z.string().min(4).max(200).optional(),
  excerpt: z.string().min(10).max(500).optional(),
  content: z.string().min(20).optional(),
  category: z.enum(["BERITA", "PENGABDIAN", "PEMBERDAYAAN", "PRESTASI", "OPINI"]).optional(),
  coverImage: z.string().optional().nullable(),
  videoUrl: z.string().optional().nullable(),
  status: z.enum(["DRAFT", "SCHEDULED", "PUBLISHED"]).optional(),
  isFeatured: z.boolean().optional(),
  programId: z.string().optional().nullable(),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;

  const auth = await requireApiPermission("news", "write");
  if ("error" in auth) return auth.error;
  const { session } = auth;

  const { id } = await context.params;
  const existing = await prisma.news.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Berita tidak ditemukan." }, { status: 404 });
  }

  const scopeErr = enforceVillageScope(session, existing.villageId);
  if (scopeErr) return scopeErr;

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid." },
      { status: 400 }
    );
  }

  const nextStatus = parsed.data.status ?? existing.status;
  const updated = await prisma.news.update({
    where: { id },
    data: {
      ...(parsed.data.title ? { title: sanitizePlainText(parsed.data.title) } : {}),
      ...(parsed.data.excerpt ? { excerpt: sanitizePlainText(parsed.data.excerpt) } : {}),
      ...(parsed.data.content ? { content: parsed.data.content.trim() } : {}),
      ...(parsed.data.category ? { category: parsed.data.category } : {}),
      ...(parsed.data.coverImage !== undefined ? { coverImage: parsed.data.coverImage } : {}),
      ...(parsed.data.videoUrl !== undefined ? { videoUrl: parsed.data.videoUrl } : {}),
      ...(parsed.data.isFeatured !== undefined ? { isFeatured: parsed.data.isFeatured } : {}),
      ...(parsed.data.programId !== undefined ? { programId: parsed.data.programId || null } : {}),
      status: nextStatus,
      publishedAt:
        nextStatus === "PUBLISHED" && !existing.publishedAt
          ? new Date()
          : existing.publishedAt,
    },
  });

  await logAudit({
    session,
    action: "UPDATE_NEWS",
    entity: "News",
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

  const auth = await requireApiPermission("news", "delete");
  if ("error" in auth) return auth.error;
  const { session } = auth;

  const { id } = await context.params;
  const existing = await prisma.news.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Berita tidak ditemukan." }, { status: 404 });
  }

  const scopeErr = enforceVillageScope(session, existing.villageId);
  if (scopeErr) return scopeErr;

  await prisma.news.delete({ where: { id } });
  await logAudit({
    session,
    action: "DELETE_NEWS",
    entity: "News",
    entityId: id,
    details: existing.title,
    request,
  });

  return NextResponse.json({ ok: true });
}

