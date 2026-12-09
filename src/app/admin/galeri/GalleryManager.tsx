"use client";

import React, { useEffect, useState } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { FileUploadInput } from "@/components/admin/FileUploadInput";

interface GalleryItem {
  id: string;
  title: string;
  description: string | null;
  mediaType: "PHOTO" | "VIDEO";
  mediaUrl: string;
  category: string;
}

export function GalleryManager({ canDelete }: { canDelete: boolean }) {
  const { notify } = useToast();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    mediaType: "PHOTO",
    mediaUrl: "",
    category: "Kegiatan",
  });

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/gallery");
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/gallery")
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
    const url = editingId ? `/api/admin/gallery/${editingId}` : "/api/admin/gallery";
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
      title: editingId ? "Galeri Diperbarui" : "Item Galeri Ditambahkan",
    });
    setShowForm(false);
    setEditingId(null);
    setForm({ title: "", description: "", mediaType: "PHOTO", mediaUrl: "", category: "Kegiatan" });
    await load();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/admin/gallery/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      notify({ type: "success", title: "Item Galeri Dihapus" });
      setDeleteId(null);
      await load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Galeri Multimedia
          </h1>
          <p className="text-xs text-slate-500">
            Kelola dokumentasi foto dan tautan video kegiatan organisasi.
          </p>
        </div>
        <Button
          variant="navy"
          onClick={() => {
            setEditingId(null);
            setForm({ title: "", description: "", mediaType: "PHOTO", mediaUrl: "", category: "Kegiatan" });
            setShowForm(!showForm);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>{showForm ? "Tutup" : "Tambah Dokumentasi"}</span>
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Input required placeholder="Judul Dokumentasi *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <Select disabled={Boolean(editingId)} value={form.mediaType} onChange={(e) => setForm({ ...form, mediaType: e.target.value })}>
                  <option value="PHOTO">FOTO</option>
                  <option value="VIDEO">VIDEO (Embed URL)</option>
                </Select>
                <Input required placeholder="Kategori (Sosial, UMKM, dll)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              </div>
              <Input placeholder="Keterangan singkat (opsional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              {!editingId && (
                form.mediaType === "PHOTO" ? (
                  <FileUploadInput
                    folder="images"
                    label="Unggah Foto Dokumentasi"
                    accept="image/*"
                    value={form.mediaUrl}
                    onUploaded={(r) => setForm({ ...form, mediaUrl: r.url })}
                  />
                ) : (
                  <Input
                    required
                    placeholder="URL Embed Video (contoh: https://www.youtube.com/embed/...)"
                    value={form.mediaUrl}
                    onChange={(e) => setForm({ ...form, mediaUrl: e.target.value })}
                  />
                )
              )}
              <Button type="submit" variant="primary">
                {editingId ? "Simpan Perubahan" : "Simpan ke Galeri"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((g) => (
            <Card key={g.id} className="overflow-hidden">
              <img
                src={g.mediaType === "PHOTO" ? g.mediaUrl : "/images/news-portal.svg"}
                alt={g.title}
                className="h-40 w-full object-cover"
              />
              <CardContent className="p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <Badge variant="blue">{g.category}</Badge>
                  <div className="font-heading text-sm font-bold truncate mt-1">{g.title}</div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(g.id);
                      setForm({
                        title: g.title,
                        description: g.description ?? "",
                        mediaType: g.mediaType,
                        mediaUrl: g.mediaUrl,
                        category: g.category,
                      });
                      setShowForm(true);
                    }}
                    className="text-[#1D4ED8] p-1.5 cursor-pointer"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  {canDelete && (
                    <button type="button" onClick={() => setDeleteId(g.id)} className="text-red-500 p-1.5 cursor-pointer">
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
        title="Hapus Item Galeri?"
        description="Dokumentasi ini akan dihapus dari galeri publik."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
