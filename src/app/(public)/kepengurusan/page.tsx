import React from "react";
import Link from "next/link";
import { Building2, ShieldAlert, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kepengurusan",
  description: "Struktur Kepengurusan dan Bidang Kerja Karang Taruna Kecamatan Cikancung.",
};

export default async function KepengurusanPage({
  searchParams,
}: {
  searchParams: Promise<{ level?: string; division?: string }>;
}) {
  const sp = await searchParams;
  const levelFilter = sp.level === "DESA" ? "DESA" : sp.level === "KECAMATAN" ? "KECAMATAN" : undefined;

  const officials = await safeDb(
    () =>
      prisma.official.findMany({
        where: {
          isActive: true,
          ...(levelFilter ? { level: levelFilter } : {}),
          ...(sp.division ? { division: sp.division } : {}),
        },
        include: { village: { select: { name: true, slug: true } } },
        orderBy: [{ level: "asc" }, { orderIndex: "asc" }, { createdAt: "asc" }],
      }),
    []
  );

  const divisions = Array.from(new Set(officials.map((o) => o.division)));

  return (
    <div>
      <PageHeader
        badge="E-Organization"
        title="Struktur Kepengurusan Organisasi"
        description="Direktori jabatan, bidang kerja, dan periode kepengurusan Karang Taruna Kecamatan Cikancung."
        breadcrumbs={[{ label: "Kepengurusan" }]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="rounded-2xl border border-sky-200 dark:border-sky-800/60 bg-sky-50/80 dark:bg-sky-950/30 p-4 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-sky-900 dark:text-sky-200">
            Data nama pengurus resmi tidak dikarang oleh sistem dan dikelola langsung oleh Sekretariat / Admin Kecamatan serta Admin Desa melalui modul <strong>E-Organization</strong> di Dashboard Admin.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/kepengurusan"
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              !levelFilter
                ? "bg-[#071B4D] text-white"
                : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            }`}
          >
            Semua Tingkat
          </Link>
          <Link
            href="/kepengurusan?level=KECAMATAN"
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              levelFilter === "KECAMATAN"
                ? "bg-[#071B4D] text-white"
                : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            }`}
          >
            Pengurus Kecamatan
          </Link>
          <Link
            href="/kepengurusan?level=DESA"
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              levelFilter === "DESA"
                ? "bg-[#071B4D] text-white"
                : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            }`}
          >
            Pengurus Desa
          </Link>
        </div>

        {officials.length === 0 ? (
          <EmptyState
            title="Belum Ada Data Pengurus"
            description="Data struktur kepengurusan belum ditambahkan untuk filter ini. Kelola melalui Dashboard Admin."
            icon={<Users className="h-6 w-6" />}
          />
        ) : (
          <div className="space-y-10">
            {divisions.map((division) => {
              const items = officials.filter((o) => o.division === division);
              return (
                <div key={division} className="space-y-4">
                  <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
                    <div className="h-3 w-3 rounded-full bg-[#38BDF8]" />
                    <h2 className="font-heading text-xl font-extrabold text-[#071B4D] dark:text-white">
                      {division}
                    </h2>
                    <Badge variant="slate">{items.length} Jabatan</Badge>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {items.map((off) => (
                      <Card key={off.id} className="hover:border-[#1D4ED8] transition-all">
                        <CardContent className="p-6 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <Badge variant={off.level === "KECAMATAN" ? "navy" : "blue"}>
                              {off.level === "KECAMATAN"
                                ? "Tingkat Kecamatan"
                                : off.village?.name ?? "Tingkat Desa"}
                            </Badge>
                            <span className="text-xs font-semibold text-slate-400">
                              {off.period}
                            </span>
                          </div>
                          <div>
                            <div className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                              {off.position}
                            </div>
                            <h3 className="font-heading text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                              {off.fullName}
                            </h3>
                          </div>
                          {off.bio && (
                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                              {off.bio}
                            </p>
                          )}
                          {off.village && (
                            <Link
                              href={`/desa/${off.village.slug}`}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline pt-1"
                            >
                              <Building2 className="h-3.5 w-3.5" />
                              <span>Lihat Profil {off.village.name}</span>
                            </Link>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

