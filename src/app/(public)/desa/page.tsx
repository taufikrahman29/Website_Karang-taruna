import React from "react";
import Link from "next/link";
import { ArrowRight, Building2, FileCheck2, Search, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Karang Taruna Desa",
  description: "Direktori jaringan Karang Taruna Desa se-Kecamatan Cikancung.",
};

export default async function DesaDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";

  const villages = await safeDb(
    () =>
      prisma.village.findMany({
        where: {
          isActive: true,
          ...(q
            ? {
                OR: [
                  { name: { contains: q } },
                  { code: { contains: q } },
                ],
              }
            : {}),
        },
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { officials: true, members: true, reports: true, news: true },
          },
        },
      }),
    []
  );

  return (
    <div>
      <PageHeader
        badge="Youth Network Platform"
        title="Jaringan Karang Taruna Desa"
        description="Direktori resmi organisasi Karang Taruna tingkat desa di wilayah Kecamatan Cikancung. Nama desa dan data kepengurusan dikelola langsung melalui Dashboard Admin."
        breadcrumbs={[{ label: "Karang Taruna Desa" }]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <form method="GET" className="max-w-md flex gap-2">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Cari nama desa..."
              className="h-10 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0C1836] pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>
          <button
            type="submit"
            className="h-10 px-4 rounded-xl bg-[#071B4D] text-white text-sm font-semibold hover:bg-[#1D4ED8] cursor-pointer"
          >
            Cari
          </button>
        </form>

        {villages.length === 0 ? (
          <EmptyState
            title="Desa Tidak Ditemukan"
            description="Tidak ada data Karang Taruna Desa yang sesuai dengan pencarian."
            icon={<Building2 className="h-6 w-6" />}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {villages.map((v) => (
              <Link key={v.id} href={`/desa/${v.slug}`} className="group block">
                <Card className="h-full hover:border-[#1D4ED8] hover:-translate-y-0.5 transition-all">
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={v.logoUrl || "/images/logo-karang-taruna.png"}
                          alt={v.name}
                          className="h-12 w-12 rounded-xl shrink-0"
                        />
                        <div>
                          <Badge variant="navy">{v.code || "UNIT DESA"}</Badge>
                          <h2 className="font-heading text-lg font-extrabold text-[#071B4D] dark:text-white group-hover:text-[#1D4ED8] mt-1">
                            {v.name}
                          </h2>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                      <div>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Ketua:{" "}
                        </span>
                        {v.chairpersonName || (
                          <span className="italic text-slate-400">
                            Menunggu pembaruan Admin Desa
                          </span>
                        )}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Periode:{" "}
                        </span>
                        {v.period}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 py-2">
                        <div className="text-sm font-bold text-[#071B4D] dark:text-white">
                          {v._count.officials}
                        </div>
                        <div className="text-[10px] text-slate-500">Pengurus</div>
                      </div>
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 py-2">
                        <div className="text-sm font-bold text-[#071B4D] dark:text-white flex items-center justify-center gap-1">
                          <Users className="h-3 w-3 text-[#1D4ED8]" />
                          {v._count.members}
                        </div>
                        <div className="text-[10px] text-slate-500">Anggota</div>
                      </div>
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 py-2">
                        <div className="text-sm font-bold text-[#071B4D] dark:text-white flex items-center justify-center gap-1">
                          <FileCheck2 className="h-3 w-3 text-emerald-500" />
                          {v._count.reports}
                        </div>
                        <div className="text-[10px] text-slate-500">Laporan</div>
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8]">
                      <span>Buka Profil Desa</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

