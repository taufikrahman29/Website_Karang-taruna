import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  Compass,
  FileText,
  Handshake,
  Layers,
  MapPin,
  Newspaper,
  Quote,
  UserPlus,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getWebsiteSettings } from "@/lib/queries";
import { formatDateID } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const settings = await getWebsiteSettings();

  let dbConnected = true;
  let villagesCount = 9;
  let membersCount = 0;
  let programsCount = 6;
  let reportsCount = 0;
  let latestNews: Awaited<ReturnType<typeof prisma.news.findMany>> = [];
  let programs: Awaited<ReturnType<typeof prisma.program.findMany>> = [];
  let upcomingAgendas: Awaited<ReturnType<typeof prisma.agenda.findMany>> = [];
  let villages: Array<{
    id: string;
    name: string;
    slug: string;
    code: string | null;
    logoUrl: string | null;
    period: string;
  }> = [];
  let galleryItems: Awaited<ReturnType<typeof prisma.galleryItem.findMany>> = [];
  let partners: Awaited<ReturnType<typeof prisma.partnership.findMany>> = [];

  try {
    [
      villagesCount,
      membersCount,
      programsCount,
      reportsCount,
      latestNews,
      programs,
      upcomingAgendas,
      villages,
      galleryItems,
      partners,
    ] = await Promise.all([
      prisma.village.count({ where: { isActive: true } }),
      prisma.member.count(),
      prisma.program.count(),
      prisma.activityReport.count(),
      prisma.news.findMany({
        where: { status: "PUBLISHED" },
        orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
        take: 4,
      }),
      prisma.program.findMany({
        orderBy: { orderIndex: "asc" },
        take: 6,
      }),
      prisma.agenda.findMany({
        where: { status: { in: ["UPCOMING", "ONGOING"] } },
        orderBy: { startDate: "asc" },
        take: 3,
      }),
      prisma.village.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" },
        take: 9,
        select: {
          id: true,
          name: true,
          slug: true,
          code: true,
          logoUrl: true,
          period: true,
        },
      }),
      prisma.galleryItem.findMany({
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        take: 4,
      }),
      prisma.partnership.findMany({
        where: { status: "AKTIF" },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        take: 6,
      }),
    ]);
  } catch (err) {
    console.error("[HomePage] Database connection error:", err);
    dbConnected = false;
  }

  const leadNews = latestNews[0];
  const secondaryNews = latestNews.slice(1);

  return (
    <div className="space-y-0">
      {!dbConnected && (
        <div className="bg-sky-50 dark:bg-sky-950/60 border-b border-sky-200 dark:border-sky-800 px-4 py-2.5 text-center text-xs text-sky-900 dark:text-sky-200">
          <strong>Mode Pratinjau Server:</strong> Database PostgreSQL belum terhubung atau belum dimigrasi. Hubungkan <code className="font-mono font-bold">DATABASE_URL</code> PostgreSQL &amp; <code className="font-mono font-bold">AUTH_SECRET</code> di Vercel Environment Variables lalu lakukan Redeploy.
        </div>
      )}
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071B4D] via-[#1D4ED8] to-[#0EA5E9] text-white">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#FFFFFF_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#38BDF8]/30 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6 animate-fade-up">
              <h1 className="font-heading text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
                {settings?.slogan ?? "PEMUDA BERGERAK. MASYARAKAT BERDAYA."}
              </h1>

              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
                {settings?.description.split("\n")[0] ??
                  "Karang Taruna Kecamatan Cikancung merupakan wadah pengembangan generasi muda yang berorientasi pada penguatan kapasitas kepemudaan, pemberdayaan sosial, pengembangan potensi lokal, serta peningkatan partisipasi pemuda dalam pembangunan masyarakat."}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/tentang-kami"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#38BDF8] px-6 py-3.5 text-sm font-bold text-[#071B4D] hover:bg-[#7DD3FC] transition-all shadow-lg"
                >
                  <Compass className="h-4 w-4" />
                  <span>Jelajahi Organisasi</span>
                </Link>
                <Link
                  href="/program"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/20 transition-all backdrop-blur-xs"
                >
                  <Layers className="h-4 w-4" />
                  <span>Lihat Program</span>
                </Link>
                <Link
                  href="/anggota/daftar"
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-[#38BDF8] hover:text-sky-200 transition-colors"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Daftar E-Membership</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="pt-4 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300">
                <span className="font-semibold text-[#38BDF8]">
                  Motto: {settings?.motto ?? "Muda Berkarya, Masyarakat Berdaya."}
                </span>
                <span>•</span>
                <span>{settings?.tagline ?? "Kolaborasi • Kepedulian • Pengabdian • Pemberdayaan"}</span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-3xl border border-white/20 bg-white/10 p-3 backdrop-blur-md shadow-2xl">
                <img
                  src={settings?.heroImageUrl || "/images/hero-banner.svg"}
                  alt="Portal Digital Karang Taruna Kecamatan Cikancung"
                  className="w-full h-auto rounded-2xl object-cover"
                />
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-[#071B4D]/80 px-3 py-2.5 border border-white/10">
                    <div className="text-xs text-slate-300">Pilar 1</div>
                    <div className="text-xs font-bold text-[#38BDF8]">Public Portal</div>
                  </div>
                  <div className="rounded-xl bg-[#071B4D]/80 px-3 py-2.5 border border-white/10">
                    <div className="text-xs text-slate-300">Pilar 2</div>
                    <div className="text-xs font-bold text-[#38BDF8]">Org System</div>
                  </div>
                  <div className="rounded-xl bg-[#071B4D]/80 px-3 py-2.5 border border-white/10">
                    <div className="text-xs text-slate-300">Pilar 3</div>
                    <div className="text-xs font-bold text-[#38BDF8]">Youth Network</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STATISTIK ORGANISASI */}
      <section className="relative -mt-8 z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Karang Taruna Desa",
              value: villagesCount,
              suffix: "Desa",
              icon: Building2,
              href: "/desa",
            },
            {
              label: "Program Strategis",
              value: programsCount,
              suffix: "Program",
              icon: Layers,
              href: "/program",
            },
            {
              label: "Anggota Terdata",
              value: membersCount,
              suffix: "Pemuda",
              icon: Users,
              href: "/anggota/daftar",
            },
            {
              label: "Laporan & Kegiatan",
              value: reportsCount + latestNews.length,
              suffix: "Arsip Aktif",
              icon: FileText,
              href: "/transparansi",
            },
          ].map((stat) => (
            <Link key={stat.label} href={stat.href}>
              <Card className="hover:border-[#1D4ED8] transition-all hover:-translate-y-0.5 shadow-md">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-[#071B4D] dark:bg-[#1D4ED8] text-[#38BDF8] dark:text-white flex items-center justify-center shrink-0">
                    <stat.icon className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-heading text-2xl sm:text-3xl font-extrabold text-[#071B4D] dark:text-white">
                      {stat.value}
                    </div>
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                      {stat.label}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. SAMBUTAN KETUA KARANG TARUNA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <Card className="overflow-hidden border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-4 bg-gradient-to-br from-[#071B4D] to-[#1D4ED8] p-8 text-white flex flex-col items-center justify-center text-center">
              <div className="h-32 w-32 rounded-full border-4 border-[#38BDF8] overflow-hidden bg-white/10 p-2 mb-4">
                <img
                  src={settings?.chairpersonPhoto || "/images/logo-karang-taruna.png"}
                  alt="Ketua Karang Taruna Kecamatan Cikancung"
                  className="h-full w-full object-cover rounded-full"
                />
              </div>
              <Badge variant="gold" className="mb-2">
                Sambutan Resmi
              </Badge>
              <h2 className="font-heading text-lg font-bold text-white">
                {settings?.chairpersonName}
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                {settings?.chairpersonTitle}
              </p>
            </div>
            <div className="lg:col-span-8 p-8 sm:p-10 flex flex-col justify-center">
              <Quote className="h-8 w-8 text-[#38BDF8] mb-4" />
              <div className="space-y-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {settings?.chairpersonGreeting}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/tentang-kami"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1D4ED8] hover:underline"
                >
                  <span>Baca Visi, Misi & Profil Lengkap</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="text-slate-300 dark:text-slate-700">|</span>
                <Link
                  href="/kepengurusan"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#071B4D] dark:text-[#38BDF8] hover:underline"
                >
                  <span>Struktur Kepengurusan</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* 4. BERITA TERBARU (EDITORIAL NEWSROOM) */}
      <section className="bg-white dark:bg-[#091430] border-y border-slate-200/80 dark:border-slate-800 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <Badge variant="blue" className="mb-2">
                <Newspaper className="h-3.5 w-3.5" />
                <span>Editorial Newsroom</span>
              </Badge>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#071B4D] dark:text-white">
                Berita & Publikasi Terkini
              </h2>
            </div>
            <Link
              href="/berita"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1D4ED8] hover:underline"
            >
              <span>Lihat Semua Berita</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {leadNews ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Lead Story */}
              <Link
                href={`/berita/${leadNews.slug}`}
                className="lg:col-span-7 group block"
              >
                <Card className="h-full overflow-hidden hover:border-[#1D4ED8] transition-all">
                  <div className="aspect-[16/9] overflow-hidden bg-slate-100 dark:bg-slate-900">
                    <img
                      src={leadNews.coverImage || "/images/news-portal.svg"}
                      alt={leadNews.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <CardContent className="p-6 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="navy">{leadNews.category}</Badge>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {formatDateID(leadNews.publishedAt)}
                      </span>
                    </div>
                    <h3 className="font-heading text-xl sm:text-2xl font-extrabold text-[#071B4D] dark:text-white group-hover:text-[#1D4ED8] transition-colors">
                      {leadNews.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                      {leadNews.excerpt}
                    </p>
                  </CardContent>
                </Card>
              </Link>

              {/* Secondary News Stack */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                {secondaryNews.map((item) => (
                  <Link
                    key={item.id}
                    href={`/berita/${item.slug}`}
                    className="group block"
                  >
                    <Card className="hover:border-[#1D4ED8] transition-all">
                      <CardContent className="p-4 flex gap-4 items-center">
                        <img
                          src={item.coverImage || "/images/news-portal.svg"}
                          alt={item.title}
                          className="h-20 w-24 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge variant="blue">{item.category}</Badge>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              {formatDateID(item.publishedAt)}
                            </span>
                          </div>
                          <h4 className="font-heading text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#1D4ED8] line-clamp-2">
                            {item.title}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                            {item.excerpt}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Belum ada publikasi berita.</p>
          )}
        </div>
      </section>

      {/* 5. ENAM PROGRAM STRATEGIS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <Badge variant="gold" className="mb-2">
              6 Program Unggulan
            </Badge>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#071B4D] dark:text-white">
              Program Strategis Organisasi
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Aksi nyata kepemudaan Kecamatan Cikancung dalam enam pilar utama.
            </p>
          </div>
          <Link
            href="/program"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1D4ED8] hover:underline"
          >
            <span>Seluruh Program</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {programs.map((program) => (
            <Link
              key={program.id}
              href={`/program/${program.slug}`}
              className="group block"
            >
              <Card className="h-full overflow-hidden hover:border-[#1D4ED8] hover:-translate-y-1 transition-all duration-200">
                <div className="aspect-[16/10] overflow-hidden relative bg-slate-900">
                  <img
                    src={program.coverImage || "/images/program-peduli.svg"}
                    alt={program.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 right-3">
                    <Badge
                      variant={
                        program.status === "ACTIVE"
                          ? "green"
                          : program.status === "COMPLETED"
                            ? "blue"
                            : "gold"
                      }
                    >
                      {program.status === "ACTIVE"
                        ? "Berjalan"
                        : program.status === "COMPLETED"
                          ? "Selesai"
                          : "Terjadwal"}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-6 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                    {program.category}
                  </div>
                  <h3 className="font-heading text-xl font-extrabold text-[#071B4D] dark:text-white group-hover:text-[#1D4ED8] transition-colors">
                    {program.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                    {program.tagline} — {program.description}
                  </p>
                  <div className="pt-2">
                    <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                      <span className="text-slate-500 dark:text-slate-400">
                        Capaian Pelaksanaan
                      </span>
                      <span className="text-[#071B4D] dark:text-[#38BDF8]">
                        {program.progress}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#071B4D] to-[#1D4ED8]"
                        style={{ width: `${program.progress}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. AGENDA MENDATANG & PROFIL KARANG TARUNA DESA */}
      <section className="bg-white dark:bg-[#091430] border-y border-slate-200/80 dark:border-slate-800 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Agenda */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-end justify-between">
              <div>
                <Badge variant="blue" className="mb-2">
                  <CalendarDays className="h-3.5 w-3.5" />
                  <span>E-Agenda</span>
                </Badge>
                <h2 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
                  Agenda Mendatang
                </h2>
              </div>
              <Link
                href="/agenda"
                className="text-xs font-bold text-[#1D4ED8] hover:underline"
              >
                Semua Agenda →
              </Link>
            </div>
            <div className="space-y-3">
              {upcomingAgendas.map((agenda) => (
                <Link
                  key={agenda.id}
                  href={`/agenda/${agenda.slug}`}
                  className="block group"
                >
                  <Card className="hover:border-[#1D4ED8] transition-all">
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="gold">{agenda.scope}</Badge>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {formatDateID(agenda.startDate)}
                        </span>
                      </div>
                      <h3 className="font-heading text-base font-bold text-slate-900 dark:text-white group-hover:text-[#1D4ED8]">
                        {agenda.title}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" />
                        <span>{agenda.location}</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>

          {/* Jaringan Karang Taruna Desa */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-end justify-between">
              <div>
                <Badge variant="navy" className="mb-2">
                  Youth Network
                </Badge>
                <h2 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
                  Jaringan Karang Taruna Desa
                </h2>
              </div>
              <Link
                href="/desa"
                className="text-xs font-bold text-[#1D4ED8] hover:underline"
              >
                Direktori Lengkap →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {villages.map((v) => (
                <Link key={v.id} href={`/desa/${v.slug}`} className="group block">
                  <Card className="h-full hover:border-[#1D4ED8] transition-all">
                    <CardContent className="p-4 flex items-start gap-3">
                      <img
                        src={v.logoUrl || "/images/logo-karang-taruna.png"}
                        alt={v.name}
                        className="h-10 w-10 rounded-xl shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="font-heading text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#1D4ED8] truncate">
                          {v.name}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {v.code} • {v.period}
                        </p>
                        <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Aktif Terintegrasi</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. DOKUMENTASI KEGIATAN & MITRA ORGANISASI */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        {/* Galeri */}
        <div>
          <div className="flex items-end justify-between mb-8">
            <div>
              <Badge variant="blue" className="mb-2">
                Galeri Multimedia
              </Badge>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#071B4D] dark:text-white">
                Dokumentasi Kegiatan
              </h2>
            </div>
            <Link
              href="/galeri"
              className="text-sm font-bold text-[#1D4ED8] hover:underline"
            >
              Lihat Galeri →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {galleryItems.map((item) => (
              <Link key={item.id} href="/galeri" className="group block">
                <Card className="overflow-hidden hover:border-[#1D4ED8] transition-all">
                  <div className="aspect-[4/3] overflow-hidden bg-slate-900">
                    <img
                      src={item.mediaUrl}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <CardContent className="p-4">
                    <Badge variant="slate" className="mb-2">
                      {item.category}
                    </Badge>
                    <h3 className="font-heading text-sm font-bold text-slate-900 dark:text-white line-clamp-2">
                      {item.title}
                    </h3>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Mitra Organisasi */}
        <div>
          <div className="flex items-end justify-between mb-8">
            <div>
              <Badge variant="gold" className="mb-2">
                <Handshake className="h-3.5 w-3.5" />
                <span>Sinergi Lintas Sektor</span>
              </Badge>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#071B4D] dark:text-white">
                Mitra Strategis Organisasi
              </h2>
            </div>
            <Link
              href="/kemitraan"
              className="text-sm font-bold text-[#1D4ED8] hover:underline"
            >
              Ajukan Kemitraan →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {partners.map((partner) => (
              <Card key={partner.id} className="hover:border-[#1D4ED8] transition-all">
                <CardContent className="p-6 space-y-2">
                  <Badge variant="navy">{partner.sector}</Badge>
                  <h3 className="font-heading text-base font-bold text-slate-900 dark:text-white pt-1">
                    {partner.organizationName}
                  </h3>
                  <p className="text-xs font-semibold text-[#1D4ED8]">
                    {partner.cooperationType}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {partner.proposalSummary}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CALL TO ACTION KOLABORASI */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-8">
        <div className="rounded-3xl bg-gradient-to-r from-[#071B4D] via-[#1D4ED8] to-[#0EA5E9] p-8 sm:p-12 text-white shadow-xl flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <Badge variant="gold">Mari Berkolaborasi</Badge>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold">
              Bangun Ekosistem Kepemudaan Kecamatan Cikancung Bersama Kami
            </h2>
            <p className="text-sm sm:text-base text-slate-200">
              Terbuka bagi pemuda untuk bergabung melalui E-Membership, masyarakat untuk menyampaikan aspirasi, maupun instansi & dunia usaha untuk menjalin kemitraan strategis.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/kemitraan"
              className="inline-flex items-center gap-2 rounded-xl bg-[#38BDF8] px-5 py-3 text-sm font-bold text-[#071B4D] hover:bg-[#7DD3FC] transition-colors"
            >
              <Handshake className="h-4 w-4" />
              <span>Ajukan Kemitraan</span>
            </Link>
            <Link
              href="/aspirasi"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
            >
              <span>Kirim Aspirasi</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

