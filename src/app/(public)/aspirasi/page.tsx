import React from "react";
import { prisma } from "@/lib/prisma";
import { getWebsiteSettings } from "@/lib/queries";
import { safeJsonParse } from "@/lib/utils";
import { DEFAULT_ASPIRATION_CATEGORIES } from "@/lib/aspirations";
import { AspirasiDigitalClient } from "@/components/aspirasi/AspirasiDigitalClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Aspirasi Digital — Suara Anda, Perubahan Bersama",
  description:
    "Sampaikan aspirasi cepat via WhatsApp atau formulir aspirasi online Karang Taruna Kecamatan Cikancung dan pantau progres tindak lanjutnya.",
};

export default async function AspirasiPage() {
  const settings = await getWebsiteSettings();
  let villages: Array<{ id: string; name: string }> = [];
  try {
    villages = await prisma.village.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    });
  } catch (err) {
    console.error("[AspirasiPage] Database unavailable:", err);
  }

  const categories = safeJsonParse<string[]>(
    settings?.aspirationCategoriesJson,
    DEFAULT_ASPIRATION_CATEGORIES
  );

  return (
    <AspirasiDigitalClient
      whatsappNumber={settings?.aspirationWhatsapp || settings?.whatsapp || ""}
      categories={categories}
      villages={villages}
    />
  );
}

