import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { formatDateID, safeJsonParse } from "@/lib/utils";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function DesaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const village = await safeDb(
    () =>
      prisma.village.findUnique({
        where: { slug },
        include: {
          officials: { where: { isActive: true }, orderBy: { orderIndex: "asc" } },
          news: {
            where: { status: "PUBLISHED" },
            orderBy: { publishedAt: "desc" },
            take: 4,
          },
          galleryItems: { orderBy: { createdAt: "desc" }, take: 6 },
          reports: {
            where: { status: "VERIFIED" },
            orderBy: { activityDate: "desc" },
            take: 5,
          },
          _count: { select: { members: true } },
        },
      }),
    null
  );

  if (!village) notFound();

  const workPrograms = safeJsonParse<string[]>(village.workPrograms, []);

  return (
    <div>
      <PageHeader
        badge={`${village.code || "KARANG TARUNA DESA"} • PERIODE ${village.period}`}
        title={`Karang Taruna ${village.name}`}
        description={
          village.profile ||
          `Profil organisasi, pengurus, dan program kerja Karang Taruna ${village.name}.`
        }
        breadcrumbs={[
          { label: "Karang Taruna Desa", href: "/desa" },
          { label: village.name },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-8 space-y-8">
            {/* Visi & Misi */}
            <Card>
              <CardContent className="p-6 sm:p-8 space-y-4">
                <h2 className="font-heading text-xl font-extrabold text-[#071B4D] dark:text-white">
                  Visi, Misi & Program Kerja
                </h2>
                {village.vision && (
                  <div className="rounded-xl bg-[#071B4D]/5 dark:bg-white/5 p-4">
                    <div className="text-xs font-bold uppercase text-[#1D4ED8] mb-1">
                      Visi Desa
                    </div>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      {village.vision}
                    </p>
                  </div>
                )}
                {village.mission && (
                  <div>
                    <div className="text-xs font-bold uppercase text-[#1D4ED8] mb-1">
                      Misi Desa
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line">
                      {village.mission}
                    </p>
                  </div>
                )}
                {workPrograms.length > 0 && (
                  <div>
                    <div className="text-xs font-bold uppercase text-[#1D4ED8] mb-2">
                      Program Kerja Prioritas
                    </div>
                    <ul className="space-y-2">
                      {workPrograms.map((wp, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{wp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Pengurus Desa */}
            <Card>
              <CardContent className="p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-xl font-extrabold text-[#071B4D] dark:text-white">
                    Ketua & Pengurus Desa
                  </h2>
                  <Badge variant="blue">{village.officials.length} Pengurus</Badge>
                </div>
                {village.officials.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Data struktur pengurus {village.name} belum diinput oleh Admin Desa.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {village.officials.map((o) => (
                      <div
                        key={o.id}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 p-4"
                      >
                        <div className="text-xs font-bold text-[#1D4ED8]">
                          {o.position}
                        </div>
                        <div className="font-heading text-base font-bold text-slate-900 dark:text-white">
                          {o.fullName}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {o.division} • {o.period}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Berita & Laporan Terverifikasi */}
            <Card>
              <CardContent className="p-6 sm:p-8 space-y-4">
                <h2 className="font-heading text-xl font-extrabold text-[#071B4D] dark:text-white">
                  Berita & Laporan Kegiatan Desa
                </h2>
                {village.news.length === 0 && village.reports.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Belum ada berita atau laporan kegiatan terverifikasi untuk {village.name}.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {village.news.map((n) => (
                      <Link
                        key={n.id}
                        href={`/berita/${n.slug}`}
                        className="block rounded-xl border border-slate-200 dark:border-slate-800 p-4 hover:border-[#1D4ED8]"
                      >
                        <Badge variant="blue" className="mb-1">{n.category}</Badge>
                        <h3 className="font-heading text-sm font-bold text-slate-900 dark:text-white">
                          {n.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          {formatDateID(n.publishedAt)}
                        </p>
                      </Link>
                    ))}
                    {village.reports.map((r) => (
                      <div
                        key={r.id}
                        className="rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 p-4"
                      >
                        <Badge variant="green" className="mb-1">Laporan Terverifikasi</Badge>
                        <h3 className="font-heading text-sm font-bold text-slate-900 dark:text-white">
                          {r.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                          {formatDateID(r.activityDate)} • {r.participantsCount} peserta • {r.location}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <img
                    src={village.logoUrl || "/images/logo-karang-taruna.png"}
                    alt={village.name}
                    className="h-14 w-14 rounded-2xl"
                  />
                  <div>
                    <h3 className="font-heading text-base font-bold text-slate-900 dark:text-white">
                      {village.name}
                    </h3>
                    <p className="text-xs text-slate-500">Periode {village.period}</p>
                  </div>
                </div>
                <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="font-semibold block text-slate-400">Ketua Desa</span>
                    <span>
                      {village.chairpersonName || "Belum diisi (kelola via Admin Desa)"}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <span>{village.address || "Kecamatan Cikancung"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                    <span>{village.chairpersonPhone || "Belum tersedia"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                    <span>{village.email || "Belum tersedia"}</span>
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <Users className="h-4 w-4 text-[#38BDF8]" />
                    <span className="font-semibold">
                      {village._count.members} Anggota Terdaftar
                    </span>
                  </div>
                </div>
                <Link
                  href="/anggota/daftar"
                  className="block w-full text-center rounded-xl bg-[#071B4D] text-white py-2.5 text-xs font-bold hover:bg-[#1D4ED8] transition-colors"
                >
                  Daftar Anggota di {village.name}
                </Link>
              </CardContent>
            </Card>

            {/* Galeri Desa */}
            <Card>
              <CardContent className="p-6 space-y-3">
                <h3 className="font-heading text-base font-bold text-slate-900 dark:text-white">
                  Galeri Dokumentasi
                </h3>
                {village.galleryItems.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Belum ada dokumentasi khusus desa ini.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {village.galleryItems.map((g) => (
                      <img
                        key={g.id}
                        src={g.mediaUrl}
                        alt={g.title}
                        className="h-24 w-full rounded-xl object-cover"
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

