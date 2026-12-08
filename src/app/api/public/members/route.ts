import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, logAudit, verifySameOrigin } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const memberRegisterSchema = z.object({
  fullName: z.string().min(3, "Nama lengkap minimal 3 karakter").max(120),
  email: z.string().email("Email tidak valid").trim().toLowerCase(),
  phone: z.string().min(8, "Nomor telepon/WhatsApp tidak valid").max(25),
  birthPlace: z.string().max(80).optional(),
  birthDate: z.string().optional(),
  gender: z.enum(["Laki-laki", "Perempuan"]).optional(),
  address: z.string().min(5, "Alamat lengkap wajib diisi").max(300),
  villageId: z.string().min(1, "Pilih Karang Taruna Desa"),
  skills: z.string().max(250).optional(),
  interests: z.string().max(250).optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code")?.trim();
  if (!code || code.length < 6) {
    return NextResponse.json(
      { error: "Masukkan Nomor Anggota atau Token QR yang valid." },
      { status: 400 }
    );
  }

  const member = await prisma.member.findFirst({
    where: {
      OR: [{ memberNumber: code }, { qrToken: code }],
    },
    select: {
      id: true,
      memberNumber: true,
      fullName: true,
      status: true,
      village: { select: { name: true } },
    },
  });

  if (!member) {
    return NextResponse.json(
      { error: "Data anggota dengan nomor/kode tersebut tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({ member });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`public-member:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak pendaftaran. Coba lagi sebentar." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = memberRegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pendaftaran tidak valid." },
        { status: 400 }
      );
    }

    const village = await prisma.village.findUnique({
      where: { id: parsed.data.villageId },
    });
    if (!village) {
      return NextResponse.json({ error: "Desa tidak ditemukan." }, { status: 404 });
    }

    const year = new Date().getFullYear();
    const count = await prisma.member.count();
    const seq = String(count + 1).padStart(4, "0");
    const randSuffix = crypto.randomBytes(2).toString("hex").toUpperCase();
    const memberNumber = `KT-CKC-${year}-${seq}-${randSuffix}`;
    const qrToken = `KT-${crypto.randomBytes(8).toString("hex").toUpperCase()}`;

    const member = await prisma.member.create({
      data: {
        memberNumber,
        fullName: sanitizePlainText(parsed.data.fullName),
        email: parsed.data.email,
        phone: sanitizePlainText(parsed.data.phone),
        birthPlace: parsed.data.birthPlace ? sanitizePlainText(parsed.data.birthPlace) : null,
        birthDate: parsed.data.birthDate ? new Date(parsed.data.birthDate) : null,
        gender: parsed.data.gender ?? null,
        address: sanitizePlainText(parsed.data.address),
        villageId: village.id,
        skills: parsed.data.skills ? sanitizePlainText(parsed.data.skills) : null,
        interests: parsed.data.interests ? sanitizePlainText(parsed.data.interests) : null,
        qrToken,
        status: "PENDING",
      },
      include: { village: { select: { name: true, slug: true } } },
    });

    await logAudit({
      action: "REGISTER_MEMBER_PUBLIC",
      entity: "Member",
      entityId: member.id,
      details: `Pendaftaran anggota baru ${member.fullName} (${village.name})`,
      request,
    });

    return NextResponse.json(
      {
        message: "Pendaftaran anggota berhasil dikirim dan menunggu verifikasi pengurus.",
        member: {
          id: member.id,
          memberNumber: member.memberNumber,
          qrToken: member.qrToken,
          fullName: member.fullName,
          status: member.status,
          villageName: member.village.name,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Public member registration error:", err);
    return NextResponse.json(
      { error: "Gagal memproses pendaftaran anggota." },
      { status: 500 }
    );
  }
}

