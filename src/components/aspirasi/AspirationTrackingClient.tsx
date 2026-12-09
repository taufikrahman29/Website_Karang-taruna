"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Search,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import {
  ASPIRATION_STATUS_META,
  type AspirationStatusKey,
} from "@/lib/aspirations";
import { formatDateID } from "@/lib/utils";

interface TrackingHistory {
  id: string;
  status: AspirationStatusKey;
  note: string | null;
  changedByName: string;
  createdAt: string;
}

interface TrackingItem {
  ticketNumber: string;
  category: string;
  subject: string;
  summary: string;
  senderDisplay: string;
  villageName: string | null;
  isAnonymous: boolean;
  status: AspirationStatusKey;
  responseNote: string | null;
  rejectionReason: string | null;
  attachmentUrl: string | null;
  attachmentName: string | null;
  createdAt: string;
  updatedAt: string;
  history: TrackingHistory[];
}

export function AspirationTrackingClient({
  initialTicket = "",
}: {
  initialTicket?: string;
}) {
  const { notify } = useToast();
  const [ticket, setTicket] = useState(initialTicket);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackingItem | null>(null);
  const [notFoundMsg, setNotFoundMsg] = useState<string | null>(null);

  const performLookup = async (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setNotFoundMsg(null);
    setResult(null);
    try {
      const res = await fetch(
        `/api/public/aspirations?ticket=${encodeURIComponent(clean)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setNotFoundMsg(data.error ?? "Nomor tiket tidak ditemukan.");
        return;
      }
      setResult(data.item);
    } catch {
      notify({ type: "error", title: "Gagal memuat data tracking." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialTicket) return;
    const clean = initialTicket.trim().toUpperCase();
    if (!clean) return;
    let cancelled = false;
    fetch(`/api/public/aspirations?ticket=${encodeURIComponent(clean)}`)
      .then(async (res) => ({ ok: res.ok, data: await res.json() }))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok) {
          setNotFoundMsg(data.error ?? "Nomor tiket tidak ditemukan.");
          return;
        }
        setResult(data.item);
      })
      .catch(() => {
        if (!cancelled) {
          notify({ type: "error", title: "Gagal memuat data tracking." });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [initialTicket, notify]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(ticket);
  };

  const statusMeta = result
    ? ASPIRATION_STATUS_META[result.status] ?? {
        label: result.status,
        badgeVariant: "blue" as const,
        step: 1,
      }
    : null;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6 space-y-4">
          <div>
            <h2 className="font-heading text-lg font-extrabold text-[#071B4D] dark:text-white">
              Cari & Pantau Tiket Aspirasi
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Masukkan nomor tiket yang Anda terima saat mengirim aspirasi online (contoh:{" "}
              <span className="font-mono font-bold">ASP-2026-0001</span>).
            </p>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                required
                value={ticket}
                onChange={(e) => setTicket(e.target.value)}
                placeholder="Masukkan Nomor Tiket (ASP-2026-XXXX)"
                className="pl-10 font-mono uppercase"
              />
            </div>
            <Button type="submit" variant="navy" disabled={loading}>
              <Search className="h-4 w-4" />
              <span>{loading ? "Mencari..." : "Lacak Aspirasi"}</span>
            </Button>
          </form>

          {notFoundMsg && (
            <div className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 p-4 flex items-center gap-2.5 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{notFoundMsg}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {result && statusMeta && (
        <Card className="border-[#1D4ED8]/30 overflow-hidden">
          <div className="bg-gradient-to-r from-[#071B4D] via-[#1D4ED8] to-[#0EA5E9] px-6 py-5 text-white flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-sky-200 font-semibold">
                Nomor Tiket Aspirasi
              </div>
              <div className="font-mono text-xl font-extrabold">{result.ticketNumber}</div>
            </div>
            <Badge variant={statusMeta.badgeVariant} className="bg-white text-[#071B4D] border-none px-3.5 py-1 text-xs font-extrabold">
              {statusMeta.label}
            </Badge>
          </div>

          <CardContent className="p-6 space-y-6">
            {/* Meta Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3">
                <div className="text-slate-500">Tanggal Pengiriman</div>
                <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                  {formatDateID(result.createdAt, true)}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3">
                <div className="text-slate-500">Kategori</div>
                <div className="font-bold text-[#1D4ED8] dark:text-[#38BDF8] mt-0.5">
                  {result.category}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3">
                <div className="text-slate-500">Asal Desa</div>
                <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                  {result.villageName || "-"}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3">
                <div className="text-slate-500">Identitas Pengirim</div>
                <div className="font-bold text-slate-900 dark:text-white mt-0.5 inline-flex items-center gap-1">
                  {result.isAnonymous && <Shield className="h-3.5 w-3.5 text-[#1D4ED8]" />}
                  <span>{result.senderDisplay}</span>
                </div>
              </div>
            </div>

            {/* Ringkasan */}
            <div className="space-y-2">
              <h3 className="font-heading text-lg font-extrabold text-[#071B4D] dark:text-white">
                {result.subject}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {result.summary}
              </p>
              {result.attachmentUrl && (
                <a
                  href={result.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] hover:underline pt-1"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Lampiran: {result.attachmentName || "Berkas Pendukung"}</span>
                </a>
              )}
            </div>

            {/* Rejection Reason */}
            {result.status === "DITOLAK" && result.rejectionReason && (
              <div className="rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-4 space-y-1">
                <div className="text-xs font-extrabold text-red-700 dark:text-red-300 uppercase">
                  Alasan Penolakan
                </div>
                <p className="text-sm text-red-800 dark:text-red-200">
                  {result.rejectionReason}
                </p>
              </div>
            )}

            {/* Tanggapan Pengurus */}
            {result.responseNote && (
              <div className="rounded-2xl border border-[#1D4ED8]/25 bg-[#1D4ED8]/5 p-4 space-y-1">
                <div className="text-xs font-extrabold text-[#071B4D] dark:text-[#38BDF8] uppercase">
                  Tanggapan Pengurus Karang Taruna
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200">
                  {result.responseNote}
                </p>
              </div>
            )}

            {/* Riwayat Perubahan Status */}
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <h4 className="font-heading text-sm font-extrabold text-[#071B4D] dark:text-white">
                Riwayat Perubahan Status
              </h4>
              {result.history.length === 0 ? (
                <p className="text-xs text-slate-500">Belum ada riwayat perubahan.</p>
              ) : (
                <ol className="space-y-3">
                  {result.history.map((h) => {
                    const m = ASPIRATION_STATUS_META[h.status];
                    return (
                      <li key={h.id} className="flex items-start gap-3">
                        <div className="mt-0.5 h-6 w-6 rounded-full bg-[#071B4D] text-[#38BDF8] flex items-center justify-center shrink-0">
                          {h.status === "SELESAI" ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Clock className="h-3.5 w-3.5" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0 rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <Badge variant={m?.badgeVariant ?? "blue"}>
                              {m?.label ?? h.status}
                            </Badge>
                            <span className="text-[11px] text-slate-400">
                              {formatDateID(h.createdAt, true)} • {h.changedByName}
                            </span>
                          </div>
                          {h.note && (
                            <p className="text-slate-600 dark:text-slate-300">{h.note}</p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

