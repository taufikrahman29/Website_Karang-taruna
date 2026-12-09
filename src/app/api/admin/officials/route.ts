import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceVillageScope, requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const officialSchema = z.object({
  fullName: z.string().min(2).max(120),
  position: z.string().min(2).max(120),
  division: z.string().min(2).max(120),
  level: z.enum(["KECAMATAN", "DESA"]),
  villageId: z.string().optional().nullable(),
  period: z.string().min(4).max(40),
  orderIndex: z.number().int().optional(),
  bio: z.string().optional().nullable(),
  photoUrl: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  history: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
});

export async function GET() {
  const auth = await requireApiPermission("officials", "read");
  if ("error" in auth) return auth.error;
  const { session } = auth;

  const items = await prisma.official.findMany({
    where:
      session.role === "ADMIN_DESA" && session.villageId
        ? { villageId: session.villageId }
        : {},
    orderBy: [{ level: "asc" }, { orderIndex: "asc" }],
    include: { village: { select: { name: true } } },
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("officials", "write");
  if ("error" in auth) return auth.error;
  const { session } = auth;

  const body = await request.json();
  const parsed = officialSchema.safeParse({
    ...body,
    orderIndex: body.orderIndex !== undefined ? Number(body.orderIndex) : 0,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data pengurus tidak valid." }, { status: 400 });
  }

  const level = session.role === "ADMIN_DESA" ? "DESA" : parsed.data.level;
  const villageId =
    session.role === "ADMIN_DESA"
      ? session.villageId
      : level === "DESA"
      ? parsed.data.villageId || null
      : null;

  if (session.role === "ADMIN_DESA") {
    const err = enforceVillageScope(session, villageId);
    if (err) return err;
  }

  const created = await prisma.official.create({
    data: {
      fullName: sanitizePlainText(parsed.data.fullName),
      position: sanitizePlainText(parsed.data.position),
      division: sanitizePlainText(parsed.data.division),
      level,
      villageId,
      period: sanitizePlainText(parsed.data.period),
      orderIndex: parsed.data.orderIndex ?? 0,
      bio: parsed.data.bio || null,
      photoUrl: parsed.data.photoUrl || null,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      history: parsed.data.history || null,
      isActive: parsed.data.isActive ?? true,
    },
  });

  await logAudit({
    session,
    action: "CREATE_OFFICIAL",
    entity: "Official",
    entityId: created.id,
    details: `${created.fullName} — ${created.position}`,
    request,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}

