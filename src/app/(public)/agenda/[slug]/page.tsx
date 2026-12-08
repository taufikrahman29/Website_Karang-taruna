import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Bell, CalendarDays, Info, MapPin, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { formatDateID } from "@/lib/utils";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AgendaRegisterForm } from "./AgendaRegisterForm";
import { AddToCalendarButton } from "./AddToCalendarButton";

export const dynamic = "force-dynamic";

export default async function AgendaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const agenda = await safeDb(
    () =>
      prisma.agenda.findUnique({
        where: { slug },
        include: {
          village: { select: { name: true } },
          _count: { select: { registrations: true } },
        },
      }),
    null
  );

  if (!agenda) notFound();

  const isClosed =
    agenda.status === "COMPLETED" ||
    agenda.status === "CANCELLED" ||
    (agenda.maxParticipants !== null &&
      agenda._count.registrations >= agenda.maxParticipants);

  return (
    <div>
      <PageHeader
        badge={`${agenda.scope} • ${agenda.category}`}
        title={agenda.title}
        description={agenda.description}
        breadcrumbs={[
          { label: "Agenda Nasional & Daerah", href: "/agenda" },
          { label: agenda.title },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            <Card className="overflow-hidden">
              {agenda.coverImage && (
                <img
                  src={agenda.coverImage}
                  alt={agenda.title}
                  className="w-full max-h-[340px] object-cover"
                />
              )}
              <CardContent className="p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="gold">{agenda.scope}</Badge>
                  <Badge variant="blue">{agenda.status}</Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-start gap-2.5">
                    <CalendarDays className="h-5 w-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">Waktu Pelaksanaan</div>
                      <div className="font-semibold">
                        {formatDateID(agenda.startDate, true)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="h-5 w-5 text-[#38BDF8] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">Lokasi</div>
                      <div className="font-semibold">{agenda.location}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Users className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">Peserta Terdaftar</div>
                      <div className="font-semibold">
                        {agenda._count.registrations} orang
                        {agenda.maxParticipants
                          ? ` (Maks. ${agenda.maxParticipants})`
                          : ""}
                      </div>
                    </div>
                  </div>
                </div>

                {agenda.invitationNote && (
                  <div className="rounded-xl bg-[#1D4ED8]/5 border border-[#1D4ED8]/20 p-4 flex items-start gap-3">
                    <Info className="h-5 w-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                      <span className="font-bold block mb-0.5">Undangan & Sasaran</span>
                      {agenda.invitationNote}
                    </div>
                  </div>
                )}

                {agenda.reminderNote && (
                  <div className="rounded-xl bg-[#38BDF8]/10 border border-[#38BDF8]/30 p-4 flex items-start gap-3">
                    <Bell className="h-5 w-5 text-[#0369A1] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                    <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                      <span className="font-bold block mb-0.5">Pengingat Kegiatan</span>
                      {agenda.reminderNote}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <Link
                    href="/agenda"
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#1D4ED8] hover:underline"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Kembali ke Daftar Agenda</span>
                  </Link>
                  <AddToCalendarButton
                    title={agenda.title}
                    description={agenda.description}
                    location={agenda.location}
                    startDate={agenda.startDate.toISOString()}
                    endDate={agenda.endDate ? agenda.endDate.toISOString() : null}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-5">
            <Card>
              <CardContent className="p-6 sm:p-8 space-y-4">
                <h2 className="font-heading text-xl font-extrabold text-[#071B4D] dark:text-white">
                  Pendaftaran Peserta (E-Agenda)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Isi formulir di bawah ini untuk mengonfirmasi kehadiran Anda pada kegiatan ini.
                </p>
                <AgendaRegisterForm agendaId={agenda.id} disabled={isClosed} />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

