import React from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, Cpu, GraduationCap, UserPlus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { formatDateID } from "@/lib/utils";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pemberdayaan Pemuda",
  description: "Program pengembangan UMKM, kaderisasi kepemimpinan, dan literasi digital pemuda Cikancung.",
};

export default async function PemberdayaanPage() {
  const [programs, news] = await safeDb(
    () =>
      Promise.all([
        prisma.program.findMany({
          where: {
            slug: { in: ["pemuda-berdaya", "pemimpin-muda", "digital-youth-movement"] },
          },
          orderBy: { orderIndex: "asc" },
        }),
        prisma.news.findMany({
          where: { status: "PUBLISHED", category: "PEMBERDAYAAN" },
          orderBy: { publishedAt: "desc" },
          take: 6,
        }),
      ]),
    [[], []]
  );

  const iconMap: Record<string, React.ElementType> = {
    "pemuda-berdaya": Briefcase,
    "pemimpin-muda": GraduationCap,
    "digital-youth-movement": Cpu,
  };

  return (
    <div>
      <PageHeader
        badge="Kapasitas & Kemandirian"
        title="Pemberdayaan Pemuda"
        description="Mendorong kemandirian ekonomi, penguasaan teknologi digital, dan kualitas kepemimpinan generasi muda Kecamatan Cikancung."
        breadcrumbs={[{ label: "Pemberdayaan Pemuda" }]}
        action={
          <Link
            href="/anggota/daftar"
            className="inline-flex items-center gap-2 rounded-xl bg-[#38BDF8] px-5 py-3 text-sm font-bold text-[#071B4D] hover:bg-[#7DD3FC]"
          >
            <UserPlus className="h-4 w-4" />
            <span>Gabung E-Membership</span>
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {programs.map((p) => {
            const Icon = iconMap[p.slug] ?? Briefcase;
            return (
              <Link key={p.id} href={`/program/${p.slug}`} className="group block">
                <Card className="h-full overflow-hidden hover:border-[#1D4ED8] transition-all">
                  <img
                    src={p.coverImage || "/images/program-berdaya.svg"}
                    alt={p.title}
                    className="h-44 w-full object-cover"
                  />
                  <CardContent className="p-6 space-y-3">
                    <div className="flex items-center gap-2">
                      <Icon className="h-5 w-5 text-[#1D4ED8]" />
                      <Badge variant="blue">{p.category}</Badge>
                    </div>
                    <h2 className="font-heading text-xl font-extrabold text-[#071B4D] dark:text-white group-hover:text-[#1D4ED8]">
                      {p.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                      {p.description}
                    </p>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8]">
                      <span>Pelajari Program</span>
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        <div className="space-y-5">
          <h2 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Publikasi Pemberdayaan & UMKM Pemuda
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {news.map((n) => (
              <Link key={n.id} href={`/berita/${n.slug}`} className="group block">
                <Card className="h-full hover:border-[#1D4ED8]">
                  <CardContent className="p-5 space-y-2">
                    <Badge variant="gold">PEMBERDAYAAN</Badge>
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
      </div>
    </div>
  );
}

