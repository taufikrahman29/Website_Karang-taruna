"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Download, Edit3, ExternalLink, Plus, Trash2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { FileUploadInput } from "@/components/admin/FileUploadInput";
import { exportToCsv } from "@/lib/export-utils";
import { formatDateID } from "@/lib/utils";

interface ReportItem {
  id: string;
  title: string;
  reportType: string;
  activityDate: string;
  location: string;
  participantsCount: number;
  summary: string;
  outcomes: string | null;
  status: string;
  verifierNotes: string | null;
  documentationUrls: string | null;
  villageId: string | null;
  programId: string | null;
  village?: { name: string } | null;
  program?: { title: string } | null;
}

export function ReportsManager({
  isVillageAdmin,
  villageId,
  villages,
  programs,
  canWrite,
  canVerify,
  canDelete,
}: {
  isVillageAdmin: boolean;
  villageId: string | null;
  villages: Array<{ id: string; name: string }>;
  programs: Array<{ id: string; title: string }>;
  canWrite: boolean;
  canVerify: boolean;
  canDelete: boolean;
}) {
  const { notify } = useToast();
  const [items, setItems] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [verifyNotes, setVerifyNotes] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    title: "",
    villageId: villageId ?? villages[0]?.id ?? "",
    programId: "",
    reportType: "KEGIATAN_DESA",
    activityDate: new Date().toISOString().slice(0, 10),
    location: "",
    participantsCount: "25",
    summary: "",
    outcomes: "",
    documentationUrls: "",
  });

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/reports");
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/reports")
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (!cancelled) setItems(data.items ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `/api/admin/reports/${editingId}` : "/api/admin/reports";
    const method = editingId ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      notify({ type: "error", title: "Gagal", description: data.error });
      return;
    }
    notify({
      type: "success",
      title: editingId ? "Laporan Diperbarui" : "Laporan Terkirim",
    });
    setShowForm(false);
    setEditingId(null);
    await load();
  };

  const handleVerify = async (id: string, status: "VERIFIED" | "REJECTED") => {
    const res = await fetch(`/api/admin/reports/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, verifierNotes: verifyNotes[id] ?? null }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify({ type: "error", title: "Akses Ditolak", description: data.error });
      return;
    }
    notify({ type: "success", title: `Laporan ${status}` });
    await load();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/admin/reports/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      notify({ type: "success", title: "Laporan Dihapus" });
      setDeleteId(null);
      await load();
    }
  };

  const filtered = items.filter((r) =>
    statusFilter === "ALL" ? true : r.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Laporan Kegiatan (E-Reporting)
          </h1>
          <p className="text-xs text-slate-500">
            Pelaporan kegiatan desa, unggah dokumentasi, dan verifikasi laporan program kerja.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() =>
              exportToCsv(
                "laporan-kegiatan-kt-cikancung.csv",
                ["Judul", "Desa", "Jenis", "Tanggal", "Lokasi", "Peserta", "Status"],
                filtered.map((r) => [
                  r.title,
                  r.village?.name ?? "Kecamatan",
                  r.reportType,
                  formatDateID(r.activityDate),
                  r.location,
                  r.participantsCount,
                  r.status,
                ])
              )
            }
          >
            <Download className="h-4 w-4" />
            <span>Ekspor CSV</span>
          </Button>
          {canWrite && (
            <Button
              variant="navy"
              onClick={() => {
                setEditingId(null);
                setShowForm(!showForm);
              }}
            >
              <Plus className="h-4 w-4" />
              <span>{showForm ? "Tutup" : "Buat Laporan Kegiatan"}</span>
            </Button>
          )}
        </div>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Input required placeholder="Judul Laporan *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                {!isVillageAdmin && !editingId && (
                  <Select value={form.villageId} onChange={(e) => setForm({ ...form, villageId: e.target.value })}>
                    {villages.map((v) => (
                      <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                  </Select>
                )}
                <Select value={form.programId} onChange={(e) => setForm({ ...form, programId: e.target.value })}>
                  <option value="">-- Program Terkait --</option>
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </Select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <Select value={form.reportType} onChange={(e) => setForm({ ...form, reportType: e.target.value })}>
                  <option value="KEGIATAN_DESA">KEGIATAN DESA</option>
                  <option value="PROGRAM_KERJA">PROGRAM KERJA</option>
                  <option value="KEUANGAN">KEUANGAN</option>
                  <option value="EVALUASI">EVALUASI</option>
                </Select>
                <Input required type="date" value={form.activityDate} onChange={(e) => setForm({ ...form, activityDate: e.target.value })} />
                <Input required placeholder="Lokasi *" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                <Input required type="number" placeholder="Jumlah Peserta" value={form.participantsCount} onChange={(e) => setForm({ ...form, participantsCount: e.target.value })} />
              </div>
              <Textarea required placeholder="Ringkasan pelaksanaan kegiatan *" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
              <Textarea placeholder="Capaian / hasil kegiatan (opsional)" value={form.outcomes} onChange={(e) => setForm({ ...form, outcomes: e.target.value })} />
              <FileUploadInput
                folder="reports"
                label="Unggah Dokumentasi Kegiatan"
                accept="image/*,.pdf"
                value={form.documentationUrls}
                onUploaded={(r) => setForm({ ...form, documentationUrls: r.url })}
              />
              <Button type="submit" variant="primary">
                {editingId ? "Simpan Perubahan" : "Kirim Laporan"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap gap-2">
        {["ALL", "SUBMITTED", "VERIFIED", "REJECTED"].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              statusFilter === st
                ? "bg-[#071B4D] text-white"
                : "bg-white dark:bg-[#0B1838] border border-slate-200 dark:border-slate-700"
            }`}
          >
            {st === "ALL" ? "Semua Status" : st}
          </button>
        ))}
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="space-y-4">
          {filtered.map((r) => (
            <Card key={r.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={r.status === "VERIFIED" ? "green" : r.status === "REJECTED" ? "red" : "amber"}>
                        {r.status}
                      </Badge>
                      <Badge variant="blue">{r.village?.name ?? "Kecamatan"}</Badge>
                      <span className="text-xs text-slate-500">
                        {formatDateID(r.activityDate)} • {r.participantsCount} peserta
                      </span>
                    </div>
                    <h3 className="font-heading text-base font-bold">{r.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{r.summary}</p>
                    {r.verifierNotes && (
                      <div className="text-xs text-[#1D4ED8] font-medium">
                        Catatan Verifikator: {r.verifierNotes}
                      </div>
                    )}
                    {r.documentationUrls && (
                      <a
                        href={r.documentationUrls}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>Lihat Lampiran Dokumentasi</span>
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {canWrite && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(r.id);
                          setForm({
                            title: r.title,
                            villageId: r.villageId ?? villageId ?? "",
                            programId: r.programId ?? "",
                            reportType: r.reportType,
                            activityDate: new Date(r.activityDate).toISOString().slice(0, 10),
                            location: r.location,
                            participantsCount: String(r.participantsCount),
                            summary: r.summary,
                            outcomes: r.outcomes ?? "",
                            documentationUrls: r.documentationUrls ?? "",
                          });
                          setShowForm(true);
                        }}
                        className="p-1.5 text-[#1D4ED8] cursor-pointer"
                        title="Edit"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                    )}
                    {canDelete && (
                      <button type="button" onClick={() => setDeleteId(r.id)} className="p-1.5 text-red-500 cursor-pointer">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                {canVerify && r.status !== "VERIFIED" && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-2">
                    <Input
                      placeholder="Catatan verifikator (opsional)..."
                      defaultValue={r.verifierNotes ?? ""}
                      onChange={(e) => setVerifyNotes({ ...verifyNotes, [r.id]: e.target.value })}
                      className="flex-1 h-8 text-xs"
                    />
                    <Button size="sm" variant="primary" onClick={() => handleVerify(r.id, "VERIFIED")}>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Verifikasi</span>
                    </Button>
                    {r.status === "SUBMITTED" && (
                      <Button size="sm" variant="outline" onClick={() => handleVerify(r.id, "REJECTED")}>
                        <XCircle className="h-3.5 w-3.5 text-red-500" />
                        <span>Tolak</span>
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Hapus Laporan Kegiatan?"
        description="Laporan yang dihapus tidak dapat dipulihkan."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
