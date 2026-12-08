import React from "react";
import Link from "next/link";
import { ArrowRight, Layers, MapPin, User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Program Strategis",
  description: "Enam program strategis unggulan Karang Taruna Kecamatan Cikancung.",
};

export default async function ProgramListPage() {
  const programs = await safeDb(
    () =>
      prisma.program.findMany({
        orderBy: { orderIndex: "asc" },
        include: { _count: { select: { news: true, galleryItems: true, reports: true } } },
      }),
    []
  );

  return (
    <div>
      <PageHeader
        badge="6 Program Unggulan"
        title="Program Strategis Organisasi"
        description="Enam program utama penggerak sosial, ekonomi kreatif, lingkungan, kaderisasi, literasi digital, serta olahraga & seni pemuda Kecamatan Cikancung."
        breadcrumbs={[{ label: "Program Strategis" }]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {programs.map((program) => (
            <Link key={program.id} href={`/program/${program.slug}`} className="group block">
              <Card className="h-full overflow-hidden hover:border-[#1D4ED8] hover:-translate-y-1 transition-all">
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
                        : "Direncanakan"}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] uppercase tracking-wider">
                    <Layers className="h-3.5 w-3.5" />
                    <span>{program.category}</span>
                  </div>
                  <h2 className="font-heading text-xl font-extrabold text-[#071B4D] dark:text-white group-hover:text-[#1D4ED8]">
                    {program.title}
                  </h2>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {program.tagline}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                    {program.description}
                  </p>
                  <div className="space-y-1 text-xs text-slate-500 pt-1">
                    {program.location && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" />
                        <span>{program.location}</span>
                      </div>
                    )}
                    {program.picName && (
                      <div className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-[#38BDF8]" />
                        <span>{program.picName}</span>
                      </div>
                    )}
                  </div>
                  <div className="pt-2">
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>Progres</span>
                      <span>{program.progress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#071B4D] to-[#1D4ED8]"
                        style={{ width: `${program.progress}%` }}
                      />
                    </div>
                  </div>
                  <div className="pt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8]">
                    <span>Detail Program & Kegiatan</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

