"use client";

import React, { useEffect, useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { FileUploadInput } from "@/components/admin/FileUploadInput";
import { formatFileSize } from "@/lib/utils";

interface ArchiveItem {
  id: string;
  title: string;
  description: string | null;
  category: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  accessLevel: string;
  downloadCount: number;
}

export function ArchiveManager({ canDelete }: { canDelete: boolean }) {
  const { notify } = useToast();
  const [items, setItems] = useState<ArchiveItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "PEDOMAN",
    accessLevel: "PUBLIC",
    fileUrl: "",
    fileName: "",
    fileSize: 0,
    mimeType: "application/pdf",
  });

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/archive");
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/archive")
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
    if (!form.fileUrl) {
      notify({ type: "error", title: "Unggah dokumen terlebih dahulu." });
      return;
    }
    const res = await fetch("/api/admin/archive", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      notify({ type: "error", title: "Gagal", description: data.error });
      return;
    }
    notify({ type: "success", title: "Dokumen Diarsipkan" });
    setShowForm(false);
    setForm({
      title: "",
      description: "",
      category: "PEDOMAN",
      accessLevel: "PUBLIC",
      fileUrl: "",
      fileName: "",
      fileSize: 0,
      mimeType: "application/pdf",
    });
    await load();
  };

  const handleAccessChange = async (id: string, accessLevel: string) => {
    const res = await fetch(`/api/admin/archive/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessLevel }),
    });
    if (res.ok) {
      notify({ type: "success", title: "Akses Dokumen Diperbarui" });
      await load();
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/admin/archive/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      notify({ type: "success", title: "Dokumen Dihapus" });
      setDeleteId(null);
      await load();
    }
  };

  const filtered = items.filter((i) =>
    i.title.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Arsip Dokumen (E-Archive)
          </h1>
          <p className="text-xs text-slate-500">
            Unggah PDF/gambar, kategorisasi dokumen, pencarian arsip, dan kontrol akses.
          </p>
        </div>
        <Button variant="navy" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" />
          <span>Unggah Dokumen</span>
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Input required placeholder="Judul Dokumen *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option value="PEDOMAN">PEDOMAN</option>
                  <option value="AD_ART">AD_ART</option>
                  <option value="SK_PENGURUS">SK_PENGURUS</option>
                  <option value="LAPORAN">LAPORAN</option>
                  <option value="TEMPLATE_SURAT">TEMPLATE_SURAT</option>
                  <option value="PUBLIKASI">PUBLIKASI</option>
                  <option value="LAINNYA">LAINNYA</option>
                </Select>
                <Select value={form.accessLevel} onChange={(e) => setForm({ ...form, accessLevel: e.target.value })}>
                  <option value="PUBLIC">PUBLIC (Pusat Unduhan)</option>
                  <option value="INTERNAL">INTERNAL (Terbatas)</option>
                  <option value="PENGURUS">PENGURUS</option>
                </Select>
              </div>
              <Textarea placeholder="Keterangan dokumen" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <FileUploadInput
                folder="documents"
                label="Berkas Dokumen (PDF, DOC, XLS, TXT, Gambar)"
                value={form.fileName}
                onUploaded={(r) =>
                  setForm({
                    ...form,
                    fileUrl: r.url,
                    fileName: r.fileName,
                    fileSize: r.fileSize,
                    mimeType: r.mimeType,
                  })
                }
              />
              <Button type="submit" variant="primary">Simpan ke Arsip</Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="relative max-w-sm">
        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari dokumen..." className="pl-9" />
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((doc) => (
            <Card key={doc.id}>
              <CardContent className="p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="blue">{doc.category}</Badge>
                  <Select
                    className="h-7 w-32 text-xs"
                    value={doc.accessLevel}
                    onChange={(e) => handleAccessChange(doc.id, e.target.value)}
                  >
                    <option value="PUBLIC">PUBLIC</option>
                    <option value="INTERNAL">INTERNAL</option>
                    <option value="PENGURUS">PENGURUS</option>
                  </Select>
                </div>
                <h3 className="font-heading text-base font-bold">{doc.title}</h3>
                <p className="text-xs text-slate-500">
                  {doc.fileName} • {formatFileSize(doc.fileSize)} • {doc.downloadCount} unduhan
                </p>
                <div className="flex justify-between items-center pt-1">
                  <a href={doc.fileUrl} target="_blank" className="text-xs font-bold text-[#1D4ED8] hover:underline">
                    Buka Berkas →
                  </a>
                  {canDelete && (
                    <button type="button" onClick={() => setDeleteId(doc.id)} className="text-red-500 cursor-pointer">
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
        title="Hapus Dokumen Arsip?"
        description="Dokumen akan dihapus dari arsip digital."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
