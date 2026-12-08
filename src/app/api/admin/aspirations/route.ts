import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { safeJsonParse } from "@/lib/utils";
import { DEFAULT_ASPIRATION_CATEGORIES } from "@/lib/aspirations";

export async function GET(request: Request) {
  const auth = await requireApiPermission("aspirations", "read");
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status")?.trim();
  const category = searchParams.get("category")?.trim();
  const village = searchParams.get("village")?.trim();
  const q = searchParams.get("q")?.trim();
  const from = searchParams.get("from")?.trim();
  const to = searchParams.get("to")?.trim();

  const where: Record<string, unknown> = {};
  if (status && status !== "ALL") where.status = status;
  if (category && category !== "ALL") where.category = category;
  if (village && village !== "ALL") where.villageName = village;
  if (q) {
    where.OR = [
      { ticketNumber: { contains: q } },
      { subject: { contains: q } },
      { message: { contains: q } },
      { senderName: { contains: q } },
    ];
  }
  if (from || to) {
    const createdAt: Record<string, Date> = {};
    if (from) createdAt.gte = new Date(`${from}T00:00:00.000Z`);
    if (to) createdAt.lte = new Date(`${to}T23:59:59.999Z`);
    where.createdAt = createdAt;
  }

  const [items, total, pending, reviewing, followUp, completed, rejected, settings] =
    await Promise.all([
      prisma.aspiration.findMany({
        where,
        orderBy: { createdAt: "desc" },
        include: {
          handledBy: { select: { name: true } },
          history: { orderBy: { createdAt: "desc" } },
        },
      }),
      prisma.aspiration.count(),
      prisma.aspiration.count({ where: { status: "MENUNGGU_VERIFIKASI" } }),
      prisma.aspiration.count({ where: { status: "SEDANG_DITINJAU" } }),
      prisma.aspiration.count({ where: { status: "DALAM_TINDAK_LANJUT" } }),
      prisma.aspiration.count({ where: { status: "SELESAI" } }),
      prisma.aspiration.count({ where: { status: "DITOLAK" } }),
      prisma.websiteSetting.findUnique({
        where: { id: "main" },
        select: { aspirationWhatsapp: true, aspirationCategoriesJson: true },
      }),
    ]);

  const categories = safeJsonParse<string[]>(
    settings?.aspirationCategoriesJson,
    DEFAULT_ASPIRATION_CATEGORIES
  );

  return NextResponse.json({
    items,
    stats: {
      total,
      menungguVerifikasi: pending,
      sedangDiproses: reviewing + followUp,
      selesai: completed,
      ditolak: rejected,
    },
    config: {
      aspirationWhatsapp: settings?.aspirationWhatsapp ?? "",
      categories,
    },
  });
}
