import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceVillageScope, requireApiPermission } from "@/lib/auth";
import { csrfGuard, uniqueSlug } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const newsSchema = z.object({
  title: z.string().min(4).max(200),
  excerpt: z.string().min(10).max(500),
  content: z.string().min(20),
  category: z.enum(["BERITA", "PENGABDIAN", "PEMBERDAYAAN", "PRESTASI", "OPINI"]),
  coverImage: z.string().optional().nullable(),
  videoUrl: z.string().optional().nullable(),
  status: z.enum(["DRAFT", "SCHEDULED", "PUBLISHED"]),
  scheduledFor: z.string().optional().nullable(),
  isFeatured: z.boolean().optional(),
  villageId: z.string().optional().nullable(),
  programId: z.string().optional().nullable(),
});

export async function GET(request: Request) {
  const auth = await requireApiPermission("news", "read");
  if ("error" in auth) return auth.error;
  const { session } = auth;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  const where = {
    ...(session.role === "ADMIN_DESA" && session.villageId
      ? { villageId: session.villageId }
      : {}),
    ...(q ? { title: { contains: q } } : {}),
  };

  const items = await prisma.news.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { name: true } },
      village: { select: { name: true } },
      program: { select: { title: true } },
    },
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;

  const auth = await requireApiPermission("news", "write");
  if ("error" in auth) return auth.error;
  const { session } = auth;

  try {
    const body = await request.json();
    const parsed = newsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data berita tidak valid." },
        { status: 400 }
      );
    }

    const targetVillageId =
      session.role === "ADMIN_DESA" ? session.villageId : parsed.data.villageId || null;

    if (session.role === "ADMIN_DESA") {
      const scopeErr = enforceVillageScope(session, targetVillageId);
      if (scopeErr) return scopeErr;
    }

    const created = await prisma.news.create({
      data: {
        title: sanitizePlainText(parsed.data.title),
        slug: uniqueSlug(parsed.data.title),
        excerpt: sanitizePlainText(parsed.data.excerpt),
        content: parsed.data.content.trim(),
        category: parsed.data.category,
        coverImage: parsed.data.coverImage || "/images/news-portal.svg",
        videoUrl: parsed.data.videoUrl || null,
        status: parsed.data.status,
        publishedAt: parsed.data.status === "PUBLISHED" ? new Date() : null,
        scheduledFor: parsed.data.scheduledFor ? new Date(parsed.data.scheduledFor) : null,
        isFeatured: Boolean(parsed.data.isFeatured),
        authorId: session.id,
        villageId: targetVillageId,
        programId: parsed.data.programId || null,
      },
    });

    await logAudit({
      session,
      action: "CREATE_NEWS",
      entity: "News",
      entityId: created.id,
      details: created.title,
      request,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("Create news error:", err);
    return NextResponse.json({ error: "Gagal menyimpan berita." }, { status: 500 });
  }
}

