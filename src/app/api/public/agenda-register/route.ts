import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, logAudit, verifySameOrigin } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const regSchema = z.object({
  agendaId: z.string().min(1),
  fullName: z.string().min(2, "Nama lengkap wajib diisi").max(120),
  email: z.string().email("Email tidak valid"),
  phone: z.string().min(8, "Nomor WhatsApp/telepon tidak valid").max(25),
  organization: z.string().max(120).optional(),
  villageName: z.string().max(80).optional(),
  notes: z.string().max(400).optional(),
});

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`agenda-reg:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan pendaftaran." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = regSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pendaftaran tidak valid." },
        { status: 400 }
      );
    }

    const agenda = await prisma.agenda.findUnique({
      where: { id: parsed.data.agendaId },
      include: { _count: { select: { registrations: true } } },
    });

    if (!agenda) {
      return NextResponse.json({ error: "Agenda tidak ditemukan." }, { status: 404 });
    }
    if (agenda.status === "COMPLETED" || agenda.status === "CANCELLED") {
      return NextResponse.json(
        { error: "Pendaftaran untuk agenda ini sudah ditutup." },
        { status: 400 }
      );
    }
    if (
      agenda.maxParticipants &&
      agenda._count.registrations >= agenda.maxParticipants
    ) {
      return NextResponse.json(
        { error: "Kuota peserta untuk agenda ini sudah penuh." },
        { status: 400 }
      );
    }

    const reg = await prisma.agendaRegistration.create({
      data: {
        agendaId: agenda.id,
        fullName: sanitizePlainText(parsed.data.fullName),
        email: parsed.data.email.trim().toLowerCase(),
        phone: sanitizePlainText(parsed.data.phone),
        organization: parsed.data.organization
          ? sanitizePlainText(parsed.data.organization)
          : null,
        villageName: parsed.data.villageName
          ? sanitizePlainText(parsed.data.villageName)
          : null,
        notes: parsed.data.notes ? sanitizePlainText(parsed.data.notes) : null,
      },
    });

    await logAudit({
      action: "REGISTER_AGENDA",
      entity: "AgendaRegistration",
      entityId: reg.id,
      details: `${reg.fullName} mendaftar ke ${agenda.title}`,
      request,
    });

    return NextResponse.json(
      {
        message: "Pendaftaran peserta berhasil dicatat.",
        registrationId: reg.id,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Agenda register error:", err);
    return NextResponse.json(
      { error: "Gagal mendaftar agenda." },
      { status: 500 }
    );
  }
}

