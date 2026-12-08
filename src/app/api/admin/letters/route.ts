import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard, toRomanMonth } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const letterSchema = z.object({
  letterNumber: z.string().optional(),
  type: z.enum(["MASUK", "KELUAR"]),
  category: z.enum(["UNDANGAN", "SK", "EDARAN", "PERMOHONAN", "KETERANGAN", "LAINNYA"]),
  subject: z.string().min(3).max(200),
  sender: z.string().min(2).max(160),
  recipient: z.string().min(2).max(160),
  letterDate: z.string(),
  summary: z.string().optional().nullable(),
  contentBody: z.string().optional().nullable(),
  attachmentUrl: z.string().optional().nullable(),
  status: z.enum(["DRAFT", "TERKIRIM", "DITERIMA", "ARSIP"]).optional(),
});

export async function GET() {
  const auth = await requireApiPermission("letters", "read");
  if ("error" in auth) return auth.error;

  const items = await prisma.letter.findMany({
    orderBy: { letterDate: "desc" },
    include: { createdBy: { select: { name: true } } },
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("letters", "write");
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const parsed = letterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data surat tidak valid." }, { status: 400 });
  }

  const d = new Date(parsed.data.letterDate);
  let letterNumber = parsed.data.letterNumber?.trim();
  if (!letterNumber) {
    const count = await prisma.letter.count();
    const seq = String(count + 1).padStart(3, "0");
    const catCode = parsed.data.category.slice(0, 3).toUpperCase();
    const roman = toRomanMonth(d.getMonth());
    letterNumber = `${seq}/KT-CKC/${catCode}/${roman}/${d.getFullYear()}`;
  }

  const created = await prisma.letter.create({
    data: {
      letterNumber,
      type: parsed.data.type,
      category: parsed.data.category,
      subject: sanitizePlainText(parsed.data.subject),
      sender: sanitizePlainText(parsed.data.sender),
      recipient: sanitizePlainText(parsed.data.recipient),
      letterDate: d,
      summary: parsed.data.summary || null,
      contentBody: parsed.data.contentBody || null,
      attachmentUrl: parsed.data.attachmentUrl || null,
      status: parsed.data.status ?? (parsed.data.type === "MASUK" ? "DITERIMA" : "DRAFT"),
      createdById: auth.session.id,
    },
  });

  await logAudit({
    session: auth.session,
    action: "CREATE_LETTER",
    entity: "Letter",
    entityId: created.id,
    details: `${created.letterNumber} — ${created.subject}`,
    request,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}

