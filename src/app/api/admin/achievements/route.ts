import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";

const achievementSchema = z.object({
  title: z.string().min(3).max(180),
  recipientName: z.string().min(2).max(160),
  level: z.enum(["KECAMATAN", "KABUPATEN", "PROVINSI", "NASIONAL"]),
  year: z.number().int().min(2000).max(2100),
  organizer: z.string().min(2).max(160),
  category: z.string().min(2).max(100),
  description: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
});

export async function GET() {
  const auth = await requireApiPermission("achievements", "read");
  if ("error" in auth) return auth.error;

  const items = await prisma.achievement.findMany({
    orderBy: [{ year: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("achievements", "write");
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const parsed = achievementSchema.safeParse({
    ...body,
    year: Number(body.year ?? new Date().getFullYear()),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data prestasi tidak valid." }, { status: 400 });
  }

  const created = await prisma.achievement.create({ data: parsed.data });
  await logAudit({
    session: auth.session,
    action: "CREATE_ACHIEVEMENT",
    entity: "Achievement",
    entityId: created.id,
    details: created.title,
    request,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}

