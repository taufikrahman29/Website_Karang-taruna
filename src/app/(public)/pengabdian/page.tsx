import React from "react";
import Link from "next/link";
import { ArrowRight, HeartHandshake, Leaf, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { formatDateID } from "@/lib/utils";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pengabdian Masyarakat",
  description: "Aksi sosial, kemanusiaan, dan pelestarian lingkungan Karang Taruna Kecamatan Cikancung.",
};

export default async function PengabdianPage() {
  const [programs, news, verifiedReports] = await safeDb(
    () =>
      Promise.all([
        prisma.program.findMany({
          where: { slug: { in: ["cikancung-peduli", "cikancung-hijau"] } },
          orderBy: { orderIndex: "asc" },
        }),
        prisma.news.findMany({
          where: { status: "PUBLISHED", category: "PENGABDIAN" },
          orderBy: { publishedAt: "desc" },
          take: 6,
        }),
        prisma.activityReport.findMany({
          where: { status: "VERIFIED" },
          include: { village: { select: { name: true } } },
          orderBy: { activityDate: "desc" },
          take: 6,
        }),
      ]),
    [[], [], []]
  );

  return (
    <div>
      <PageHeader
        badge="Solidaritas & Aksi Sosial"
        title="Pengabdian Masyarakat"
        description="Wujud nyata kesetiakawanan sosial pemuda Kecamatan Cikancung melalui aksi kemanusiaan, tanggap bencana, bakti sosial, dan pelestarian lingkungan."
        breadcrumbs={[{ label: "Pengabdian Masyarakat" }]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {programs.map((p) => (
            <Link key={p.id} href={`/program/${p.slug}`} className="group block">
              <Card className="h-full overflow-hidden hover:border-[#1D4ED8] transition-all">
                <img
                  src={p.coverImage || "/images/program-peduli.svg"}
                  alt={p.title}
                  className="h-52 w-full object-cover"
                />
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center gap-2">
                    {p.slug === "cikancung-hijau" ? (
                      <Leaf className="h-5 w-5 text-emerald-500" />
                    ) : (
                      <HeartHandshake className="h-5 w-5 text-[#1D4ED8]" />
                    )}
                    <Badge variant="gold">{p.category}</Badge>
                  </div>
                  <h2 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white group-hover:text-[#1D4ED8]">
                    {p.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {p.description}
                  </p>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8]">
                    <span>Lihat Detail & Rencana Kegiatan</span>
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Liputan Pengabdian */}
        <div className="space-y-5">
          <h2 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Liputan Pengabdian Masyarakat
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {news.map((n) => (
              <Link key={n.id} href={`/berita/${n.slug}`} className="group block">
                <Card className="h-full hover:border-[#1D4ED8]">
                  <CardContent className="p-5 space-y-2">
                    <Badge variant="blue">PENGABDIAN</Badge>
                    <h3 className="font-heading text-base font-bold text-slate-900 dark:text-white group-hover:text-[#1D4ED8]">
                      {n.title}
                    </h3>
                    <p className="text-xs text-slate-500">{formatDateID(n.publishedAt)}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3">
                      {n.excerpt}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Laporan Aksi Terverifikasi */}
        <div className="space-y-5">
          <h2 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Laporan Aksi Desa Terverifikasi
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {verifiedReports.map((r) => (
              <Card key={r.id}>
                <CardContent className="p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="green">
                      <ShieldCheck className="h-3 w-3" />
                      <span>Terverifikasi</span>
                    </Badge>
                    <span className="text-xs text-slate-500">
                      {formatDateID(r.activityDate)}
                    </span>
                  </div>
                  <h3 className="font-heading text-base font-bold text-slate-900 dark:text-white">
                    {r.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {r.summary}
                  </p>
                  <div className="text-[11px] font-semibold text-[#1D4ED8]">
                    {r.village?.name ?? "Kecamatan Cikancung"} • {r.participantsCount} peserta
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

