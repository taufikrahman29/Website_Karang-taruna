import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, logAudit, verifySameOrigin } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const partnershipSchema = z.object({
  organizationName: z.string().min(3, "Nama instansi/mitra wajib diisi").max(140),
  sector: z.enum(["PEMERINTAH", "SWASTA_BUMN", "AKADEMISI", "KOMUNITAS", "MEDIA"]),
  contactPerson: z.string().min(2, "Nama penanggung jawab wajib diisi").max(100),
  email: z.string().email("Email tidak valid"),
  phone: z.string().min(8, "Nomor kontak tidak valid").max(25),
  website: z.string().max(200).optional(),
  cooperationType: z.string().min(4, "Bentuk kerja sama wajib diisi").max(160),
  proposalSummary: z.string().min(15, "Ringkasan rencana kolaborasi minimal 15 karakter").max(2000),
});

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`partnership:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak pengajuan. Silakan coba beberapa saat lagi." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = partnershipSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data kemitraan tidak valid." },
        { status: 400 }
      );
    }

    const partnership = await prisma.partnership.create({
      data: {
        organizationName: sanitizePlainText(parsed.data.organizationName),
        sector: parsed.data.sector,
        contactPerson: sanitizePlainText(parsed.data.contactPerson),
        email: parsed.data.email.trim().toLowerCase(),
        phone: sanitizePlainText(parsed.data.phone),
        website: parsed.data.website ? sanitizePlainText(parsed.data.website) : null,
        cooperationType: sanitizePlainText(parsed.data.cooperationType),
        proposalSummary: sanitizePlainText(parsed.data.proposalSummary),
        status: "PENGAJUAN",
      },
    });

    await logAudit({
      action: "SUBMIT_PARTNERSHIP_PUBLIC",
      entity: "Partnership",
      entityId: partnership.id,
      details: `Pengajuan kemitraan dari ${partnership.organizationName}`,
      request,
    });

    return NextResponse.json(
      {
        message: "Pengajuan kemitraan strategis berhasil dikirim dan akan ditinjau pengurus.",
        id: partnership.id,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Partnership error:", err);
    return NextResponse.json(
      { error: "Gagal mengirim pengajuan kemitraan." },
      { status: 500 }
    );
  }
}

