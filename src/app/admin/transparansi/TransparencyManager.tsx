"use client";

import React, { useEffect, useState } from "react";
import { Download, Edit3, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { FileUploadInput } from "@/components/admin/FileUploadInput";
import { exportToCsv } from "@/lib/export-utils";
import { formatCurrencyIDR } from "@/lib/utils";

interface TransparencyItem {
  id: string;
  title: string;
  fiscalYear: number;
  category: string;
  summary: string;
  allocatedAmount: number | null;
  realizedAmount: number | null;
  documentUrl: string | null;
  isPublic: boolean;
}

export function TransparencyManager({
  canWrite,
  canDelete,
}: {
  canWrite: boolean;
  canDelete: boolean;
}) {
  const { notify } = useToast();
  const [items, setItems] = useState<TransparencyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    fiscalYear: String(new Date().getFullYear()),
    category: "PROGRAM",
    summary: "",
    allocatedAmount: "",
    realizedAmount: "",
    documentUrl: "",
    isPublic: true,
  });

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/transparency");
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/transparency")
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

  const resetForm = () => {
    setForm({
      title: "",
      fiscalYear: String(new Date().getFullYear()),
      category: "PROGRAM",
      summary: "",
      allocatedAmount: "",
      realizedAmount: "",
      documentUrl: "",
      isPublic: true,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `/api/admin/transparency/${editingId}` : "/api/admin/transparency";
    const method = editingId ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        fiscalYear: Number(form.fiscalYear),
        allocatedAmount: form.allocatedAmount ? Number(form.allocatedAmount) : null,
        realizedAmount: form.realizedAmount ? Number(form.realizedAmount) : null,
        documentUrl: form.documentUrl || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify({ type: "error", title: "Gagal", description: data.error });
      return;
    }
    notify({
      type: "success",
      title: editingId ? "Laporan Diperbarui" : "Catatan Transparansi Disimpan",
    });
    setShowForm(false);
    setEditingId(null);
    resetForm();
    await load();
  };

  const handleTogglePublic = async (item: TransparencyItem) => {
    const res = await fetch(`/api/admin/transparency/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublic: !item.isPublic }),
    });
    if (res.ok) {
      notify({ type: "success", title: "Visibilitas Diperbarui" });
      await load();
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/admin/transparency/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      notify({ type: "success", title: "Catatan Dihapus" });
      setDeleteId(null);
      await load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Transparansi Organisasi
          </h1>
          <p className="text-xs text-slate-500">
            Kelola laporan program, rekap sosial, anggaran layak publikasi, dan evaluasi program.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() =>
              exportToCsv(
                "transparansi-kt-cikancung.csv",
                ["Judul", "Kategori", "Tahun", "Alokasi", "Realisasi", "Publik"],
                items.map((t) => [
                  t.title,
                  t.category,
                  t.fiscalYear,
                  t.allocatedAmount ?? 0,
                  t.realizedAmount ?? 0,
                  t.isPublic ? "YA" : "TIDAK",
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
                resetForm();
                setShowForm(!showForm);
              }}
            >
              <Plus className="h-4 w-4" />
              <span>{showForm ? "Tutup" : "Tambah Laporan"}</span>
            </Button>
          )}
        </div>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Input required placeholder="Judul Laporan *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option value="PROGRAM">PROGRAM</option>
                  <option value="SOSIAL">SOSIAL</option>
                  <option value="ANGGARAN">ANGGARAN</option>
                  <option value="LPJ">LPJ</option>
                  <option value="EVALUASI">EVALUASI</option>
                </Select>
                <Input required type="number" placeholder="Tahun" value={form.fiscalYear} onChange={(e) => setForm({ ...form, fiscalYear: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Input type="number" placeholder="Alokasi Anggaran (Opsional, IDR)" value={form.allocatedAmount} onChange={(e) => setForm({ ...form, allocatedAmount: e.target.value })} />
                <Input type="number" placeholder="Realisasi Anggaran (Opsional, IDR)" value={form.realizedAmount} onChange={(e) => setForm({ ...form, realizedAmount: e.target.value })} />
              </div>
              <Textarea required placeholder="Ringkasan laporan yang layak dipublikasikan (hindari data pribadi sensitif)" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
              <FileUploadInput
                folder="documents"
                label="Lampiran Dokumen LPJ (Opsional)"
                value={form.documentUrl}
                onUploaded={(r) => setForm({ ...form, documentUrl: r.url })}
              />
              <div className="flex items-center gap-2">
                <input id="pub" type="checkbox" checked={form.isPublic} onChange={(e) => setForm({ ...form, isPublic: e.target.checked })} />
                <label htmlFor="pub" className="text-xs font-semibold">Publikasikan di halaman Transparansi Publik</label>
              </div>
              <Button type="submit" variant="primary">
                {editingId ? "Simpan Perubahan" : "Simpan Laporan"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="space-y-4">
          {items.map((t) => (
            <Card key={t.id}>
              <CardContent className="p-5 flex flex-col md:flex-row justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Badge variant="navy">{t.category}</Badge>
                    <button type="button" onClick={() => canWrite && handleTogglePublic(t)} className="cursor-pointer">
                      <Badge variant={t.isPublic ? "green" : "amber"}>
                        {t.isPublic ? "PUBLIK" : "INTERNAL"}
                      </Badge>
                    </button>
                    <span className="text-xs text-slate-500">Tahun {t.fiscalYear}</span>
                  </div>
                  <h3 className="font-heading text-base font-bold">{t.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{t.summary}</p>
                  {(t.allocatedAmount !== null || t.realizedAmount !== null) && (
                    <div className="text-xs font-semibold text-[#1D4ED8]">
                      Alokasi: {formatCurrencyIDR(t.allocatedAmount)} | Realisasi:{" "}
                      {formatCurrencyIDR(t.realizedAmount)}
                    </div>
                  )}
                </div>
                <div className="flex items-start gap-1.5 shrink-0">
                  {canWrite && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(t.id);
                        setForm({
                          title: t.title,
                          fiscalYear: String(t.fiscalYear),
                          category: t.category,
                          summary: t.summary,
                          allocatedAmount: t.allocatedAmount !== null ? String(t.allocatedAmount) : "",
                          realizedAmount: t.realizedAmount !== null ? String(t.realizedAmount) : "",
                          documentUrl: t.documentUrl ?? "",
                          isPublic: t.isPublic,
                        });
                        setShowForm(true);
                      }}
                      className="text-[#1D4ED8] p-1.5 cursor-pointer"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                  )}
                  {canDelete && (
                    <button type="button" onClick={() => setDeleteId(t.id)} className="text-red-500 p-1.5 cursor-pointer">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Hapus Catatan Transparansi?"
        description="Data transparansi ini akan dihapus permanen."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
