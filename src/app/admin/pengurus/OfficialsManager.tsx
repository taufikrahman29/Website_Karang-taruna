"use client";

import React, { useEffect, useState } from "react";
import {
  Building2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck2,
  FileText,
  Plus,
  Trash2,
  User,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { FileUploadInput } from "@/components/admin/FileUploadInput";

const DIVISION_CATEGORIES = [
  "Pimpinan Harian",
  "Kesekretariatan",
  "Keuangan dan Transparansi",
  "Bidang Sosial dan Pengabdian",
  "Bidang Pemberdayaan Ekonomi",
  "Bidang Lingkungan dan Kebersihan",
  "Bidang Teknologi dan Humas",
];

interface OfficialItem {
  id: string;
  fullName: string;
  position: string;
  division: string;
  level: "KECAMATAN" | "DESA";
  villageId: string | null;
  village?: { name: string } | null;
  period: string;
  orderIndex: number;
  bio: string | null;
  photoUrl: string | null;
  history: string | null;
  isActive: boolean;
}

interface VillageLeaderItem {
  id: string;
  name: string;
  slug: string;
  code: string | null;
  chairpersonName: string | null;
  chairpersonPhotoUrl: string | null;
  period: string;
  skDocumentUrl: string | null;
  skFileName: string | null;
  isActive: boolean;
}

export function OfficialsManager({
  isVillageAdmin,
  villageId,
  canDelete,
}: {
  isVillageAdmin: boolean;
  villageId: string | null;
  villages: Array<{ id: string; name: string }>;
  canDelete: boolean;
}) {
  const { notify } = useToast();
  const [activeTab, setActiveTab] = useState<"KECAMATAN" | "DESA">(
    isVillageAdmin ? "DESA" : "KECAMATAN"
  );
  const [officials, setOfficials] = useState<OfficialItem[]>([]);
  const [villageItems, setVillageItems] = useState<VillageLeaderItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Kecamatan Official Form State
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    position: "",
    division: DIVISION_CATEGORIES[0],
    period: "2024–2029",
    orderIndex: 1,
    bio: "",
    photoUrl: "",
    isActive: true,
  });

  // Desa Ketua & SK Edit Form State
  const [editingVillage, setEditingVillage] = useState<VillageLeaderItem | null>(
    null
  );
  const [savingVillage, setSavingVillage] = useState(false);

  const fetchInitialPayload = async () => {
    const [offRes, vilRes] = await Promise.all([
      !isVillageAdmin ? fetch("/api/admin/officials") : Promise.resolve(null),
      fetch("/api/admin/villages"),
    ]);
    const nextOfficials: OfficialItem[] =
      offRes && offRes.ok
        ? ((await offRes.json()).items ?? []).filter(
            (o: OfficialItem) => o.level === "KECAMATAN"
          )
        : [];
    let nextVillages: VillageLeaderItem[] = [];
    if (vilRes.ok) {
      const d = await vilRes.json();
      nextVillages =
        isVillageAdmin && villageId
          ? (d.items ?? []).filter((v: VillageLeaderItem) => v.id === villageId)
          : d.items ?? [];
    }
    return { nextOfficials, nextVillages };
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const { nextOfficials, nextVillages } = await fetchInitialPayload();
      if (!isVillageAdmin) setOfficials(nextOfficials);
      setVillageItems(nextVillages);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      !isVillageAdmin ? fetch("/api/admin/officials") : Promise.resolve(null),
      fetch("/api/admin/villages"),
    ])
      .then(async ([offRes, vilRes]) => {
        if (cancelled) return;
        if (offRes && offRes.ok) {
          const offData = await offRes.json();
          if (!cancelled) {
            setOfficials(
              (offData.items ?? []).filter(
                (o: OfficialItem) => o.level === "KECAMATAN"
              )
            );
          }
        }
        if (vilRes.ok) {
          const vilData = await vilRes.json();
          if (!cancelled) {
            setVillageItems(
              isVillageAdmin && villageId
                ? (vilData.items ?? []).filter(
                    (v: VillageLeaderItem) => v.id === villageId
                  )
                : vilData.items ?? []
            );
          }
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isVillageAdmin, villageId]);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      fullName: "",
      position: "",
      division: DIVISION_CATEGORIES[0],
      period: "2024–2029",
      orderIndex: officials.length + 1,
      bio: "",
      photoUrl: "",
      isActive: true,
    });
  };

  const handleSaveKecamatan = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId
      ? `/api/admin/officials/${editingId}`
      : "/api/admin/officials";
    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        level: "KECAMATAN",
        villageId: null,
        photoUrl: form.photoUrl || null,
        bio: form.bio || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify({ type: "error", title: "Gagal Menyimpan", description: data.error });
      return;
    }
    notify({
      type: "success",
      title: editingId ? "Profil Pengurus Diperbarui" : "Pengurus Kecamatan Ditambahkan",
    });
    setShowForm(false);
    resetForm();
    await loadData();
  };

  const handleToggleActive = async (item: OfficialItem) => {
    const res = await fetch(`/api/admin/officials/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !item.isActive }),
    });
    if (res.ok) {
      notify({
        type: "success",
        title: !item.isActive ? "Profil Dipublikasikan" : "Publikasi Dinonaktifkan",
      });
      await loadData();
    }
  };

  const handleDeleteOfficial = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/admin/officials/${deleteId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      notify({ type: "success", title: "Data Pengurus Dihapus" });
      setDeleteId(null);
      await loadData();
    }
  };

  const handleSaveVillageLeader = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVillage) return;
    setSavingVillage(true);
    try {
      const res = await fetch(`/api/admin/villages/${editingVillage.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chairpersonName: editingVillage.chairpersonName?.trim() || null,
          chairpersonPhotoUrl: editingVillage.chairpersonPhotoUrl || null,
          period: editingVillage.period.trim() || "2024–2029",
          skDocumentUrl: editingVillage.skDocumentUrl || null,
          skFileName: editingVillage.skFileName || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify({ type: "error", title: "Gagal Menyimpan", description: data.error });
        return;
      }
      notify({
        type: "success",
        title: "Profil Ketua & SK Desa Diperbarui",
        description: editingVillage.name,
      });
      setEditingVillage(null);
      await loadData();
    } finally {
      setSavingVillage(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            E-Organization • Kepengurusan
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isVillageAdmin
              ? "Kelola profil Ketua Karang Taruna Desa, foto resmi, periode, dan Dokumen SK Kepengurusan (PDF) untuk desa Anda."
              : "Pengelolaan terpisah antara struktur lengkap Pengurus Kecamatan dan profil Ketua + SK PDF untuk tingkat Desa."}
          </p>
        </div>

        {!isVillageAdmin && activeTab === "KECAMATAN" && (
          <Button
            variant="navy"
            onClick={() => {
              if (showForm) {
                setShowForm(false);
                resetForm();
              } else {
                resetForm();
                setShowForm(true);
              }
            }}
          >
            <Plus className="h-4 w-4" />
            <span>{showForm ? "Tutup Form" : "Tambah Pengurus Kecamatan"}</span>
          </Button>
        )}
      </div>

      {/* Separation Tabs for Kecamatan Admins */}
      {!isVillageAdmin && (
        <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("KECAMATAN")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
              activeTab === "KECAMATAN"
                ? "bg-[#071B4D] text-white dark:bg-[#0D6EFD]"
                : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Pengurus Kecamatan ({officials.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("DESA")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
              activeTab === "DESA"
                ? "bg-[#071B4D] text-white dark:bg-[#0D6EFD]"
                : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
            }`}
          >
            <Building2 className="h-4 w-4" />
            <span>Ketua &amp; SK Desa ({villageItems.length})</span>
          </button>
        </div>
      )}

      {/* TAB 1: KECAMATAN OFFICIALS */}
      {activeTab === "KECAMATAN" && !isVillageAdmin && (
        <div className="space-y-6">
          {showForm && (
            <Card className="border-[#0D6EFD]">
              <CardContent className="p-6">
                <form onSubmit={handleSaveKecamatan} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-lg font-bold text-[#071B4D] dark:text-white">
                      {editingId ? "Edit Pengurus Kecamatan" : "Tambah Pengurus Kecamatan"}
                    </h2>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setShowForm(false);
                        resetForm();
                      }}
                    >
                      Batal
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs font-semibold block mb-1">
                        Nama Lengkap Pengurus *
                      </label>
                      <Input
                        required
                        placeholder="Contoh: Ahmad Hidayat"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">
                        Jabatan Resmi *
                      </label>
                      <Input
                        required
                        placeholder="Contoh: Ketua Karang Taruna Kecamatan"
                        value={form.position}
                        onChange={(e) => setForm({ ...form, position: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">
                        Kategori Bidang *
                      </label>
                      <Select
                        value={form.division}
                        onChange={(e) => setForm({ ...form, division: e.target.value })}
                      >
                        {DIVISION_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs font-semibold block mb-1">
                        Periode Kepengurusan *
                      </label>
                      <Input
                        required
                        placeholder="2024–2029"
                        value={form.period}
                        onChange={(e) => setForm({ ...form, period: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">
                        Urutan Tampil
                      </label>
                      <Input
                        type="number"
                        value={form.orderIndex}
                        onChange={(e) =>
                          setForm({ ...form, orderIndex: Number(e.target.value) })
                        }
                      />
                    </div>
                    <div className="flex items-end pb-1.5">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.isActive}
                          onChange={(e) =>
                            setForm({ ...form, isActive: e.target.checked })
                          }
                          className="h-4 w-4 rounded accent-[#0D6EFD]"
                        />
                        <span>Publikasikan di halaman Kepengurusan</span>
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                    <div className="space-y-2">
                      <FileUploadInput
                        folder="avatars"
                        label="Foto Resmi Pengurus (JPG/PNG/WEBP)"
                        accept="image/jpeg,image/png,image/webp"
                        value={form.photoUrl}
                        onUploaded={(res) => setForm({ ...form, photoUrl: res.url })}
                      />
                      {form.photoUrl && (
                        <div className="flex items-center gap-3 pt-1">
                          <img
                            src={form.photoUrl}
                            alt="Preview foto pengurus"
                            className="h-16 w-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setForm({ ...form, photoUrl: "" })}
                          >
                            Hapus Foto
                          </Button>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">
                        Deskripsi Tugas (Opsional)
                      </label>
                      <Textarea
                        placeholder="Ringkasan tugas pokok dan tanggung jawab jabatan..."
                        value={form.bio}
                        onChange={(e) => setForm({ ...form, bio: e.target.value })}
                        className="min-h-[90px]"
                      />
                    </div>
                  </div>

                  <Button type="submit" variant="primary">
                    {editingId ? "Simpan Perubahan" : "Simpan Pengurus Kecamatan"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : officials.length === 0 ? (
            <Card>
              <CardContent className="p-10 text-center space-y-2">
                <Users className="h-8 w-8 mx-auto text-slate-400" />
                <div className="font-heading text-base font-bold text-[#071B4D] dark:text-white">
                  Belum Ada Pengurus Kecamatan
                </div>
                <p className="text-xs text-slate-500">
                  Klik tombol &ldquo;Tambah Pengurus Kecamatan&rdquo; untuk memasukkan data resmi beserta foto pengurus.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Pengurus</th>
                      <th className="px-4 py-3">Jabatan</th>
                      <th className="px-4 py-3">Kategori Bidang</th>
                      <th className="px-4 py-3">Periode</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {officials.map((o) => (
                      <tr key={o.id}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {o.photoUrl ? (
                              <img
                                src={o.photoUrl}
                                alt={o.fullName}
                                className="h-10 w-10 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                              />
                            ) : (
                              <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                                <User className="h-5 w-5 text-slate-400" />
                              </div>
                            )}
                            <span className="font-bold text-slate-900 dark:text-white">
                              {o.fullName}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs font-semibold text-[#0D6EFD] dark:text-[#38BDF8]">
                          {o.position}
                        </td>
                        <td className="px-4 py-3 text-xs">{o.division}</td>
                        <td className="px-4 py-3 text-xs">{o.period}</td>
                        <td className="px-4 py-3">
                          <Badge variant={o.isActive ? "green" : "slate"}>
                            {o.isActive ? "Dipublikasikan" : "Nonaktif"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleActive(o)}
                              title={o.isActive ? "Nonaktifkan publikasi" : "Publikasikan"}
                              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              {o.isActive ? (
                                <Eye className="h-4 w-4 text-emerald-600" />
                              ) : (
                                <EyeOff className="h-4 w-4 text-slate-400" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(o.id);
                                setForm({
                                  fullName: o.fullName,
                                  position: o.position,
                                  division: DIVISION_CATEGORIES.includes(o.division)
                                    ? o.division
                                    : DIVISION_CATEGORIES[0],
                                  period: o.period,
                                  orderIndex: o.orderIndex,
                                  bio: o.bio ?? "",
                                  photoUrl: o.photoUrl ?? "",
                                  isActive: o.isActive,
                                });
                                setShowForm(true);
                              }}
                              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Edit3 className="h-4 w-4 text-[#0D6EFD]" />
                            </button>
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => setDeleteId(o.id)}
                                className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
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
        </div>
      )}

      {/* TAB 2: DESA LEADERS & SK PDF */}
      {activeTab === "DESA" && (
        <div className="space-y-6">
          {editingVillage && (
            <Card className="border-[#0D6EFD]">
              <CardContent className="p-6">
                <form onSubmit={handleSaveVillageLeader} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-heading text-lg font-bold text-[#071B4D] dark:text-white">
                        Profil Ketua &amp; SK Kepengurusan — {editingVillage.name}
                      </h2>
                      <p className="text-xs text-slate-500">
                        Untuk tingkat desa, publikasi hanya menampilkan Ketua Karang Taruna Desa beserta dokumen SK PDF.
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditingVillage(null)}
                    >
                      Batal
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold block mb-1">
                        Nama Lengkap Ketua Karang Taruna Desa
                      </label>
                      <Input
                        placeholder="Masukkan nama lengkap ketua resmi"
                        value={editingVillage.chairpersonName ?? ""}
                        onChange={(e) =>
                          setEditingVillage({
                            ...editingVillage,
                            chairpersonName: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">
                        Periode Kepengurusan *
                      </label>
                      <Input
                        required
                        placeholder="2024–2029"
                        value={editingVillage.period}
                        onChange={(e) =>
                          setEditingVillage({
                            ...editingVillage,
                            period: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                    <div className="space-y-2">
                      <FileUploadInput
                        folder="avatars"
                        label="Foto Ketua Karang Taruna Desa (JPG/PNG/WEBP)"
                        accept="image/jpeg,image/png,image/webp"
                        value={editingVillage.chairpersonPhotoUrl ?? ""}
                        onUploaded={(res) =>
                          setEditingVillage({
                            ...editingVillage,
                            chairpersonPhotoUrl: res.url,
                          })
                        }
                      />
                      {editingVillage.chairpersonPhotoUrl && (
                        <div className="flex items-center gap-3 pt-1">
                          <img
                            src={editingVillage.chairpersonPhotoUrl}
                            alt="Preview foto ketua"
                            className="h-16 w-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setEditingVillage({
                                ...editingVillage,
                                chairpersonPhotoUrl: null,
                              })
                            }
                          >
                            Hapus Foto Ketua
                          </Button>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <FileUploadInput
                        folder="sk"
                        label="Dokumen SK Kepengurusan (PDF)"
                        accept="application/pdf,.pdf"
                        value={editingVillage.skFileName ?? editingVillage.skDocumentUrl ?? ""}
                        onUploaded={(res) =>
                          setEditingVillage({
                            ...editingVillage,
                            skDocumentUrl: res.url,
                            skFileName: res.fileName,
                          })
                        }
                      />
                      {editingVillage.skDocumentUrl && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <a
                            href={editingVillage.skDocumentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#071B4D] px-3 py-1.5 text-xs font-bold text-white"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Pratinjau SK</span>
                          </a>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setEditingVillage({
                                ...editingVillage,
                                skDocumentUrl: null,
                                skFileName: null,
                              })
                            }
                          >
                            Hapus SK Lama
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  <Button type="submit" variant="primary" disabled={savingVillage}>
                    {savingVillage ? "Menyimpan..." : "Simpan Profil Ketua & SK"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {villageItems.map((v) => (
                <Card key={v.id} className="overflow-hidden">
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start gap-3">
                      {v.chairpersonPhotoUrl ? (
                        <img
                          src={v.chairpersonPhotoUrl}
                          alt={v.chairpersonName ?? v.name}
                          className="h-14 w-14 rounded-2xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                        />
                      ) : (
                        <div className="h-14 w-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                          <User className="h-6 w-6 text-slate-400" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <Badge variant="blue">{v.name}</Badge>
                        <div className="font-heading text-base font-bold text-[#071B4D] dark:text-white mt-1 truncate">
                          {v.chairpersonName || (
                            <span className="italic text-slate-400 font-normal text-sm">
                              Ketua belum diisi
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Ketua Karang Taruna Desa • {v.period}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3 flex items-center justify-between gap-2 text-xs">
                      {v.skDocumentUrl ? (
                        <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold truncate">
                          <FileCheck2 className="h-4 w-4 shrink-0" />
                          <span className="truncate">{v.skFileName || "SK.pdf"}</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <FileText className="h-4 w-4 shrink-0" />
                          <span>SK belum diunggah</span>
                        </div>
                      )}
                      {v.skDocumentUrl && (
                        <a
                          href={v.skDocumentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#0D6EFD] font-bold hover:underline shrink-0"
                        >
                          Lihat
                        </a>
                      )}
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={() => setEditingVillage(v)}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Kelola Ketua &amp; SK PDF</span>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Hapus Data Pengurus?"
        description="Data pengurus kecamatan yang dipilih akan dihapus permanen dari struktur."
        onConfirm={handleDeleteOfficial}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
