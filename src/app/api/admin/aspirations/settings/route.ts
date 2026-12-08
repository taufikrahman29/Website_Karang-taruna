import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";
import { logAudit } from "@/lib/security";
import { sanitizePlainText } from "@/lib/utils";

const settingsSchema = z.object({
  aspirationWhatsapp: z.string().max(30),
  categories: z.array(z.string().min(2).max(80)).min(1, "Minimal 1 kategori"),
});

export async function PUT(request: Request) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;
  const auth = await requireApiPermission("aspirations", "write");
  if ("error" in auth) return auth.error;

  try {
    const body = await request.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Pengaturan aspirasi tidak valid." },
        { status: 400 }
      );
    }

    const cleanedCategories = Array.from(
      new Set(parsed.data.categories.map((c) => sanitizePlainText(c)).filter(Boolean))
    );

    const updated = await prisma.websiteSetting.update({
      where: { id: "main" },
      data: {
        aspirationWhatsapp: sanitizePlainText(parsed.data.aspirationWhatsapp),
        aspirationCategoriesJson: JSON.stringify(cleanedCategories),
      },
      select: {
        aspirationWhatsapp: true,
        aspirationCategoriesJson: true,
      },
    });

    await logAudit({
      session: auth.session,
      action: "UPDATE_ASPIRATION_SETTINGS",
      entity: "WebsiteSetting",
      entityId: "main",
      details: `WA: ${updated.aspirationWhatsapp || "-"}, Kategori: ${cleanedCategories.length}`,
      request,
    });

    return NextResponse.json({
      aspirationWhatsapp: updated.aspirationWhatsapp,
      categories: cleanedCategories,
    });
  } catch (err) {
    console.error("Update aspiration settings error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan aspirasi." },
      { status: 500 }
    );
  }
}

