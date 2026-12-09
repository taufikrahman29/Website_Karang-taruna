import React from "react";
import Link from "next/link";
import { CheckCircle2, Compass, Globe, ShieldCheck, Target, Users } from "lucide-react";
import { getWebsiteSettings } from "@/lib/queries";
import { safeJsonParse } from "@/lib/utils";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tentang Kami",
  description: "Profil, Visi, Misi, dan Identitas Resmi Karang Taruna Kecamatan Cikancung.",
};

export default async function TentangKamiPage() {
  const settings = await getWebsiteSettings();
  const missions = safeJsonParse<string[]>(settings?.missionJson, [
    "Memperkuat kelembagaan dan tata kelola organisasi.",
    "Meningkatkan kualitas sumber daya manusia kepemudaan.",
    "Mendorong pemberdayaan ekonomi dan kewirausahaan pemuda.",
    "Mengembangkan kepedulian sosial dan semangat kemanusiaan.",
    "Membangun kolaborasi dengan pemerintah, dunia usaha, dan masyarakat.",
    "Memanfaatkan teknologi digital untuk kemajuan organisasi.",
  ]);

  return (
    <div>
      <PageHeader
        badge="Identitas Organisasi"
        title="Tentang Karang Taruna Kecamatan Cikancung"
        description={settings?.tagline ?? "Kolaborasi • Kepedulian • Pengabdian • Pemberdayaan"}
        breadcrumbs={[{ label: "Tentang Kami" }]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        {/* Profil & Sejarah */}
        <div id="sejarah" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center scroll-mt-28">
          <div className="lg:col-span-7 space-y-4">
            <Badge variant="blue">Organisasi Sosial Kepemudaan</Badge>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#071B4D] dark:text-white">
              {settings?.slogan ?? "PEMUDA BERGERAK. MASYARAKAT BERDAYA."}
            </h2>
            <div className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line text-sm sm:text-base">
              {settings?.description}
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1836] px-4 py-3">
                <div className="text-xs text-slate-500">Motto Organisasi</div>
                <div className="font-heading text-sm font-bold text-[#071B4D] dark:text-[#38BDF8]">
                  {settings?.motto ?? "Muda Berkarya, Masyarakat Berdaya."}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1836] px-4 py-3">
                <div className="text-xs text-slate-500">Wilayah Kerja</div>
                <div className="font-heading text-sm font-bold text-[#071B4D] dark:text-white">
                  Kecamatan Cikancung (9 Desa)
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-5">
            <Card className="overflow-hidden border-[#071B4D]/15">
              <img
                src="/images/hero-banner.svg"
                alt="Identitas Karang Taruna Kecamatan Cikancung"
                className="w-full h-auto object-cover"
              />
            </Card>
          </div>
        </div>

        {/* Visi & Misi */}
        <div id="visi-misi" className="grid grid-cols-1 lg:grid-cols-12 gap-6 scroll-mt-28">
          <Card className="lg:col-span-5 bg-gradient-to-br from-[#071B4D] to-[#1D4ED8] text-white border-none">
            <CardContent className="p-8 space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-[#38BDF8] text-[#071B4D] flex items-center justify-center">
                <Target className="h-6 w-6" />
              </div>
              <Badge variant="gold">VISI ORGANISASI</Badge>
              <p className="font-heading text-lg sm:text-xl font-bold leading-relaxed text-white">
                {settings?.vision}
              </p>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardContent className="p-8 space-y-5">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] flex items-center justify-center">
                  <Compass className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-xl font-extrabold text-[#071B4D] dark:text-white">
                  MISI ORGANISASI
                </h3>
              </div>
              <ol className="space-y-3">
                {missions.map((m, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#071B4D] dark:bg-[#1D4ED8] text-xs font-bold text-white mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="text-sm sm:text-base text-slate-700 dark:text-slate-300">
                      {m}
                    </span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>

        {/* 3 Pilar Ekosistem Digital */}
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <Badge variant="navy" className="mb-2">Arsitektur Ekosistem</Badge>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#071B4D] dark:text-white">
              Tiga Pilar Portal Digital
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Globe,
                title: "Public Information Portal",
                desc: "Pusat informasi resmi, publikasi berita, program strategis, transparansi organisasi, dan layanan masyarakat.",
                href: "/berita",
              },
              {
                icon: ShieldCheck,
                title: "Organization Management System",
                desc: "Sistem administrasi terintegrasi meliputi E-Organization, E-Membership, E-Agenda, E-Letter, E-Reporting, dan E-Archive.",
                href: "/login",
              },
              {
                icon: Users,
                title: "Youth Network Platform",
                desc: "Jaringan kolaborasi Karang Taruna seluruh desa se-Kecamatan Cikancung untuk menggerakkan potensi pemuda lokal.",
                href: "/desa",
              },
            ].map((pilar) => (
              <Link key={pilar.title} href={pilar.href} className="group block">
                <Card className="h-full hover:border-[#1D4ED8] transition-all">
                  <CardContent className="p-6 space-y-3">
                    <div className="h-11 w-11 rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] flex items-center justify-center">
                      <pilar.icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-heading text-lg font-bold text-[#071B4D] dark:text-white group-hover:text-[#1D4ED8]">
                      {pilar.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {pilar.desc}
                    </p>
                    <div className="pt-1 inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Terintegrasi Aktif</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

