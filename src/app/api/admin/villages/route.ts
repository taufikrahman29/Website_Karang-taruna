import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";
import { sanitizePlainText, slugify } from "@/lib/utils";

const villageSchema = z.object({
  name: z.string().min(3).max(120),
  code: z.string().optional().nullable(),
  chairpersonName: z.string().optional().nullable(),
  chairpersonPhone: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  period: z.string().optional(),
  profile: z.string().optional().nullable(),
  vision: z.string().optional().nullable(),
  mission: z.string().optional().nullable(),
  workPrograms: z.string().optional().nullable(),
});

export async function GET() {
  const auth = await requireApiPermission("villages", "read");
  if ("error" in auth) return auth.error;
  const { session } = auth;

  const items = await prisma.village.findMany({
    where:
      session.role === "ADMIN_DESA" && session.villageId
        ? { id: session.villageId }
        : {},
    orderBy: { name: "asc" },
    include: {
      _count: { select: { officials: true, members: true, reports: true } },
    },
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("villages", "write");
  if ("error" in auth) return auth.error;

  if (auth.session.role === "ADMIN_DESA") {
    return NextResponse.json(
      { error: "Admin Desa tidak dapat membuat desa baru." },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = villageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data desa tidak valid." }, { status: 400 });
  }

  const slug = slugify(parsed.data.name.replace(/^desa\s+/i, ""));
  const created = await prisma.village.create({
    data: {
      name: sanitizePlainText(parsed.data.name),
      slug,
      code: parsed.data.code || null,
      logoUrl: "/images/logo-karang-taruna.png",
      chairpersonName: parsed.data.chairpersonName || null,
      chairpersonPhone: parsed.data.chairpersonPhone || null,
      email: parsed.data.email || null,
      address: parsed.data.address || null,
      period: parsed.data.period || "2024–2029",
      profile: parsed.data.profile || null,
      vision: parsed.data.vision || null,
      mission: parsed.data.mission || null,
      workPrograms: parsed.data.workPrograms || null,
    },
  });

  await logAudit({
    session: auth.session,
    action: "CREATE_VILLAGE",
    entity: "Village",
    entityId: created.id,
    details: created.name,
    request,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}

