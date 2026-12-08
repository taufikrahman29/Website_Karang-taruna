import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceVillageScope, requireApiPermission } from "@/lib/auth";
import { csrfGuard, uniqueSlug } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const agendaSchema = z.object({
  title: z.string().min(4).max(200),
  description: z.string().min(10),
  scope: z.enum(["NASIONAL", "DAERAH", "KECAMATAN", "DESA"]),
  category: z.string().min(2).max(80),
  location: z.string().min(2).max(160),
  startDate: z.string(),
  endDate: z.string().optional().nullable(),
  maxParticipants: z.number().int().positive().optional().nullable(),
  invitationNote: z.string().optional().nullable(),
  reminderNote: z.string().optional().nullable(),
  status: z.enum(["UPCOMING", "ONGOING", "COMPLETED", "CANCELLED"]).optional(),
  villageId: z.string().optional().nullable(),
});

export async function GET() {
  const auth = await requireApiPermission("agenda", "read");
  if ("error" in auth) return auth.error;
  const { session } = auth;

  const items = await prisma.agenda.findMany({
    where:
      session.role === "ADMIN_DESA" && session.villageId
        ? { villageId: session.villageId }
        : {},
    orderBy: { startDate: "desc" },
    include: {
      village: { select: { name: true } },
      registrations: { orderBy: { createdAt: "desc" } },
      _count: { select: { registrations: true } },
    },
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;

  const auth = await requireApiPermission("agenda", "write");
  if ("error" in auth) return auth.error;
  const { session } = auth;

  try {
    const body = await request.json();
    const parsed = agendaSchema.safeParse({
      ...body,
      maxParticipants: body.maxParticipants ? Number(body.maxParticipants) : null,
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data agenda tidak valid." },
        { status: 400 }
      );
    }

    const targetVillageId =
      session.role === "ADMIN_DESA" ? session.villageId : parsed.data.villageId || null;
    if (session.role === "ADMIN_DESA") {
      const err = enforceVillageScope(session, targetVillageId);
      if (err) return err;
    }

    const created = await prisma.agenda.create({
      data: {
        title: sanitizePlainText(parsed.data.title),
        slug: uniqueSlug(parsed.data.title),
        description: sanitizePlainText(parsed.data.description),
        scope: session.role === "ADMIN_DESA" ? "DESA" : parsed.data.scope,
        category: sanitizePlainText(parsed.data.category),
        location: sanitizePlainText(parsed.data.location),
        startDate: new Date(parsed.data.startDate),
        endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : null,
        maxParticipants: parsed.data.maxParticipants ?? null,
        invitationNote: parsed.data.invitationNote || null,
        reminderNote: parsed.data.reminderNote || null,
        status: parsed.data.status ?? "UPCOMING",
        villageId: targetVillageId,
      },
    });

    await logAudit({
      session,
      action: "CREATE_AGENDA",
      entity: "Agenda",
      entityId: created.id,
      details: created.title,
      request,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("Create agenda error:", err);
    return NextResponse.json({ error: "Gagal menyimpan agenda." }, { status: 500 });
  }
}

