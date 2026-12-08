import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard, uniqueSlug } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const programSchema = z.object({
  title: z.string().min(3).max(160),
  category: z.string().min(2).max(80),
  tagline: z.string().min(3).max(200),
  description: z.string().min(10),
  objectives: z.string().min(10),
  status: z.enum(["PLANNED", "ACTIVE", "COMPLETED"]).optional(),
  progress: z.number().int().min(0).max(100).optional(),
  location: z.string().optional().nullable(),
  picName: z.string().optional().nullable(),
  coverImage: z.string().optional().nullable(),
  activitiesJson: z.string().optional().nullable(),
});

export async function GET() {
  const auth = await requireApiPermission("programs", "read");
  if ("error" in auth) return auth.error;

  const items = await prisma.program.findMany({
    orderBy: { orderIndex: "asc" },
    include: { _count: { select: { news: true, reports: true, galleryItems: true } } },
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("programs", "write");
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const parsed = programSchema.safeParse({
    ...body,
    progress: body.progress !== undefined ? Number(body.progress) : 0,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data program tidak valid." }, { status: 400 });
  }

  const created = await prisma.program.create({
    data: {
      ...parsed.data,
      title: sanitizePlainText(parsed.data.title),
      slug: uniqueSlug(parsed.data.title),
      tagline: sanitizePlainText(parsed.data.tagline),
      coverImage: parsed.data.coverImage || "/images/program-peduli.svg",
    },
  });

  await logAudit({
    session: auth.session,
    action: "CREATE_PROGRAM",
    entity: "Program",
    entityId: created.id,
    details: created.title,
    request,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}

