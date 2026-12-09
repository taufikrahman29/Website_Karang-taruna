"use client";

import React, { useEffect, useState } from "react";
import { Award, Edit3, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { FileUploadInput } from "@/components/admin/FileUploadInput";

interface ProgramItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  tagline: string;
  description: string;
  objectives: string;
  status: string;
  progress: number;
  location: string | null;
  picName: string | null;
  coverImage: string | null;
}

interface AchievementItem {
  id: string;
  title: string;
  recipientName: string;
  level: string;
  year: number;
  organizer: string;
  category: string;
}

const EMPTY_PROG = {
  title: "",
  category: "",
  tagline: "",
  description: "",
  objectives: "",
  location: "",
  picName: "",
  coverImage: "/images/program-peduli.svg",
  status: "ACTIVE",
  progress: 0,
};

export function ProgramManager({
  canWrite,
  canDelete,
}: {
  canWrite: boolean;
  canDelete: boolean;
}) {
  const { notify } = useToast();
  const [tab, setTab] = useState<"programs" | "achievements">("programs");
  const [items, setItems] = useState<ProgramItem[]>([]);
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteProgId, setDeleteProgId] = useState<string | null>(null);
  const [deleteAchId, setDeleteAchId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_PROG);
  const [achForm, setAchForm] = useState({
    title: "",
    recipientName: "",
    level: "KABUPATEN",
    year: String(new Date().getFullYear()),
    organizer: "",
    category: "",
    description: "",
  });

  const load = async () => {
    setLoading(true);
    const [pRes, aRes] = await Promise.all([
      fetch("/api/admin/programs"),
      fetch("/api/admin/achievements").catch(() => null),
    ]);
    const pData = await pRes.json();
    setItems(pData.items ?? []);
    if (aRes && aRes.ok) {
      const aData = await aRes.json();
      setAchievements(aData.items ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/admin/programs"),
      fetch("/api/admin/achievements").catch(() => null),
    ])
      .then(async ([pRes, aRes]) => {
        if (cancelled) return;
        const pData = pRes.ok ? await pRes.json() : { items: [] };
        if (!cancelled) setItems(pData.items ?? []);
        if (aRes && aRes.ok) {
          const aData = await aRes.json();
          if (!cancelled) setAchievements(aData.items ?? []);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleUpdateProgress = async (id: string, progress: number, status: string) => {
    const res = await fetch(`/api/admin/programs/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ progress, status }),
    });
    if (res.ok) {
      notify({ type: "success", title: "Progres Program Diperbarui" });
      await load();
    }
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `/api/admin/programs/${editingId}` : "/api/admin/programs";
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
    notify({ type: "success", title: editingId ? "Program Diperbarui" : "Program Ditambahkan" });
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_PROG);
    await load();
  };

  const handleSaveAch = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/achievements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(achForm),
    });
    const data = await res.json();
    if (!res.ok) {
      notify({ type: "error", title: "Gagal", description: data.error });
      return;
    }
    notify({ type: "success", title: "Prestasi Ditambahkan" });
    setAchForm({
      title: "",
      recipientName: "",
      level: "KABUPATEN",
      year: String(new Date().getFullYear()),
      organizer: "",
      category: "",
      description: "",
    });
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Manajemen Program & Prestasi
          </h1>
          <p className="text-xs text-slate-500">
            Kelola 6 program strategis unggulan serta rekam jejak prestasi organisasi.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("programs")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === "programs" ? "bg-[#071B4D] text-white" : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700"
            }`}
          >
            Program Strategis
          </button>
          <button
            type="button"
            onClick={() => setTab("achievements")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === "achievements" ? "bg-[#071B4D] text-white" : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700"
            }`}
          >
            Prestasi & Penghargaan
          </button>
        </div>
      </div>

      {tab === "programs" ? (
        <>
          {canWrite && (
            <Button
              variant="navy"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_PROG);
                setShowForm(!showForm);
              }}
            >
              <Plus className="h-4 w-4" />
              <span>{showForm ? "Tutup Form" : "Tambah Program"}</span>
            </Button>
          )}

          {showForm && (
            <Card>
              <CardContent className="p-6">
                <form onSubmit={handleSaveProgram} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Input required placeholder="Nama Program" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                    <Input required placeholder="Kategori Bidang" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                    <Input placeholder="Penanggung Jawab" value={form.picName} onChange={(e) => setForm({ ...form, picName: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input required placeholder="Tagline singkat" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
                    <Input placeholder="Lokasi Pelaksanaan" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                  </div>
                  <Textarea required placeholder="Deskripsi program" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                  <Textarea required placeholder="Tujuan program" value={form.objectives} onChange={(e) => setForm({ ...form, objectives: e.target.value })} />
                  <FileUploadInput
                    folder="images"
                    label="Gambar Sampul Program"
                    accept="image/*"
                    value={form.coverImage}
                    onUploaded={(r) => setForm({ ...form, coverImage: r.url })}
                  />
                  <Button type="submit" variant="primary">
                    {editingId ? "Simpan Perubahan" : "Simpan Program"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {items.map((p) => (
                <Card key={p.id}>
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="blue">{p.category}</Badge>
                      <div className="flex items-center gap-1.5">
                        <Badge variant={p.status === "ACTIVE" ? "green" : "gold"}>
                          {p.status}
                        </Badge>
                        {canWrite && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(p.id);
                              setForm({
                                title: p.title,
                                category: p.category,
                                tagline: p.tagline,
                                description: p.description,
                                objectives: p.objectives,
                                location: p.location ?? "",
                                picName: p.picName ?? "",
                                coverImage: p.coverImage ?? "/images/program-peduli.svg",
                                status: p.status,
                                progress: p.progress,
                              });
                              setShowForm(true);
                            }}
                            className="p-1 text-[#1D4ED8] cursor-pointer"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteProgId(p.id)}
                            className="p-1 text-red-500 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                    <h3 className="font-heading text-lg font-bold">{p.title}</h3>
                    <p className="text-xs text-slate-500">{p.tagline}</p>

                    {canWrite && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 text-xs">
                          <span>Progres:</span>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            defaultValue={p.progress}
                            onBlur={(e) =>
                              handleUpdateProgress(p.id, Number(e.target.value), p.status)
                            }
                            className="w-16 h-8 rounded-lg border border-slate-300 dark:border-slate-700 px-2 text-xs"
                          />
                          <span>%</span>
                        </div>
                        <Select
                          className="h-8 w-36 text-xs"
                          value={p.status}
                          onChange={(e) => handleUpdateProgress(p.id, p.progress, e.target.value)}
                        >
                          <option value="PLANNED">PLANNED</option>
                          <option value="ACTIVE">ACTIVE</option>
                          <option value="COMPLETED">COMPLETED</option>
                        </Select>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-4">
          {canWrite && (
            <Card>
              <CardContent className="p-6">
                <form onSubmit={handleSaveAch} className="space-y-3">
                  <div className="font-heading text-sm font-bold flex items-center gap-2">
                    <Award className="h-4 w-4 text-[#38BDF8]" />
                    <span>Catat Prestasi / Penghargaan Baru</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Input required placeholder="Judul Penghargaan *" value={achForm.title} onChange={(e) => setAchForm({ ...achForm, title: e.target.value })} />
                    <Input required placeholder="Penerima (Unit / Pemuda) *" value={achForm.recipientName} onChange={(e) => setAchForm({ ...achForm, recipientName: e.target.value })} />
                    <Select value={achForm.level} onChange={(e) => setAchForm({ ...achForm, level: e.target.value })}>
                      <option value="KECAMATAN">KECAMATAN</option>
                      <option value="KABUPATEN">KABUPATEN</option>
                      <option value="PROVINSI">PROVINSI</option>
                      <option value="NASIONAL">NASIONAL</option>
                    </Select>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Input required type="number" placeholder="Tahun" value={achForm.year} onChange={(e) => setAchForm({ ...achForm, year: e.target.value })} />
                    <Input required placeholder="Penyelenggara *" value={achForm.organizer} onChange={(e) => setAchForm({ ...achForm, organizer: e.target.value })} />
                    <Input required placeholder="Kategori *" value={achForm.category} onChange={(e) => setAchForm({ ...achForm, category: e.target.value })} />
                  </div>
                  <Textarea placeholder="Deskripsi singkat" value={achForm.description} onChange={(e) => setAchForm({ ...achForm, description: e.target.value })} />
                  <Button type="submit" variant="primary">Simpan Prestasi</Button>
                </form>
              </CardContent>
            </Card>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {achievements.map((a) => (
              <Card key={a.id}>
                <CardContent className="p-5 flex justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="gold">{a.level}</Badge>
                      <span className="text-xs font-bold text-slate-500">{a.year}</span>
                    </div>
                    <h3 className="font-heading text-base font-bold">{a.title}</h3>
                    <div className="text-xs text-[#1D4ED8]">{a.recipientName}</div>
                    <div className="text-xs text-slate-500">{a.organizer} • {a.category}</div>
                  </div>
                  {canDelete && (
                    <button type="button" onClick={() => setDeleteAchId(a.id)} className="text-red-500 self-start p-1 cursor-pointer">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteProgId)}
        title="Hapus Program?"
        description="Program ini akan dihapus dari daftar strategis."
        onConfirm={async () => {
          if (!deleteProgId) return;
          const res = await fetch(`/api/admin/programs/${deleteProgId}`, { method: "DELETE" });
          if (res.ok) {
            notify({ type: "success", title: "Program Dihapus" });
            setDeleteProgId(null);
            await load();
          }
        }}
        onCancel={() => setDeleteProgId(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteAchId)}
        title="Hapus Prestasi?"
        description="Catatan prestasi akan dihapus permanen."
        onConfirm={async () => {
          if (!deleteAchId) return;
          const res = await fetch(`/api/admin/achievements/${deleteAchId}`, { method: "DELETE" });
          if (res.ok) {
            notify({ type: "success", title: "Prestasi Dihapus" });
            setDeleteAchId(null);
            await load();
          }
        }}
        onCancel={() => setDeleteAchId(null)}
      />
    </div>
  );
}
