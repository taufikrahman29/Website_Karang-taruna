import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const archiveSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().optional().nullable(),
  category: z.enum([
    "AD_ART",
    "SK_PENGURUS",
    "PEDOMAN",
    "LAPORAN",
    "TEMPLATE_SURAT",
    "PUBLIKASI",
    "LAINNYA",
  ]),
  fileUrl: z.string().min(1),
  fileName: z.string().min(1),
  fileSize: z.number().int().nonnegative().default(0),
  mimeType: z.string().default("application/pdf"),
  accessLevel: z.enum(["PUBLIC", "INTERNAL", "PENGURUS"]).default("PUBLIC"),
});

export async function GET() {
  const auth = await requireApiPermission("archive", "read");
  if ("error" in auth) return auth.error;

  const items = await prisma.documentArchive.findMany({
    orderBy: { createdAt: "desc" },
    include: { uploadedBy: { select: { name: true } } },
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("archive", "write");
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const parsed = archiveSchema.safeParse({
    ...body,
    fileSize: Number(body.fileSize ?? 0),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data arsip tidak valid." }, { status: 400 });
  }

  const created = await prisma.documentArchive.create({
    data: {
      title: sanitizePlainText(parsed.data.title),
      description: parsed.data.description || null,
      category: parsed.data.category,
      fileUrl: parsed.data.fileUrl,
      fileName: parsed.data.fileName,
      fileSize: parsed.data.fileSize,
      mimeType: parsed.data.mimeType,
      accessLevel: parsed.data.accessLevel,
      uploadedById: auth.session.id,
    },
  });

  await logAudit({
    session: auth.session,
    action: "CREATE_ARCHIVE",
    entity: "DocumentArchive",
    entityId: created.id,
    details: `${created.title} (${created.accessLevel})`,
    request,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}

