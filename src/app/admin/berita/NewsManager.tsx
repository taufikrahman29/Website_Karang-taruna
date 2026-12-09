"use client";

import React, { useEffect, useState } from "react";
import { Plus, Search, Trash2, Edit3, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { FileUploadInput } from "@/components/admin/FileUploadInput";
import { formatDateID } from "@/lib/utils";

interface NewsItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  status: string;
  coverImage: string | null;
  videoUrl: string | null;
  isFeatured: boolean;
  publishedAt: string | null;
  village?: { name: string } | null;
  programId?: string | null;
}

export function NewsManager({
  canDelete,
  programs,
}: {
  canDelete: boolean;
  programs: Array<{ id: string; title: string }>;
}) {
  const { notify } = useToast();
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    excerpt: "",
    content: "",
    category: "BERITA",
    status: "PUBLISHED",
    coverImage: "/images/news-portal.svg",
    videoUrl: "",
    programId: "",
    isFeatured: false,
  });

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/news");
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/news")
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
    setSaving(true);
    try {
      const url = editingId ? `/api/admin/news/${editingId}` : "/api/admin/news";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        notify({ type: "error", title: "Gagal Menyimpan", description: data.error });
        return;
      }
      notify({
        type: "success",
        title: editingId ? "Berita Diperbarui" : "Berita Diterbitkan",
      });
      setShowForm(false);
      setEditingId(null);
      setForm({
        title: "",
        excerpt: "",
        content: "",
        category: "BERITA",
        status: "PUBLISHED",
        coverImage: "/images/news-portal.svg",
        videoUrl: "",
        programId: "",
        isFeatured: false,
      });
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/admin/news/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      notify({ type: "success", title: "Berita Dihapus" });
      setDeleteId(null);
      await load();
    } else {
      const data = await res.json();
      notify({ type: "error", title: "Gagal Menghapus", description: data.error });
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
            Manajemen Berita (E-Publication)
          </h1>
          <p className="text-xs text-slate-500">
            Kelola artikel berita, kategori, draft, dan publikasi terjadwal.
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
          <span>{showForm ? "Tutup Form" : "Tulis Berita Baru"}</span>
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">Judul Berita *</label>
                  <Input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold block mb-1">Kategori</label>
                    <Select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                    >
                      <option value="BERITA">BERITA</option>
                      <option value="PENGABDIAN">PENGABDIAN</option>
                      <option value="PEMBERDAYAAN">PEMBERDAYAAN</option>
                      <option value="PRESTASI">PRESTASI</option>
                      <option value="OPINI">OPINI</option>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">Status</label>
                    <Select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                    >
                      <option value="PUBLISHED">PUBLISHED</option>
                      <option value="DRAFT">DRAFT</option>
                      <option value="SCHEDULED">SCHEDULED</option>
                    </Select>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">Ringkasan (Excerpt) *</label>
                <Input
                  required
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                />
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">Isi Artikel *</label>
                <Textarea
                  required
                  className="min-h-[160px]"
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FileUploadInput
                  folder="images"
                  label="Unggah Foto Sampul"
                  accept="image/*"
                  value={form.coverImage}
                  onUploaded={(r) => setForm({ ...form, coverImage: r.url })}
                />
                <div>
                  <label className="text-xs font-semibold block mb-1">URL Video Dokumentasi (Opsional)</label>
                  <Input
                    value={form.videoUrl}
                    onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                    placeholder="https://www.youtube.com/embed/..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">Tautkan Program Strategis</label>
                  <Select
                    value={form.programId}
                    onChange={(e) => setForm({ ...form, programId: e.target.value })}
                  >
                    <option value="">-- Tidak ada --</option>
                    {programs.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="feat"
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                <label htmlFor="feat" className="text-xs font-semibold">
                  Tampilkan sebagai Berita Utama (Featured)
                </label>
              </div>

              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Terbitkan Berita"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="relative max-w-sm">
        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari judul berita..."
          className="pl-9"
        />
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : filtered.length === 0 ? (
        <EmptyState title="Belum Ada Berita" description="Klik Tulis Berita Baru untuk menambahkan publikasi." />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Judul</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-semibold max-w-xs truncate">
                      {item.title}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="blue">{item.category}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={item.status === "PUBLISHED" ? "green" : "amber"}>
                        {item.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDateID(item.publishedAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {item.status === "PUBLISHED" && (
                          <a
                            href={`/berita/${item.slug}`}
                            target="_blank"
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Lihat di Publik"
                          >
                            <ExternalLink className="h-4 w-4 text-slate-500" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id);
                            setForm({
                              title: item.title,
                              excerpt: item.excerpt,
                              content: item.content,
                              category: item.category,
                              status: item.status,
                              coverImage: item.coverImage || "/images/news-portal.svg",
                              videoUrl: item.videoUrl || "",
                              programId: item.programId || "",
                              isFeatured: item.isFeatured,
                            });
                            setShowForm(true);
                          }}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          title="Edit"
                        >
                          <Edit3 className="h-4 w-4 text-[#1D4ED8]" />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteId(item.id)}
                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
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
        title="Hapus Berita?"
        description="Berita yang dihapus tidak dapat dikembalikan."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

