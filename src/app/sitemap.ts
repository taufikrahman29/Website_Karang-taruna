import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { ALL_15_MENUS } from "@/lib/navigation";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const staticEntries: MetadataRoute.Sitemap = [
    ...ALL_15_MENUS,
    { label: "Aspirasi Digital", href: "/aspirasi" },
    { label: "Tracking Aspirasi", href: "/aspirasi/tracking" },
  ].map((m) => ({
    url: `${baseUrl}${m.href}`,
    lastModified: new Date(),
    changeFrequency: m.href === "/" || m.href === "/berita" ? "daily" : "weekly",
    priority: m.href === "/" ? 1 : 0.8,
  }));

  try {
    const [villages, programs, news, agendas] = await Promise.all([
      prisma.village.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
      prisma.program.findMany({ select: { slug: true, updatedAt: true } }),
      prisma.news.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
      prisma.agenda.findMany({ select: { slug: true, updatedAt: true } }),
    ]);

    return [
      ...staticEntries,
      ...villages.map((v) => ({
        url: `${baseUrl}/desa/${v.slug}`,
        lastModified: v.updatedAt,
        priority: 0.7,
      })),
      ...programs.map((p) => ({
        url: `${baseUrl}/program/${p.slug}`,
        lastModified: p.updatedAt,
        priority: 0.8,
      })),
      ...news.map((n) => ({
        url: `${baseUrl}/berita/${n.slug}`,
        lastModified: n.updatedAt,
        priority: 0.7,
      })),
      ...agendas.map((a) => ({
        url: `${baseUrl}/agenda/${a.slug}`,
        lastModified: a.updatedAt,
        priority: 0.7,
      })),
    ];
  } catch {
    return staticEntries;
  }
}

