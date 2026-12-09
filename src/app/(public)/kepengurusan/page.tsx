import React from "react";
import Link from "next/link";
import {
  Building2,
  Calendar,
  Download,
  ExternalLink,
  FileCheck2,
  FileX2,
  Landmark,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kepengurusan",
  description:
    "Struktur Kepengurusan Tingkat Kecamatan dan Profil Ketua serta SK Karang Taruna Desa se-Kecamatan Cikancung.",
};

const CANONICAL_DIVISIONS = [
  "Pimpinan Harian",
  "Kesekretariatan",
  "Keuangan dan Transparansi",
  "Bidang Sosial dan Pengabdian",
  "Bidang Pemberdayaan Ekonomi",
  "Bidang Lingkungan dan Kebersihan",
  "Bidang Teknologi dan Humas",
];

function normalizeDivision(raw: string): string {
  const cleaned = raw.trim();
  const aliasMap: Record<string, string> = {
    "Keuangan & Transparansi": "Keuangan dan Transparansi",
    "Bidang Sosial & Pengabdian": "Bidang Sosial dan Pengabdian",
    "Bidang Lingkungan & Kebersihan": "Bidang Lingkungan dan Kebersihan",
    "Bidang Teknologi & Humas": "Bidang Teknologi dan Humas",
  };
  return aliasMap[cleaned] ?? cleaned;
}

