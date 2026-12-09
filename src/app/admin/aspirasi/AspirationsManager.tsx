"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { jsPDF } from "jspdf";
import {
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileDown,
  MessageCircle,
  MessageSquare,
  Plus,
  Search,
  Settings,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { exportToCsv } from "@/lib/export-utils";
import { formatDateID } from "@/lib/utils";
import {
  ASPIRATION_STATUS_META,
  DEFAULT_ASPIRATION_CATEGORIES,
  normalizeWhatsappNumber,
  type AspirationStatusKey,
} from "@/lib/aspirations";

interface HistoryEntry {
  id: string;
  status: AspirationStatusKey;
  note: string | null;
  changedByName: string;
  createdAt: string;
}

interface AspirationItem {
  id: string;
  ticketNumber: string;
  senderName: string;
  senderEmail: string | null;
  senderPhone: string | null;
  villageName: string | null;
  category: string;
  subject: string;
  message: string;
  isAnonymous: boolean;
  isPublic: boolean;
  attachmentUrl: string | null;
  attachmentName: string | null;
  status: AspirationStatusKey;
  responseNote: string | null;
  rejectionReason: string | null;
  createdAt: string;
  history: HistoryEntry[];
}

interface StatsData {
  total: number;
  menungguVerifikasi: number;
  sedangDiproses: number;
  selesai: number;
  ditolak: number;
}

export function AspirationsManager({
  canDelete,
  villages,
}: {
  canDelete: boolean;
  villages: Array<{ id: string; name: string }>;
}) {
  const { notify } = useToast();
  const [tab, setTab] = useState<"list" | "settings">("list");
  const [items, setItems] = useState<AspirationItem[]>([]);
  const [stats, setStats] = useState<StatsData>({
    total: 0,
    menungguVerifikasi: 0,
    sedangDiproses: 0,
    selesai: 0,
    ditolak: 0,
  });
  const [categories, setCategories] = useState<string[]>(DEFAULT_ASPIRATION_CATEGORIES);
  const [waNumber, setWaNumber] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [loading, setLoading] = useState(true);

  // Filters
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [villageFilter, setVillageFilter] = useState("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Detail Modal
  const [selected, setSelected] = useState<AspirationItem | null>(null);
  const [editStatus, setEditStatus] = useState<AspirationStatusKey>("MENUNGGU_VERIFIKASI");
  const [editResponse, setEditResponse] = useState("");
  const [editRejection, setEditRejection] = useState("");
  const [savingDetail, setSavingDetail] = useState(false);

  const [deleteId, setDeleteId] = useState<string | null>(null);

  const buildParams = useCallback(() => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (categoryFilter !== "ALL") params.set("category", categoryFilter);
    if (villageFilter !== "ALL") params.set("village", villageFilter);
    if (fromDate) params.set("from", fromDate);
    if (toDate) params.set("to", toDate);
    return params.toString();
  }, [q, statusFilter, categoryFilter, villageFilter, fromDate, toDate]);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/aspirations?${buildParams()}`);
    const data = await res.json();
    setItems(data.items ?? []);
    if (data.stats) setStats(data.stats);
    if (data.config) {
      setWaNumber(data.config.aspirationWhatsapp ?? "");
      if (Array.isArray(data.config.categories)) {
        setCategories(data.config.categories);
      }
    }
    setLoading(false);
  }, [buildParams]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/admin/aspirations?${buildParams()}`)
      .then(async (r) => {
        if (!r.ok || cancelled) return;
        const data = (await r.json()) as {
          items?: AspirationItem[];
          stats?: typeof stats;
          config?: { aspirationWhatsapp?: string | null; categories?: string[] };
        };
        if (cancelled) return;
        setItems(data.items ?? []);
        if (data.stats) setStats(data.stats);
        if (data.config) {
          setWaNumber(data.config.aspirationWhatsapp ?? "");
          if (Array.isArray(data.config.categories)) {
            setCategories(data.config.categories);
          }
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [buildParams]);

  const openDetail = (item: AspirationItem) => {
    setSelected(item);
    setEditStatus(item.status);
    setEditResponse(item.responseNote ?? "");
    setEditRejection(item.rejectionReason ?? "");
  };

  const handleSaveDetail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSavingDetail(true);
    try {
      const res = await fetch(`/api/admin/aspirations/${selected.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          responseNote: editResponse || null,
          rejectionReason: editStatus === "DITOLAK" ? editRejection : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify({ type: "error", title: "Gagal Menyimpan", description: data.error });
        return;
      }
      notify({
        type: "success",
        title: "Status & Tanggapan Diperbarui",
        description: data.waSentViaApi
          ? "Notifikasi WhatsApp terkirim melalui API."
          : "Status dapat dipantau di halaman tracking.",
      });
      setSelected(data.item);
      await load();
    } finally {
      setSavingDetail(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/aspirations/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        aspirationWhatsapp: waNumber,
        categories,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify({ type: "error", title: "Gagal Menyimpan", description: data.error });
      return;
    }
    notify({ type: "success", title: "Pengaturan Aspirasi Disimpan" });
    await load();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/admin/aspirations/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      notify({ type: "success", title: "Aspirasi Dihapus" });
      setDeleteId(null);
      if (selected?.id === deleteId) setSelected(null);
      await load();
    }
  };

  const handleExportPdf = () => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    doc.setFillColor(7, 27, 77);
    doc.rect(0, 0, 210, 28, "F");
    doc.setTextColor(56, 189, 248);
    doc.setFontSize(10);
    doc.text("KARANG TARUNA KECAMATAN CIKANCUNG", 16, 11);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.text("REKAPITULASI ASPIRASI DIGITAL", 16, 20);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(9);
    let y = 38;

    items.forEach((a, idx) => {
      if (y > 268) {
        doc.addPage();
        y = 20;
      }
      doc.setFont("helvetica", "bold");
      doc.text(
        `${idx + 1}. [${a.ticketNumber}] ${a.subject.slice(0, 65)}`,
        16,
        y
      );
      y += 5;
      doc.setFont("helvetica", "normal");
      doc.text(
        `Status: ${ASPIRATION_STATUS_META[a.status]?.label ?? a.status} | Kategori: ${a.category} | Desa: ${a.villageName || "-"} | Tanggal: ${formatDateID(a.createdAt)}`,
        16,
        y
      );
      y += 5;
      const wrapped = doc.splitTextToSize(a.message.slice(0, 220), 178);
      doc.text(wrapped, 16, y);
      y += wrapped.length * 4.5 + 4;
    });

    doc.save(`rekap-aspirasi-cikancung-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const buildSenderWaNotifyUrl = (item: AspirationItem) => {
    if (!item.senderPhone) return null;
    const phone = normalizeWhatsappNumber(item.senderPhone);
    if (!phone) return null;
    const label = ASPIRATION_STATUS_META[editStatus]?.label ?? editStatus;
    const msg = `Halo ${item.isAnonymous ? "Pengirim Aspirasi" : item.senderName},\n\nStatus aspirasi Anda (${item.ticketNumber}) telah diperbarui menjadi: *${label}*.\n${editResponse ? `\nTanggapan Pengurus: ${editResponse}` : ""}${editStatus === "DITOLAK" && editRejection ? `\nAlasan: ${editRejection}` : ""}\n\nTerima kasih.\nKarang Taruna Kecamatan Cikancung`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Manajemen Aspirasi Digital
          </h1>
          <p className="text-xs text-slate-500">
            Kelola aspirasi online, verifikasi, tanggapan, riwayat status, ekspor laporan, dan nomor WhatsApp resmi.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("list")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === "list"
                ? "bg-[#071B4D] text-white"
                : "bg-white dark:bg-[#0B1838] border border-slate-200 dark:border-slate-700"
            }`}
          >
            Daftar Aspirasi
          </button>
          <button
            type="button"
            onClick={() => setTab("settings")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === "settings"
                ? "bg-[#071B4D] text-white"
                : "bg-white dark:bg-[#0B1838] border border-slate-200 dark:border-slate-700"
            }`}
          >
            <Settings className="h-3.5 w-3.5" />
            <span>Pengaturan WA & Kategori</span>
          </button>
        </div>
      </div>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Aspirasi", value: stats.total, icon: MessageSquare, color: "bg-[#071B4D] text-white" },
          { label: "Menunggu Verifikasi", value: stats.menungguVerifikasi, icon: Clock, color: "bg-sky-500 text-white" },
          { label: "Sedang Diproses", value: stats.sedangDiproses, icon: Eye, color: "bg-[#1D4ED8] text-white" },
          { label: "Selesai", value: stats.selesai, icon: CheckCircle2, color: "bg-emerald-600 text-white" },
        ].map((st) => (
          <Card key={st.label}>
            <CardContent className="p-4 sm:p-5 flex items-center gap-3.5">
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${st.color}`}>
                <st.icon className="h-5 w-5" />
              </div>
              <div>
                <div className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
                  {st.value}
                </div>
                <div className="text-xs text-slate-500 font-semibold">{st.label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {tab === "settings" ? (
        <Card>
          <CardContent className="p-6 space-y-6">
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold block">
                  Nomor WhatsApp Resmi Pengelola Aspirasi
                </label>
                <p className="text-xs text-slate-500">
                  Digunakan oleh tombol &quot;Sampaikan via WhatsApp&quot; pada halaman Aspirasi Digital publik (contoh: 6281234567890).
                </p>
                <Input
                  value={waNumber}
                  onChange={(e) => setWaNumber(e.target.value)}
                  placeholder="6281234567890"
                  className="max-w-md"
                />
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <label className="text-xs font-bold block">
                  Daftar Kategori Aspirasi ({categories.length} kategori)
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold"
                    >
                      <span>{cat}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setCategories(categories.filter((_, i) => i !== idx))
                        }
                        className="text-slate-400 hover:text-red-500 cursor-pointer"
                        aria-label={`Hapus ${cat}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2 max-w-md">
                  <Input
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="Tambah kategori baru..."
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const clean = newCategory.trim();
                      if (clean && !categories.includes(clean)) {
                        setCategories([...categories, clean]);
                        setNewCategory("");
                      }
                    }}
                  >
                    <Plus className="h-4 w-4" />
                    <span>Tambah</span>
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <Button type="submit" variant="navy">
                  Simpan Pengaturan Aspirasi
                </Button>
                <Link
                  href="/admin/pengaturan"
                  className="text-xs font-bold text-[#1D4ED8] hover:underline"
                >
                  Kelola Identitas & Profil Organisasi →
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Filters + Exports */}
          <Card>
            <CardContent className="p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
                <div className="relative lg:col-span-2">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Cari tiket, judul, isi..."
                    className="pl-9"
                  />
                </div>
                <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="ALL">Semua Status</option>
                  <option value="MENUNGGU_VERIFIKASI">Menunggu Verifikasi</option>
                  <option value="SEDANG_DITINJAU">Sedang Ditinjau</option>
                  <option value="DALAM_TINDAK_LANJUT">Dalam Tindak Lanjut</option>
                  <option value="SELESAI">Selesai</option>
                  <option value="DITOLAK">Ditolak</option>
                </Select>
                <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                  <option value="ALL">Semua Kategori</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>
                <Select value={villageFilter} onChange={(e) => setVillageFilter(e.target.value)}>
                  <option value="ALL">Semua Desa</option>
                  {villages.map((v) => (
                    <option key={v.id} value={v.name}>{v.name}</option>
                  ))}
                </Select>
                <div className="flex gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() =>
                      exportToCsv(
                        "aspirasi-cikancung.csv",
                        ["Tiket", "Tanggal", "Pengirim", "Desa", "Kategori", "Judul", "Status", "Tanggapan"],
                        items.map((a) => [
                          a.ticketNumber,
                          formatDateID(a.createdAt),
                          a.isAnonymous ? "Anonim" : a.senderName,
                          a.villageName ?? "-",
                          a.category,
                          a.subject,
                          ASPIRATION_STATUS_META[a.status]?.label ?? a.status,
                          a.responseNote ?? "-",
                        ])
                      )
                    }
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Excel/CSV</span>
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1" onClick={handleExportPdf}>
                    <FileDown className="h-3.5 w-3.5" />
                    <span>PDF</span>
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500 font-semibold">Rentang Tanggal:</span>
                <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="w-40 h-8 text-xs" />
                <span>s/d</span>
                <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="w-40 h-8 text-xs" />
                {(fromDate || toDate || statusFilter !== "ALL" || categoryFilter !== "ALL" || villageFilter !== "ALL" || q) && (
                  <button
                    type="button"
                    onClick={() => {
                      setQ("");
                      setStatusFilter("ALL");
                      setCategoryFilter("ALL");
                      setVillageFilter("ALL");
                      setFromDate("");
                      setToDate("");
                    }}
                    className="text-xs font-bold text-[#1D4ED8] hover:underline ml-2 cursor-pointer"
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            </CardContent>
          </Card>

          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : items.length === 0 ? (
            <EmptyState
              title="Tidak Ada Data Aspirasi"
              description="Belum ada aspirasi yang sesuai dengan filter saat ini."
              icon={<MessageSquare className="h-6 w-6" />}
            />
          ) : (
            <div className="space-y-3">
              {items.map((a) => {
                const meta = ASPIRATION_STATUS_META[a.status];
                return (
                  <Card key={a.id} className="hover:border-[#1D4ED8]/50 transition-all">
                    <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-extrabold text-[#071B4D] dark:text-[#38BDF8]">
                            {a.ticketNumber}
                          </span>
                          <Badge variant={meta?.badgeVariant ?? "blue"}>
                            {meta?.label ?? a.status}
                          </Badge>
                          <Badge variant="slate">{a.category}</Badge>
                          {a.isAnonymous && <Badge variant="navy">Anonim</Badge>}
                        </div>
                        <h3 className="font-heading text-base font-bold text-slate-900 dark:text-white">
                          {a.subject}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                          {a.message}
                        </p>
                        <div className="text-[11px] text-slate-500">
                          {a.isAnonymous ? "Pengirim Anonim" : a.senderName} •{" "}
                          {a.villageName || "Umum"} • {formatDateID(a.createdAt, true)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Button size="sm" variant="navy" onClick={() => openDetail(a)}>
                          <Eye className="h-3.5 w-3.5" />
                          <span>Detail & Tindak Lanjut</span>
                        </Button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteId(a.id)}
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Detail & Tindak Lanjut Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1838] p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <div className="font-mono text-xs font-extrabold text-[#1D4ED8] dark:text-[#38BDF8]">
                  {selected.ticketNumber} • {selected.category}
                </div>
                <h2 className="font-heading text-lg font-extrabold mt-0.5">
                  {selected.subject}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-xl">
              <div>
                <span className="text-slate-500 block">Pengirim</span>
                <strong>{selected.isAnonymous ? "Anonim" : selected.senderName}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Asal Desa</span>
                <strong>{selected.villageName || "-"}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">WhatsApp Pengirim</span>
                <strong>{selected.senderPhone || "Tidak dicantumkan"}</strong>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase text-slate-500">Isi Lengkap</div>
              <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                {selected.message}
              </p>
              {selected.attachmentUrl && (
                <a
                  href={selected.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Buka Lampiran: {selected.attachmentName || "Lampiran"}</span>
                </a>
              )}
            </div>

            <form onSubmit={handleSaveDetail} className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold block mb-1">Ubah Status</label>
                  <Select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as AspirationStatusKey)}
                  >
                    <option value="MENUNGGU_VERIFIKASI">Menunggu Verifikasi</option>
                    <option value="SEDANG_DITINJAU">Sedang Ditinjau</option>
                    <option value="DALAM_TINDAK_LANJUT">Dalam Tindak Lanjut</option>
                    <option value="SELESAI">Selesai</option>
                    <option value="DITOLAK">Ditolak</option>
                  </Select>
                </div>
              </div>

              {editStatus === "DITOLAK" && (
                <div>
                  <label className="text-xs font-bold block mb-1 text-red-600">
                    Alasan Penolakan (Wajib) *
                  </label>
                  <Textarea
                    required
                    value={editRejection}
                    onChange={(e) => setEditRejection(e.target.value)}
                    placeholder="Jelaskan alasan penolakan dengan jelas dan sopan..."
                    className="min-h-[80px]"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-bold block mb-1">Tanggapan Pengurus</label>
                <Textarea
                  value={editResponse}
                  onChange={(e) => setEditResponse(e.target.value)}
                  placeholder="Tuliskan tanggapan atau langkah tindak lanjut pengurus..."
                  className="min-h-[90px]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button type="submit" variant="navy" disabled={savingDetail}>
                  {savingDetail ? "Menyimpan..." : "Simpan Status & Tanggapan"}
                </Button>
                {buildSenderWaNotifyUrl(selected) && (
                  <a
                    href={buildSenderWaNotifyUrl(selected)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-xs font-bold"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Kabari Pengirim via WhatsApp</span>
                  </a>
                )}
              </div>
            </form>

            {/* History */}
            <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="text-xs font-bold uppercase text-slate-500">
                Riwayat Perubahan Status
              </div>
              <div className="space-y-2">
                {selected.history.map((h) => (
                  <div
                    key={h.id}
                    className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3 text-xs space-y-0.5"
                  >
                    <div className="flex justify-between">
                      <span className="font-bold">
                        {ASPIRATION_STATUS_META[h.status]?.label ?? h.status}
                      </span>
                      <span className="text-slate-400">
                        {formatDateID(h.createdAt, true)} • {h.changedByName}
                      </span>
                    </div>
                    {h.note && <p className="text-slate-600 dark:text-slate-300">{h.note}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Hapus Data Aspirasi?"
        description="Aspirasi beserta riwayat statusnya akan dihapus permanen."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
