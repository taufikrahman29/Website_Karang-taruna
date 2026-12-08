import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";

const settingsSchema = z.object({
  orgName: z.string().min(3),
  logoUrl: z.string().nullable().optional(),
  slogan: z.string().min(3),
  tagline: z.string().min(3),
  motto: z.string().min(3),
  description: z.string().min(10),
  vision: z.string().min(10),
  missionJson: z.string().min(2),
  chairpersonName: z.string().min(3),
  chairpersonTitle: z.string().min(3),
  chairpersonPhoto: z.string().nullable().optional(),
  chairpersonGreeting: z.string().min(10),
  heroImageUrl: z.string().nullable().optional(),
  officeAddress: z.string().min(5),
  email: z.string().email(),
  phone: z.string(),
  whatsapp: z.string().optional(),
  aspirationWhatsapp: z.string().optional(),
});

export async function GET() {
  const auth = await requireApiPermission("settings", "read");
  if ("error" in auth) return auth.error;

  const setting = await prisma.websiteSetting.findUnique({ where: { id: "main" } });
  return NextResponse.json({ setting });
}

export async function PUT(request: Request) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("settings", "write");
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data pengaturan tidak valid." }, { status: 400 });
  }

  const updated = await prisma.websiteSetting.update({
    where: { id: "main" },
    data: parsed.data,
  });

  await logAudit({
    session: auth.session,
    action: "UPDATE_SETTINGS",
    entity: "WebsiteSetting",
    entityId: "main",
    details: "Pembaruan profil & pengaturan website",
    request,
  });

  return NextResponse.json({ setting: updated });
}

