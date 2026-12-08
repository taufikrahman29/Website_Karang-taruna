import React from "react";
import Link from "next/link";
import { FileCheck2, Lock, ShieldCheck, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { formatCurrencyIDR, formatDateID } from "@/lib/utils";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Transparansi Organisasi",
  description:
    "Laporan pelaksanaan program, rekapitulasi kegiatan sosial, penggunaan anggaran publik, dan daftar mitra Karang Taruna Kecamatan Cikancung.",
};

export default async function TransparansiPage() {
  const [records, programs, partners, verifiedReportsCount] = await safeDb(
    () =>
      Promise.all([
        prisma.transparencyRecord.findMany({
          where: { isPublic: true },
          orderBy: [{ fiscalYear: "desc" }, { publishedAt: "desc" }],
        }),
        prisma.program.findMany({ orderBy: { orderIndex: "asc" } }),
        prisma.partnership.findMany({
          where: { status: "AKTIF" },
          orderBy: { organizationName: "asc" },
        }),
        prisma.activityReport.count({ where: { status: "VERIFIED" } }),
      ]),
    [[], [], [], 0]
  );

  return (
    <div>
      <PageHeader
        badge="Akuntabilitas Publik"
        title="Transparansi Organisasi"
        description="Keterbukaan laporan pelaksanaan program, rekapitulasi kegiatan sosial, pertanggungjawaban anggaran yang layak dipublikasikan, evaluasi program, dan daftar mitra kerja sama."
        breadcrumbs={[{ label: "Transparansi Organisasi" }]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Privacy & Access Policy */}
        <div className="rounded-2xl border border-[#1D4ED8]/25 bg-[#1D4ED8]/5 p-5 flex items-start gap-3">
          <Lock className="h-5 w-5 text-[#1D4ED8] shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 space-y-1">
            <div className="font-bold text-[#071B4D] dark:text-white">
              Perlindungan Data Pribadi & Pembatasan Dokumen Internal
            </div>
            <p>
              Halaman ini hanya menampilkan data publik yang telah disaring dan disetujui. Data pribadi anggota (NIK, alamat lengkap) serta dokumen internal kepengurusan dibatasi aksesnya hanya untuk pengurus berwenang melalui Dashboard Admin.
            </p>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-[#071B4D] text-[#38BDF8] flex items-center justify-center">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
                  {records.length}
                </div>
                <div className="text-xs text-slate-500">Dokumen Transparansi Publik</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <div>
                <div className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
                  {verifiedReportsCount}
                </div>
                <div className="text-xs text-slate-500">Laporan Desa Terverifikasi</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <div className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
                  {partners.length}
                </div>
                <div className="text-xs text-slate-500">Mitra Kerja Sama Aktif</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Public Transparency Records */}
        <div className="space-y-4">
          <h2 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Laporan Program, Anggaran & Evaluasi
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {records.map((rec) => (
              <Card key={rec.id}>
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="navy">{rec.category}</Badge>
                    <span className="text-xs font-semibold text-slate-500">
                      Tahun {rec.fiscalYear} • {formatDateID(rec.publishedAt)}
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-bold text-[#071B4D] dark:text-white">
                    {rec.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {rec.summary}
                  </p>
                  {(rec.allocatedAmount !== null || rec.realizedAmount !== null) && (
                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                      <div>
                        <div className="text-slate-500">Alokasi</div>
                        <div className="font-bold text-slate-900 dark:text-white">
                          {formatCurrencyIDR(rec.allocatedAmount)}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500">Realisasi</div>
                        <div className="font-bold text-emerald-600 dark:text-emerald-400">
                          {formatCurrencyIDR(rec.realizedAmount)}
                        </div>
                      </div>
                    </div>
                  )}
                  {rec.documentUrl && (
                    <a
                      href={rec.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-xs font-bold text-[#1D4ED8] hover:underline"
                    >
                      Unduh Lampiran Resmi →
                    </a>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Rekap Pelaksanaan 6 Program */}
        <div className="space-y-4">
          <h2 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Evaluasi Capaian 6 Program Strategis
          </h2>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#071B4D] text-white text-xs uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Program</th>
                    <th className="px-5 py-3.5">Bidang</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Capaian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {programs.map((p) => (
                    <tr key={p.id}>
                      <td className="px-5 py-3.5 font-bold">
                        <Link href={`/program/${p.slug}`} className="text-[#1D4ED8] hover:underline">
                          {p.title}
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                        {p.category}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={p.status === "ACTIVE" ? "green" : "gold"}>
                          {p.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 font-semibold">{p.progress}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Daftar Mitra */}
        <div className="space-y-4">
          <h2 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Daftar Mitra Kerja Sama Resmi
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {partners.map((pt) => (
              <Card key={pt.id}>
                <CardContent className="p-5 space-y-1.5">
                  <Badge variant="blue">{pt.sector}</Badge>
                  <h3 className="font-heading text-base font-bold">{pt.organizationName}</h3>
                  <p className="text-xs text-slate-500">{pt.cooperationType}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

