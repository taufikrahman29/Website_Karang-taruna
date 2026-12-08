import React from "react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { PageHeader } from "@/components/public/PageHeader";
import { GalleryGridClient } from "./GalleryGridClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Galeri Multimedia",
  description: "Dokumentasi foto dan video kegiatan Karang Taruna Kecamatan Cikancung.",
};

export default async function GaleriPage() {
  const items = await safeDb(
    () =>
      prisma.galleryItem.findMany({
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      }),
    []
  );

  const serialized = items.map((i) => ({
    id: i.id,
    title: i.title,
    description: i.description,
    mediaType: i.mediaType,
    mediaUrl: i.mediaUrl,
    category: i.category,
    eventDate: i.eventDate ? i.eventDate.toISOString() : null,
  }));

  return (
    <div>
      <PageHeader
        badge="Dokumentasi Visual"
        title="Galeri Multimedia"
        description="Arsip dokumentasi foto dan video kegiatan Karang Taruna Kecamatan Cikancung dan unit desa."
        breadcrumbs={[{ label: "Galeri Multimedia" }]}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <GalleryGridClient items={serialized} />
      </div>
    </div>
  );
}

