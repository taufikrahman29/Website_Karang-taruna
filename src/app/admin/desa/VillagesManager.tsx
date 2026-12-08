"use client";

import React, { useEffect, useState } from "react";
import { Edit3, ExternalLink, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";

interface VillageItem {
  id: string;
  name: string;
  slug: string;
  code: string | null;
  chairpersonName: string | null;
  chairpersonPhone: string | null;
  email: string | null;
  address: string | null;
  period: string;
  profile: string | null;
  vision: string | null;
  mission: string | null;
  _count: { officials: number; members: number; reports: number };
}

export function VillagesManager({
  isVillageAdmin,
  canDelete,
  canWrite,
}: {
  isVillageAdmin: boolean;
  canDelete: boolean;
  canWrite: boolean;
}) {
  const { notify } = useToast();
  const [items, setItems] = useState<VillageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<VillageItem | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newForm, setNewForm] = useState({ name: "", code: "", period: "2024–2029", profile: "" });

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/villages");
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = await fetch(`/api/admin/villages/${editing.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editing.name,
        code: editing.code,
        chairpersonName: editing.chairpersonName,
        chairpersonPhone: editing.chairpersonPhone,
        email: editing.email,
        address: editing.address,
        period: editing.period,
        profile: editing.profile,
        vision: editing.vision,
        mission: editing.mission,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify({ type: "error", title: "Gagal", description: data.error });
      return;
    }
    notify({ type: "success", title: "Profil Desa Diperbarui" });
    setEditing(null);
    await load();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/villages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newForm),
    });
    const data = await res.json();
    if (!res.ok) {
      notify({ type: "error", title: "Gagal", description: data.error });
      return;
    }
    notify({ type: "success", title: "Karang Taruna Desa Ditambahkan" });
    setShowAdd(false);
    setNewForm({ name: "", code: "", period: "2024–2029", profile: "" });
    await load();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/admin/villages/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      notify({ type: "success", title: "Desa Dihapus" });
      setDeleteId(null);
      await load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Manajemen Karang Taruna Desa
          </h1>
          <p className="text-xs text-slate-500">
            {isVillageAdmin
              ? "Anda masuk sebagai Admin Desa dan hanya dapat memperbarui profil desa Anda sendiri."
              : "Kelola daftar desa, ketua resmi, kontak, visi, misi, dan profil organisasi tingkat desa."}
          </p>
        </div>
        {!isVillageAdmin && canWrite && (
          <Button variant="navy" onClick={() => setShowAdd(!showAdd)}>
            <Plus className="h-4 w-4" />
            <span>Tambah Desa</span>
          </Button>
        )}
      </div>

      {showAdd && (
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Input required placeholder="Nama Desa (misal: Desa Baru)" value={newForm.name} onChange={(e) => setNewForm({ ...newForm, name: e.target.value })} />
                <Input placeholder="Kode (misal: KT-DS-10)" value={newForm.code} onChange={(e) => setNewForm({ ...newForm, code: e.target.value })} />
                <Input placeholder="Periode" value={newForm.period} onChange={(e) => setNewForm({ ...newForm, period: e.target.value })} />
              </div>
              <Textarea placeholder="Profil singkat" value={newForm.profile} onChange={(e) => setNewForm({ ...newForm, profile: e.target.value })} />
              <Button type="submit" variant="primary">Simpan Desa</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {editing && (
        <Card className="border-[#1D4ED8]">
          <CardContent className="p-6">
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-bold">Edit {editing.name}</h2>
                <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(null)}>Batal</Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold block mb-1">Nama Desa</label>
                  <Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Nama Ketua Resmi</label>
                  <Input value={editing.chairpersonName ?? ""} onChange={(e) => setEditing({ ...editing, chairpersonName: e.target.value })} placeholder="Isi nama ketua resmi" />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Periode Kepengurusan</label>
                  <Input value={editing.period} onChange={(e) => setEditing({ ...editing, period: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold block mb-1">Kontak Telepon/WA</label>
                  <Input value={editing.chairpersonPhone ?? ""} onChange={(e) => setEditing({ ...editing, chairpersonPhone: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Email Desa</label>
                  <Input value={editing.email ?? ""} onChange={(e) => setEditing({ ...editing, email: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Alamat Sekretariat</label>
                  <Input value={editing.address ?? ""} onChange={(e) => setEditing({ ...editing, address: e.target.value })} />
                </div>
              </div>
              <Textarea value={editing.profile ?? ""} onChange={(e) => setEditing({ ...editing, profile: e.target.value })} placeholder="Profil organisasi desa" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Textarea value={editing.vision ?? ""} onChange={(e) => setEditing({ ...editing, vision: e.target.value })} placeholder="Visi desa" />
                <Textarea value={editing.mission ?? ""} onChange={(e) => setEditing({ ...editing, mission: e.target.value })} placeholder="Misi desa" />
              </div>
              <Button type="submit" variant="primary">Simpan Perubahan Desa</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((v) => (
            <Card key={v.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="navy">{v.code || "DESA"}</Badge>
                  <span className="text-xs text-slate-500">{v.period}</span>
                </div>
                <h3 className="font-heading text-lg font-bold">{v.name}</h3>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  Ketua: {v.chairpersonName || <span className="italic text-slate-400">Belum diisi</span>}
                </div>
                <div className="text-xs text-slate-500">
                  {v._count.officials} pengurus • {v._count.members} anggota • {v._count.reports} laporan
                </div>
                <div className="flex items-center gap-2 pt-2">
                  {canWrite && (
                    <Button size="sm" variant="outline" onClick={() => setEditing(v)}>
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Kelola</span>
                    </Button>
                  )}
                  <a
                    href={`/desa/${v.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline ml-auto"
                  >
                    <span>Lihat Publik</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  {!isVillageAdmin && canDelete && (
                    <button type="button" onClick={() => setDeleteId(v.id)} className="p-1.5 text-red-500 cursor-pointer">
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
        title="Hapus Data Desa?"
        description="Seluruh data pengurus dan anggota terkait desa ini dapat terdampak."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

