import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, logAudit, verifySameOrigin } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const aspirationSchema = z.object({
  senderName: z.string().max(100).optional().default(""),
  senderEmail: z.string().email("Email tidak valid").optional().or(z.literal("")),
  senderPhone: z.string().max(25).optional(),
  villageName: z.string().min(2, "Asal desa wajib dipilih").max(80),
  category: z.string().min(2, "Kategori aspirasi wajib dipilih").max(100),
  subject: z.string().min(4, "Judul aspirasi minimal 4 karakter").max(160),
  message: z.string().min(15, "Deskripsi aspirasi minimal 15 karakter").max(3000),
  isAnonymous: z.boolean().default(false),
  isPublic: z.boolean().default(false),
  attachmentUrl: z.string().max(300).optional().nullable(),
  attachmentName: z.string().max(200).optional().nullable(),
  honeypot: z.string().max(100).optional(),
  captchaA: z.number().int(),
  captchaB: z.number().int(),
  captchaAnswer: z.number().int(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ticket = searchParams.get("ticket")?.trim().toUpperCase();
  if (!ticket || ticket.length < 6) {
    return NextResponse.json(
      { error: "Masukkan nomor tiket yang valid (contoh: ASP-2026-0001)." },
      { status: 400 }
    );
  }

  const item = await prisma.aspiration.findUnique({
    where: { ticketNumber: ticket },
    include: {
      history: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          status: true,
          note: true,
          changedByName: true,
          createdAt: true,
        },
      },
    },
  });

  if (!item) {
    return NextResponse.json(
      { error: "Nomor tiket tidak ditemukan. Periksa kembali kode tracking Anda." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    item: {
      ticketNumber: item.ticketNumber,
      category: item.category,
      subject: item.subject,
      summary:
        item.message.length > 260
          ? `${item.message.slice(0, 260)}...`
          : item.message,
      senderDisplay: item.isAnonymous
        ? "Anonim (Identitas Disembunyikan)"
        : item.senderName,
      villageName: item.villageName,
      isAnonymous: item.isAnonymous,
      status: item.status,
      responseNote: item.responseNote,
      rejectionReason: item.rejectionReason,
      attachmentUrl: item.attachmentUrl,
      attachmentName: item.attachmentName,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      history: item.history,
    },
  });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`aspiration:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak pengiriman aspirasi. Silakan tunggu sebentar." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = aspirationSchema.safeParse({
      ...body,
      captchaA: Number(body.captchaA),
      captchaB: Number(body.captchaB),
      captchaAnswer: Number(body.captchaAnswer),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data aspirasi tidak valid." },
        { status: 400 }
      );
    }

    if (parsed.data.honeypot && parsed.data.honeypot.trim().length > 0) {
      return NextResponse.json({ error: "Verifikasi anti-spam gagal." }, { status: 400 });
    }

    if (parsed.data.captchaA + parsed.data.captchaB !== parsed.data.captchaAnswer) {
      return NextResponse.json(
        { error: "Jawaban verifikasi matematika anti-spam tidak sesuai." },
        { status: 400 }
      );
    }

    if (!parsed.data.isAnonymous && parsed.data.senderName.trim().length < 2) {
      return NextResponse.json(
        { error: "Nama lengkap wajib diisi jika tidak memilih mode Anonim." },
        { status: 400 }
      );
    }

    const year = new Date().getFullYear();
    const totalCount = await prisma.aspiration.count();
    const seq = totalCount + 1;
    let ticketNumber = `ASP-${year}-${String(seq).padStart(4, "0")}`;

    const clash = await prisma.aspiration.findUnique({ where: { ticketNumber } });
    if (clash) {
      ticketNumber = `ASP-${year}-${String(seq).padStart(4, "0")}-${crypto
        .randomBytes(1)
        .toString("hex")
        .toUpperCase()}`;
    }

    const displaySender = parsed.data.isAnonymous
      ? "Anonim"
      : sanitizePlainText(parsed.data.senderName);

    const aspiration = await prisma.aspiration.create({
      data: {
        ticketNumber,
        senderName: displaySender,
        senderEmail: parsed.data.senderEmail || null,
        senderPhone: parsed.data.senderPhone
          ? sanitizePlainText(parsed.data.senderPhone)
          : null,
        villageName: sanitizePlainText(parsed.data.villageName),
        category: sanitizePlainText(parsed.data.category),
        subject: sanitizePlainText(parsed.data.subject),
        message: sanitizePlainText(parsed.data.message),
        isAnonymous: parsed.data.isAnonymous,
        isPublic: parsed.data.isPublic,
        attachmentUrl: parsed.data.attachmentUrl || null,
        attachmentName: parsed.data.attachmentName || null,
        status: "MENUNGGU_VERIFIKASI",
        history: {
          create: {
            status: "MENUNGGU_VERIFIKASI",
            note: "Aspirasi berhasil dikirim dan masuk antrean verifikasi pengurus.",
            changedByName: "Sistem Portal",
          },
        },
      },
    });

    await logAudit({
      action: "CREATE_ASPIRATION_PUBLIC",
      entity: "Aspiration",
      entityId: aspiration.id,
      details: `Tiket ${ticketNumber}: ${aspiration.subject} (${aspiration.category})`,
      request,
    });

    return NextResponse.json(
      {
        message: "Aspirasi Anda berhasil dikirim dan masuk antrean verifikasi pengurus.",
        ticketNumber: aspiration.ticketNumber,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Aspiration error:", err);
    return NextResponse.json(
      { error: "Gagal mengirim aspirasi." },
      { status: 500 }
    );
  }
}