export default async function KepengurusanPage({
  searchParams,
}: {
  searchParams: Promise<{ level?: string; division?: string }>;
}) {
  const sp = await searchParams;
  const levelFilter =
    sp.level === "DESA"
      ? "DESA"
      : sp.level === "KECAMATAN"
      ? "KECAMATAN"
      : undefined;

  const showKecamatan = !levelFilter || levelFilter === "KECAMATAN";
  const showDesa = !levelFilter || levelFilter === "DESA";

  const [kecamatanOfficialsRaw, villagesRaw] = await Promise.all([
    showKecamatan
      ? safeDb(
          () =>
            prisma.official.findMany({
              where: {
                level: "KECAMATAN",
                isActive: true,
                NOT: { fullName: { contains: "Menunggu Pengisian" } },
              },
              orderBy: [{ orderIndex: "asc" }, { createdAt: "asc" }],
            }),
          []
        )
      : Promise.resolve([]),
    showDesa
      ? safeDb(
          () =>
            prisma.village.findMany({
              where: { isActive: true },
              orderBy: { name: "asc" },
              select: {
                id: true,
                name: true,
                slug: true,
                code: true,
                chairpersonName: true,
                chairpersonPhotoUrl: true,
                period: true,
                skDocumentUrl: true,
                skFileName: true,
                skUploadedAt: true,
              },
            }),
          []
        )
      : Promise.resolve([]),
  ]);

  // Normalize categories & order systematically
  const kecamatanOfficials = kecamatanOfficialsRaw.map((o) => ({
    ...o,
    normalizedDivision: normalizeDivision(o.division),
  }));

  const availableDivisions = Array.from(
    new Set(kecamatanOfficials.map((o) => o.normalizedDivision))
  ).sort((a, b) => {
    const idxA = CANONICAL_DIVISIONS.indexOf(a);
    const idxB = CANONICAL_DIVISIONS.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });

  const activeDivision =
    sp.division && availableDivisions.includes(sp.division)
      ? sp.division
      : undefined;

  const filteredOfficials = activeDivision
    ? kecamatanOfficials.filter((o) => o.normalizedDivision === activeDivision)
    : kecamatanOfficials;

  const displayedDivisions = activeDivision
    ? [activeDivision]
    : availableDivisions;

  return (
    <div>
      <PageHeader
        badge="E-Organization"
        title="Kepengurusan Karang Taruna"
        description="Pusat informasi resmi struktur pengurus tingkat Kecamatan Cikancung serta profil Ketua dan SK Kepengurusan Karang Taruna tingkat Desa."
        breadcrumbs={[{ label: "Kepengurusan" }]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Level Navigation Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/kepengurusan"
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                !levelFilter
                  ? "bg-[#071B4D] text-white shadow-sm dark:bg-[#0D6EFD]"
                  : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0D6EFD]"
              }`}
            >
              Semua Tingkat
            </Link>
            <Link
              href="/kepengurusan?level=KECAMATAN"
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                levelFilter === "KECAMATAN"
                  ? "bg-[#071B4D] text-white shadow-sm dark:bg-[#0D6EFD]"
                  : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0D6EFD]"
              }`}
            >
              Pengurus Kecamatan
            </Link>
            <Link
              href="/kepengurusan?level=DESA"
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                levelFilter === "DESA"
                  ? "bg-[#071B4D] text-white shadow-sm dark:bg-[#0D6EFD]"
                  : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0D6EFD]"
              }`}
            >
              Pengurus Desa
            </Link>
          </div>

          <div className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="h-4 w-4 text-[#0D6EFD] shrink-0" />
            <span>Data resmi terverifikasi melalui modul E-Organization</span>
          </div>
        </div>

        {/* SECTION 1: PENGURUS TINGKAT KECAMATAN */}
        {showKecamatan && (
          <section className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#F4B400]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#9A6E00] dark:text-[#F4B400]">
                  <Users className="h-3.5 w-3.5" />
                  <span>Tingkat Kecamatan</span>
                </div>
                <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#071B4D] dark:text-white">
                  Struktur Pengurus Kecamatan Cikancung
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  Seluruh jajaran pengurus resmi Karang Taruna tingkat Kecamatan yang dikelompokkan berdasarkan bidang kerja.
                </p>
              </div>
            </div>

            {/* Category Chips */}
            {availableDivisions.length > 1 && (
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={levelFilter ? `/kepengurusan?level=${levelFilter}` : "/kepengurusan"}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    !activeDivision
                      ? "bg-[#0D6EFD] text-white"
                      : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
                  }`}
                >
                  Semua Bidang
                </Link>
                {availableDivisions.map((div) => (
                  <Link
                    key={div}
                    href={`/kepengurusan?${levelFilter ? `level=${levelFilter}&` : ""}division=${encodeURIComponent(div)}`}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      activeDivision === div
                        ? "bg-[#0D6EFD] text-white"
                        : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
                    }`}
                  >
                    {div}
                  </Link>
                ))}
              </div>
            )}

            {filteredOfficials.length === 0 ? (
              <EmptyState
                title="Belum Ada Data Pengurus Kecamatan"
                description="Pengurus resmi tingkat Kecamatan belum ditambahkan oleh Admin Kecamatan melalui modul E-Organization."
                icon={<Users className="h-6 w-6" />}
              />
            ) : (
              <div className="space-y-10">
                {displayedDivisions.map((division) => {
                  const items = filteredOfficials.filter(
                    (o) => o.normalizedDivision === division
                  );
                  if (items.length === 0) return null;
                  return (
                    <div key={division} className="space-y-4">
                      <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
                        <div className="flex items-center gap-3">
                          <span className="h-3 w-3 rounded-full bg-[#F4B400] shadow-[0_0_8px_rgba(244,180,0,0.6)]" />
                          <h3 className="font-heading text-lg sm:text-xl font-extrabold text-[#071B4D] dark:text-white">
                            {division}
                          </h3>
                        </div>
                        <Badge variant="navy">{items.length} Pengurus</Badge>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {items.map((off) => (
                          <Card
                            key={off.id}
                            className="overflow-hidden border-slate-200 dark:border-slate-800 hover:border-[#0D6EFD] dark:hover:border-[#38BDF8] hover:-translate-y-0.5 transition-all"
                          >
                            {/* Visual Profile Header / Neutral Placeholder */}
                            <div className="relative aspect-[4/3] w-full bg-gradient-to-br from-[#071B4D] via-[#0D3B8E] to-[#0D6EFD] overflow-hidden">
                              {off.photoUrl ? (
                                <img
                                  src={off.photoUrl}
                                  alt={`${off.fullName} — ${off.position}`}
                                  className="h-full w-full object-cover object-top"
                                />
                              ) : (
                                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-white/80">
                                  <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-white/25 bg-white/10 backdrop-blur-sm">
                                    <User className="h-10 w-10 text-white/85" />
                                  </div>
                                  <span className="text-[11px] font-semibold tracking-wide text-sky-100/80">
                                    Foto Resmi Belum Diunggah
                                  </span>
                                </div>
                              )}
                              <div className="absolute top-3 left-3">
                                <Badge variant="gold">Kecamatan</Badge>
                              </div>
                              <div className="absolute top-3 right-3 rounded-lg bg-[#071B4D]/85 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                                {off.period}
                              </div>
                            </div>

                            <CardContent className="p-5 space-y-2.5">
                              <div>
                                <div className="text-xs font-extrabold uppercase tracking-wider text-[#0D6EFD] dark:text-[#38BDF8]">
                                  {off.position}
                                </div>
                                <h4 className="font-heading text-lg font-extrabold text-[#071B4D] dark:text-white mt-0.5 leading-snug">
                                  {off.fullName}
                                </h4>
                              </div>
                              {off.bio && (
                                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                                  {off.bio}
                                </p>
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
          </section>
        )}

        {/* SECTION 2: PENGURUS TINGKAT DESA (Hanya Ketua + SK Kepengurusan) */}
        {showDesa && (
          <section className="space-y-6">
            <div className="space-y-1 border-t border-slate-200 dark:border-slate-800 pt-10">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#0D6EFD]/10 dark:bg-[#38BDF8]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0D6EFD] dark:text-[#38BDF8]">
                <Landmark className="h-3.5 w-3.5" />
                <span>Tingkat Desa</span>
              </div>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#071B4D] dark:text-white">
                Ketua &amp; SK Kepengurusan Karang Taruna Desa
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
                Menampilkan profil Ketua Karang Taruna Desa beserta akses resmi Dokumen SK Kepengurusan masing-masing desa yang dikelola langsung oleh Admin Desa.
              </p>
            </div>

            {villagesRaw.length === 0 ? (
              <EmptyState
                title="Belum Ada Data Karang Taruna Desa"
                description="Daftar Karang Taruna Desa akan tampil di sini setelah ditambahkan melalui Dashboard Admin."
                icon={<Building2 className="h-6 w-6" />}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {villagesRaw.map((village) => {
                  const hasChairperson = Boolean(village.chairpersonName?.trim());
                  const hasSk = Boolean(village.skDocumentUrl?.trim());
                  const downloadName = `SK-Kepengurusan-${village.slug}.pdf`;

                  return (
                    <Card
                      key={village.id}
                      className="overflow-hidden border-slate-200 dark:border-slate-800 hover:border-[#0D6EFD] dark:hover:border-[#38BDF8] transition-all flex flex-col"
                    >
                      {/* Chairperson Photo / Neutral Placeholder */}
                      <div className="relative aspect-[4/3] w-full bg-gradient-to-br from-[#071B4D] via-[#0B2D6E] to-[#1D4ED8] overflow-hidden">
                        {village.chairpersonPhotoUrl ? (
                          <img
                            src={village.chairpersonPhotoUrl}
                            alt={
                              hasChairperson
                                ? `${village.chairpersonName} — Ketua Karang Taruna ${village.name}`
                                : `Ketua Karang Taruna ${village.name}`
                            }
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-white/80">
                            <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-white/25 bg-white/10 backdrop-blur-sm">
                              <User className="h-10 w-10 text-white/85" />
                            </div>
                            <span className="text-[11px] font-semibold tracking-wide text-sky-100/80">
                              Foto Ketua Belum Diunggah
                            </span>
                          </div>
                        )}
                        <div className="absolute top-3 left-3">
                          <Badge variant="blue">{village.name}</Badge>
                        </div>
                        <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-lg bg-[#071B4D]/85 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                          <Calendar className="h-3 w-3 text-[#F4B400]" />
                          <span>{village.period}</span>
                        </div>
                      </div>

                      <CardContent className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0D6EFD] dark:text-[#38BDF8]">
                            Ketua Karang Taruna Desa
                          </div>
                          {hasChairperson ? (
                            <h3 className="font-heading text-lg font-extrabold text-[#071B4D] dark:text-white leading-snug">
                              {village.chairpersonName}
                            </h3>
                          ) : (
                            <p className="text-sm font-medium italic text-slate-400 dark:text-slate-500">
                              Nama Ketua Belum Diinput Admin Desa
                            </p>
                          )}
                          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            {village.name} • Periode {village.period}
                          </div>
                        </div>

                        {/* SK Kepengurusan PDF Box */}
                        <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#081533] p-3.5 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Dokumen SK Kepengurusan
                            </span>
                            {hasSk ? (
                              <Badge variant="green">PDF Tersedia</Badge>
                            ) : (
                              <Badge variant="slate">Belum Ada</Badge>
                            )}
                          </div>

                          {hasSk && village.skDocumentUrl ? (
                            <>
                              {village.skFileName && (
                                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
                                  <FileCheck2 className="h-4 w-4 text-emerald-500 shrink-0" />
                                  <span className="truncate">{village.skFileName}</span>
                                </div>
                              )}
                              <div className="grid grid-cols-2 gap-2 pt-0.5">
                                <a
                                  href={village.skDocumentUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#071B4D] dark:bg-[#0D6EFD] px-3 py-2 text-xs font-bold text-white hover:opacity-90 transition-opacity"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                  <span>Lihat SK</span>
                                </a>
                                <a
                                  href={village.skDocumentUrl}
                                  download={downloadName}
                                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#0D6EFD]/35 bg-white dark:bg-[#0C1E4A] px-3 py-2 text-xs font-bold text-[#0D6EFD] dark:text-[#38BDF8] hover:bg-sky-50 dark:hover:bg-[#13295E] transition-colors"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                  <span>Unduh SK</span>
                                </a>
                              </div>
                            </>
                          ) : (
                            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 py-1">
                              <FileX2 className="h-4 w-4 text-slate-400 shrink-0" />
                              <span>SK Kepengurusan Belum Tersedia</span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
