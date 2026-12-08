import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, MapPin, Target, User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { formatDateID, safeJsonParse } from "@/lib/utils";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

interface ActivityEntry {
  title: string;
  date: string;
  status: string;
}

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const program = await safeDb(
    () =>
      prisma.program.findUnique({
        where: { slug },
        include: {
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
        },
      }),
    null
  );

  if (!program) notFound();

  const activities = safeJsonParse<ActivityEntry[]>(program.activitiesJson, []);

  return (
    <div>
      <PageHeader
        badge={program.category}
        title={program.title}
        description={program.tagline}
        breadcrumbs={[
          { label: "Program Strategis", href: "/program" },
          { label: program.title },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <Card className="overflow-hidden">
              <img
                src={program.coverImage || "/images/program-peduli.svg"}
                alt={program.title}
                className="w-full max-h-[380px] object-cover"
              />
              <CardContent className="p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="font-heading text-xl font-extrabold text-[#071B4D] dark:text-white mb-2">
                    Deskripsi Program
                  </h2>
                  <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {program.description}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#071B4D]/5 dark:bg-white/5 p-5 space-y-2">
                  <div className="flex items-center gap-2 font-heading text-base font-bold text-[#071B4D] dark:text-[#38BDF8]">
                    <Target className="h-5 w-5" />
                    <span>Tujuan Strategis</span>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                    {program.objectives}
                  </p>
                </div>

                {/* Daftar Kegiatan */}
                <div>
                  <h3 className="font-heading text-lg font-extrabold text-[#071B4D] dark:text-white mb-3">
                    Daftar Rencana & Realisasi Kegiatan
                  </h3>
                  {activities.length === 0 ? (
                    <p className="text-sm text-slate-500">Belum ada rincian kegiatan.</p>
                  ) : (
                    <div className="space-y-3">
                      {activities.map((act, idx) => (
                        <div
                          key={idx}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 p-4"
                        >
                          <div className="flex items-start gap-2.5">
                            <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                            <div>
                              <div className="text-sm font-bold text-slate-900 dark:text-white">
                                {act.title}
                              </div>
                              <div className="text-xs text-slate-500">Jadwal: {act.date}</div>
                            </div>
                          </div>
                          <Badge variant="gold">{act.status}</Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Dokumentasi & Galeri Program */}
            <Card>
              <CardContent className="p-6 sm:p-8 space-y-4">
                <h2 className="font-heading text-xl font-extrabold text-[#071B4D] dark:text-white">
                  Galeri & Dokumentasi Program
                </h2>
                {program.galleryItems.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Dokumentasi tambahan dapat diunggah melalui Dashboard Admin.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {program.galleryItems.map((g) => (
                      <div key={g.id} className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                        <img
                          src={g.mediaUrl}
                          alt={g.title}
                          className="h-44 w-full object-cover"
                        />
                        <div className="p-3 text-xs font-semibold">{g.title}</div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <Card>
              <CardContent className="p-6 space-y-4">
                <h3 className="font-heading text-base font-extrabold text-[#071B4D] dark:text-white">
                  Status Pelaksanaan
                </h3>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">Status</span>
                  <Badge variant={program.status === "ACTIVE" ? "green" : "gold"}>
                    {program.status === "ACTIVE"
                      ? "Berjalan"
                      : program.status === "COMPLETED"
                      ? "Selesai"
                      : "Terjadwal"}
                  </Badge>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span>Capaian</span>
                    <span>{program.progress}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#071B4D] to-[#1D4ED8]"
                      style={{ width: `${program.progress}%` }}
                    />
                  </div>
                </div>
                {program.location && (
                  <div className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <MapPin className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                    <span>{program.location}</span>
                  </div>
                )}
                {program.picName && (
                  <div className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <User className="h-4 w-4 text-[#38BDF8] shrink-0" />
                    <span>Penanggung Jawab: {program.picName}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 space-y-3">
                <h3 className="font-heading text-base font-extrabold text-[#071B4D] dark:text-white">
                  Berita Terkait
                </h3>
                {program.news.length === 0 ? (
                  <p className="text-xs text-slate-500">Belum ada berita terkait.</p>
                ) : (
                  <div className="space-y-3">
                    {program.news.map((n) => (
                      <Link
                        key={n.id}
                        href={`/berita/${n.slug}`}
                        className="block rounded-xl border border-slate-200 dark:border-slate-800 p-3 hover:border-[#1D4ED8]"
                      >
                        <div className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">
                          {n.title}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1">
                          {formatDateID(n.publishedAt)}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}

