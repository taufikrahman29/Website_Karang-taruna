"use client";

import React, { useEffect, useState } from "react";
import { Edit3, FileDown, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { downloadLetterPdf } from "@/lib/export-utils";
import { formatDateID } from "@/lib/utils";

interface LetterItem {
  id: string;
  letterNumber: string;
  type: "MASUK" | "KELUAR";
  category: string;
  subject: string;
  sender: string;
  recipient: string;
  letterDate: string;
  summary: string | null;
  contentBody: string | null;
  status: string;
}

const TEMPLATES: Record<string, string> = {
  UNDANGAN:
    "Dengan hormat,\n\nSehubungan dengan pelaksanaan program kerja Karang Taruna Kecamatan Cikancung, kami mengundang Bapak/Ibu/Saudara untuk hadir dalam kegiatan dimaksud.\n\nAtas perhatian dan kehadirannya kami ucapkan terima kasih.",
  EDARAN:
    "Dengan hormat,\n\nBersama surat edaran ini kami sampaikan informasi koordinasi kepada seluruh Karang Taruna Desa se-Kecamatan Cikancung agar ditindaklanjuti sebagaimana mestinya.",
  SK:
    "Menimbang dan memutuskan susunan kepengurusan / tim pelaksana kegiatan Karang Taruna Kecamatan Cikancung sesuai ketentuan organisasi yang berlaku.",
};

export function LettersManager({ canDelete }: { canDelete: boolean }) {
  const { notify } = useToast();
  const [items, setItems] = useState<LetterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "MASUK" | "KELUAR">("ALL");

  const [form, setForm] = useState({
    letterNumber: "",
    type: "KELUAR",
    category: "UNDANGAN",
    subject: "",
    sender: "Sekretariat Karang Taruna Kecamatan Cikancung",
    recipient: "",
    letterDate: new Date().toISOString().slice(0, 10),
    contentBody: TEMPLATES.UNDANGAN,
    status: "TERKIRIM",
  });

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/letters");
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/letters")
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
    const url = editingId ? `/api/admin/letters/${editingId}` : "/api/admin/letters";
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
      title: editingId ? "Surat Diperbarui" : "Surat Tersimpan",
      description: `Nomor Surat: ${data.item.letterNumber}`,
    });
    setShowForm(false);
    setEditingId(null);
    await load();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/admin/letters/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      notify({ type: "success", title: "Surat Dihapus" });
      setDeleteId(null);
      await load();
    }
  };

  const filtered = items.filter((l) => {
    if (typeFilter !== "ALL" && l.type !== typeFilter) return false;
    if (
      q &&
      !l.subject.toLowerCase().includes(q.toLowerCase()) &&
      !l.letterNumber.toLowerCase().includes(q.toLowerCase())
    )
      return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Manajemen Surat (E-Letter)
          </h1>
          <p className="text-xs text-slate-500">
            Surat masuk, surat keluar, penomoran otomatis, template surat, arsip, dan unduh PDF.
          </p>
        </div>
        <Button
          variant="navy"
          onClick={() => {
            setEditingId(null);
            setShowForm(!showForm);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>{showForm ? "Tutup" : "Buat / Catat Surat"}</span>
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="text-xs font-semibold block mb-1">Jenis Surat</label>
                  <Select
                    disabled={Boolean(editingId)}
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    <option value="KELUAR">SURAT KELUAR</option>
                    <option value="MASUK">SURAT MASUK</option>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Kategori / Template</label>
                  <Select
                    disabled={Boolean(editingId)}
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value,
                        contentBody: TEMPLATES[e.target.value] ?? form.contentBody,
                      })
                    }
                  >
                    <option value="UNDANGAN">UNDANGAN</option>
                    <option value="EDARAN">EDARAN</option>
                    <option value="SK">SURAT KEPUTUSAN (SK)</option>
                    <option value="PERMOHONAN">PERMOHONAN</option>
                    <option value="KETERANGAN">KETERANGAN</option>
                    <option value="LAINNYA">LAINNYA</option>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Nomor Surat</label>
                  <Input
                    disabled={Boolean(editingId)}
                    value={form.letterNumber}
                    onChange={(e) => setForm({ ...form, letterNumber: e.target.value })}
                    placeholder="Otomatis: 00X/KT-CKC/..."
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Status Surat</label>
                  <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="DRAFT">DRAFT</option>
                    <option value="TERKIRIM">TERKIRIM</option>
                    <option value="DITERIMA">DITERIMA</option>
                    <option value="ARSIP">ARSIP</option>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <Input required className="md:col-span-2" placeholder="Perihal / Subjek *" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
                <Input required placeholder="Pengirim *" value={form.sender} onChange={(e) => setForm({ ...form, sender: e.target.value })} />
                <Input required placeholder="Penerima *" value={form.recipient} onChange={(e) => setForm({ ...form, recipient: e.target.value })} />
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">Isi / Redaksi Surat</label>
                <Textarea
                  className="min-h-[140px]"
                  value={form.contentBody}
                  onChange={(e) => setForm({ ...form, contentBody: e.target.value })}
                />
              </div>

              <Button type="submit" variant="primary">
                {editingId ? "Simpan Perubahan" : "Simpan & Arsipkan Surat"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nomor atau perihal..." className="pl-9" />
        </div>
        {(["ALL", "KELUAR", "MASUK"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTypeFilter(t)}
            className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              typeFilter === t ? "bg-[#071B4D] text-white" : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700"
            }`}
          >
            {t === "ALL" ? "Semua Surat" : `Surat ${t}`}
          </button>
        ))}
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Nomor Surat</th>
                  <th className="px-4 py-3">Jenis & Status</th>
                  <th className="px-4 py-3">Perihal</th>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filtered.map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#071B4D] dark:text-[#38BDF8]">
                      {l.letterNumber}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={l.type === "KELUAR" ? "blue" : "gold"}>
                        {l.type} • {l.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{l.subject}</div>
                      <div className="text-xs text-slate-500">
                        {l.sender} → {l.recipient}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDateID(l.letterDate)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => downloadLetterPdf(l)}>
                          <FileDown className="h-3.5 w-3.5" />
                          <span>PDF</span>
                        </Button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(l.id);
                            setForm({
                              letterNumber: l.letterNumber,
                              type: l.type,
                              category: l.category,
                              subject: l.subject,
                              sender: l.sender,
                              recipient: l.recipient,
                              letterDate: new Date(l.letterDate).toISOString().slice(0, 10),
                              contentBody: l.contentBody ?? "",
                              status: l.status,
                            });
                            setShowForm(true);
                          }}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Edit3 className="h-4 w-4 text-[#1D4ED8]" />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteId(l.id)}
                            className="p-1.5 text-red-500 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Hapus Arsip Surat?"
        description="Nomor dan arsip surat akan dihapus permanen."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
