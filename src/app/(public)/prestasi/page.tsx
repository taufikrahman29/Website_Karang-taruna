import React from "react";
import Link from "next/link";
import { Award, Trophy } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { formatDateID } from "@/lib/utils";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import type { AchievementLevel } from "@prisma/client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Prestasi & Penghargaan",
  description: "Rekam jejak prestasi dan apresiasi Karang Taruna Kecamatan Cikancung.",
};

const LEVELS: AchievementLevel[] = ["NASIONAL", "PROVINSI", "KABUPATEN", "KECAMATAN"];

export default async function PrestasiPage({
  searchParams,
}: {
  searchParams: Promise<{ level?: string }>;
}) {
  const sp = await searchParams;
  const level = LEVELS.includes(sp.level as AchievementLevel)
    ? (sp.level as AchievementLevel)
    : undefined;

  const [achievements, achievementNews] = await safeDb(
    () =>
      Promise.all([
        prisma.achievement.findMany({
          where: level ? { level } : {},
          orderBy: [{ year: "desc" }, { createdAt: "desc" }],
        }),
        prisma.news.findMany({
          where: { status: "PUBLISHED", category: "PRESTASI" },
          orderBy: { publishedAt: "desc" },
          take: 4,
        }),
      ]),
    [[], []]
  );

  return (
    <div>
      <PageHeader
        badge="Apresiasi & Capaian"
        title="Prestasi & Penghargaan"
        description="Rekam jejak penghargaan organisasi, inovasi kepemudaan, dan capaian Karang Taruna Desa se-Kecamatan Cikancung."
        breadcrumbs={[{ label: "Prestasi & Penghargaan" }]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="flex flex-wrap gap-2">
          <Link
            href="/prestasi"
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              !level
                ? "bg-[#071B4D] text-white"
                : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700"
            }`}
          >
            Semua Tingkat
          </Link>
          {LEVELS.map((lvl) => (
            <Link
              key={lvl}
              href={`/prestasi?level=${lvl}`}
              className={`px-4 py-2 rounded-xl text-xs font-bold ${
                level === lvl
                  ? "bg-[#071B4D] text-white"
                  : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700"
              }`}
            >
              {lvl}
            </Link>
          ))}
        </div>

        {achievements.length === 0 ? (
          <EmptyState
            title="Belum Ada Catatan Prestasi"
            description="Data prestasi pada tingkat ini belum ditambahkan oleh pengurus."
            icon={<Trophy className="h-6 w-6" />}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {achievements.map((item) => (
              <Card key={item.id} className="overflow-hidden">
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-44 w-full object-cover"
                  />
                )}
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="gold">{item.level}</Badge>
                    <span className="text-xs font-bold text-slate-500">{item.year}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Award className="h-5 w-5 text-[#38BDF8] shrink-0 mt-0.5" />
                    <h2 className="font-heading text-lg font-extrabold text-[#071B4D] dark:text-white">
                      {item.title}
                    </h2>
                  </div>
                  <div className="text-xs font-semibold text-[#1D4ED8]">
                    Penerima: {item.recipientName}
                  </div>
                  <div className="text-xs text-slate-500">
                    Penyelenggara: {item.organizer} • {item.category}
                  </div>
                  {item.description && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {achievementNews.length > 0 && (
          <div className="space-y-4">
            <h2 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
              Kabar Prestasi & Kaderisasi
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {achievementNews.map((n) => (
                <Link key={n.id} href={`/berita/${n.slug}`}>
                  <Card className="hover:border-[#1D4ED8]">
                    <CardContent className="p-5 space-y-1.5">
                      <Badge variant="blue">PRESTASI</Badge>
                      <h3 className="font-heading text-base font-bold">{n.title}</h3>
                      <p className="text-xs text-slate-500">{formatDateID(n.publishedAt)}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

