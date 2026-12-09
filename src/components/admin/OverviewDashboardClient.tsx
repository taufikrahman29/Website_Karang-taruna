"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Building2,
  CalendarDays,
  Database,
  FileCheck2,
  Layers,
  Mail,
  MessageSquare,
  Newspaper,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/feedback";
import { formatDateID } from "@/lib/utils";

interface OverviewData {
  stats: {
    villagesCount: number;
    membersTotal: number;
    membersPending: number;
    programsCount: number;
    newsCount: number;
    agendasUpcoming: number;
    lettersCount: number;
    reportsTotal: number;
    reportsPending: number;
    aspirationsOpen: number;
    partnershipsPending: number;
    archiveCount: number;
  };
  villageChartData: Array<{
    name: string;
    anggota: number;
    laporan: number;
    pengurus: number;
  }>;
  recentLogs: Array<{
    id: string;
    userName: string;
    userRole: string;
    action: string;
    entity: string;
    details: string | null;
    createdAt: string;
  }>;
}

export function OverviewDashboardClient({
  canBackup,
  roleLabel,
  villageName,
}: {
  canBackup: boolean;
  roleLabel: string;
  villageName: string | null;
}) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/overview", { credentials: "same-origin" })
      .then(async (r) => {
        const d = await r.json().catch(() => null);
        if (!r.ok || !d?.stats) {
          throw new Error(d?.error || "Gagal memuat ringkasan dashboard.");
        }
        return d as OverviewData;
      })
      .then((d) => setData(d))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Gagal memuat data dashboard.")
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-red-600 dark:text-red-300">
          {error || "Data dashboard belum tersedia."}
        </CardContent>
      </Card>
    );
  }

  const s = data.stats;

  const statCards = [
    { label: "Karang Taruna Desa", value: s.villagesCount, icon: Building2, href: "/admin/desa" },
    { label: "Total Anggota", value: s.membersTotal, sub: `${s.membersPending} menunggu`, icon: Users, href: "/admin/anggota" },
    { label: "Program Strategis", value: s.programsCount, icon: Layers, href: "/admin/program" },
    { label: "Berita & Publikasi", value: s.newsCount, icon: Newspaper, href: "/admin/berita" },
    { label: "Agenda Aktif", value: s.agendasUpcoming, icon: CalendarDays, href: "/admin/agenda" },
    { label: "Arsip Surat (E-Letter)", value: s.lettersCount, icon: Mail, href: "/admin/surat" },
    { label: "Laporan Kegiatan", value: s.reportsTotal, sub: `${s.reportsPending} perlu verifikasi`, icon: FileCheck2, href: "/admin/laporan" },
    { label: "Aspirasi Terbuka", value: s.aspirationsOpen, icon: MessageSquare, href: "/admin/aspirasi" },
  ];

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#071B4D] via-[#1D4ED8] to-[#0EA5E9] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="gold">{roleLabel}</Badge>
            {villageName && <Badge variant="blue">{villageName}</Badge>}
          </div>
          <h1 className="font-heading text-2xl font-extrabold">
            E-Dashboard Organisasi Karang Taruna
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 mt-1">
            Ringkasan statistik real-time, aktivitas Karang Taruna Desa, dan log audit sistem.
          </p>
        </div>

        {canBackup && (
          <a
            href="/api/admin/backup"
            className="inline-flex items-center gap-2 rounded-xl bg-[#38BDF8] px-4 py-2.5 text-xs font-bold text-[#071B4D] hover:bg-[#7DD3FC] shrink-0"
          >
            <Database className="h-4 w-4" />
            <span>Ekspor Backup DB (JSON)</span>
          </a>
        )}
      </div>

      {/* Stat Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((c) => (
          <Link key={c.label} href={c.href}>
            <Card className="hover:border-[#1D4ED8] transition-all">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="h-11 w-11 rounded-xl bg-[#071B4D] dark:bg-[#1D4ED8] text-[#38BDF8] dark:text-white flex items-center justify-center shrink-0">
                  <c.icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
                    {c.value}
                  </div>
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
                    {c.label}
                  </div>
                  {c.sub && (
                    <div className="text-[11px] text-[#1D4ED8] font-medium">{c.sub}</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Chart + Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Statistik Aktivitas Karang Taruna Desa</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.villageChartData}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="anggota" name="Anggota" fill="#1D4ED8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pengurus" name="Pengurus" fill="#071B4D" radius={[4, 4, 0, 0]} />
                <Bar dataKey="laporan" name="Laporan" fill="#38BDF8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Activity & Security Audit Logs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 max-h-80 overflow-y-auto">
            {data.recentLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="blue">{log.action}</Badge>
                  <span className="text-[10px] text-slate-400">
                    {formatDateID(log.createdAt, true)}
                  </span>
                </div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  {log.userName} ({log.userRole})
                </div>
                {log.details && (
                  <p className="text-slate-500 dark:text-slate-400 line-clamp-1">
                    {log.details}
                  </p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

