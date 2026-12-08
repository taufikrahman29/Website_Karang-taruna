import React from "react";
import Link from "next/link";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { formatDateID } from "@/lib/utils";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import type { AgendaScope } from "@prisma/client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Agenda Nasional & Daerah",
  description: "Kalender kegiatan dan pendaftaran peserta Karang Taruna Kecamatan Cikancung.",
};

const SCOPES: AgendaScope[] = ["NASIONAL", "DAERAH", "KECAMATAN", "DESA"];

export default async function AgendaPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string }>;
}) {
  const sp = await searchParams;
  const scope = SCOPES.includes(sp.scope as AgendaScope)
    ? (sp.scope as AgendaScope)
    : undefined;

  const agendas = await safeDb(
    () =>
      prisma.agenda.findMany({
        where: scope ? { scope } : {},
        orderBy: { startDate: "asc" },
        include: {
          village: { select: { name: true } },
          _count: { select: { registrations: true } },
        },
      }),
    []
  );

  return (
    <div>
      <PageHeader
        badge="E-Agenda"
        title="Agenda Nasional, Daerah & Kecamatan"
        description="Kalender kegiatan resmi, undangan terbuka, dan pendaftaran peserta kegiatan Karang Taruna Kecamatan Cikancung."
        breadcrumbs={[{ label: "Agenda Nasional & Daerah" }]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-wrap gap-2">
          <Link
            href="/agenda"
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              !scope
                ? "bg-[#071B4D] text-white"
                : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700"
            }`}
          >
            Semua Lingkup
          </Link>
          {SCOPES.map((s) => (
            <Link
              key={s}
              href={`/agenda?scope=${s}`}
              className={`px-4 py-2 rounded-xl text-xs font-bold ${
                scope === s
                  ? "bg-[#071B4D] text-white"
                  : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700"
              }`}
            >
              {s}
            </Link>
          ))}
        </div>

        {agendas.length === 0 ? (
          <EmptyState
            title="Belum Ada Agenda"
            description="Belum ada jadwal kegiatan untuk lingkup yang dipilih."
            icon={<CalendarDays className="h-6 w-6" />}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {agendas.map((agenda) => (
              <Link key={agenda.id} href={`/agenda/${agenda.slug}`} className="group block">
                <Card className="h-full hover:border-[#1D4ED8] transition-all">
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="gold">{agenda.scope}</Badge>
                        <Badge
                          variant={
                            agenda.status === "UPCOMING"
                              ? "blue"
                              : agenda.status === "ONGOING"
                              ? "green"
                              : "slate"
                          }
                        >
                          {agenda.status}
                        </Badge>
                      </div>
                      <span className="text-xs font-semibold text-slate-500">
                        {agenda.category}
                      </span>
                    </div>

                    <h2 className="font-heading text-xl font-extrabold text-[#071B4D] dark:text-white group-hover:text-[#1D4ED8]">
                      {agenda.title}
                    </h2>

                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                      {agenda.description}
                    </p>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-[#1D4ED8]" />
                        <span>{formatDateID(agenda.startDate, true)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-[#38BDF8]" />
                        <span>{agenda.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-emerald-500" />
                        <span>
                          {agenda._count.registrations} peserta terdaftar
                          {agenda.maxParticipants
                            ? ` / kuota ${agenda.maxParticipants}`
                            : ""}
                        </span>
                      </div>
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

