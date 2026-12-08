"use client";

import React, { useEffect, useState } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";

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
  history: string | null;
}

export function OfficialsManager({
  isVillageAdmin,
  villageId,
  villages,
  canDelete,
}: {
  isVillageAdmin: boolean;
  villageId: string | null;
  villages: Array<{ id: string; name: string }>;
  canDelete: boolean;
}) {
  const { notify } = useToast();
  const [items, setItems] = useState<OfficialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    position: "",
    division: "",
    level: isVillageAdmin ? "DESA" : "KECAMATAN",
    villageId: villageId ?? "",
    period: "2024–2029",
    orderIndex: 1,
    bio: "",
    history: "",
  });

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/officials");
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `/api/admin/officials/${editingId}` : "/api/admin/officials";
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
    notify({ type: "success", title: editingId ? "Data Pengurus Diperbarui" : "Pengurus Ditambahkan" });
    setShowForm(false);
    setEditingId(null);
    await load();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/admin/officials/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      notify({ type: "success", title: "Data Pengurus Dihapus" });
      setDeleteId(null);
      await load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Manajemen Pengurus (E-Organization)
          </h1>
          <p className="text-xs text-slate-500">
            Kelola database pengurus resmi, jabatan, bidang kerja, periode, dan riwayat organisasi.
          </p>
        </div>
        <Button
          variant="navy"
          onClick={() => {
            setEditingId(null);
            setForm({
              fullName: "",
              position: "",
              division: "",
              level: isVillageAdmin ? "DESA" : "KECAMATAN",
              villageId: villageId ?? "",
              period: "2024–2029",
              orderIndex: 1,
              bio: "",
              history: "",
            });
            setShowForm(!showForm);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>{showForm ? "Tutup" : "Tambah Pengurus"}</span>
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">Nama Lengkap Pengurus *</label>
                  <Input
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Jabatan *</label>
                  <Input
                    required
                    value={form.position}
                    onChange={(e) => setForm({ ...form, position: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Bidang *</label>
                  <Input
                    required
                    value={form.division}
                    onChange={(e) => setForm({ ...form, division: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {!isVillageAdmin && (
                  <div>
                    <label className="text-xs font-semibold block mb-1">Tingkat</label>
                    <Select
                      value={form.level}
                      onChange={(e) => setForm({ ...form, level: e.target.value })}
                    >
                      <option value="KECAMATAN">KECAMATAN</option>
                      <option value="DESA">DESA</option>
                    </Select>
                  </div>
                )}
                {(form.level === "DESA" && !isVillageAdmin) && (
                  <div>
                    <label className="text-xs font-semibold block mb-1">Desa</label>
                    <Select
                      value={form.villageId}
                      onChange={(e) => setForm({ ...form, villageId: e.target.value })}
                    >
                      <option value="">-- Pilih Desa --</option>
                      {villages.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                )}
                <div>
                  <label className="text-xs font-semibold block mb-1">Periode *</label>
                  <Input
                    required
                    value={form.period}
                    onChange={(e) => setForm({ ...form, period: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Urutan Tampil</label>
                  <Input
                    type="number"
                    value={form.orderIndex}
                    onChange={(e) => setForm({ ...form, orderIndex: Number(e.target.value) })}
                  />
                </div>
              </div>

              <Textarea
                placeholder="Tugas pokok / biografi singkat"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="min-h-[70px]"
              />
              <Button type="submit" variant="primary">
                {editingId ? "Simpan Perubahan" : "Simpan Pengurus"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Nama Pengurus</th>
                  <th className="px-4 py-3">Jabatan</th>
                  <th className="px-4 py-3">Bidang</th>
                  <th className="px-4 py-3">Tingkat</th>
                  <th className="px-4 py-3">Periode</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {items.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-bold">{o.fullName}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-[#1D4ED8]">
                      {o.position}
                    </td>
                    <td className="px-4 py-3 text-xs">{o.division}</td>
                    <td className="px-4 py-3">
                      <Badge variant={o.level === "KECAMATAN" ? "navy" : "blue"}>
                        {o.village?.name ?? o.level}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs">{o.period}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(o.id);
                            setForm({
                              fullName: o.fullName,
                              position: o.position,
                              division: o.division,
                              level: o.level,
                              villageId: o.villageId ?? "",
                              period: o.period,
                              orderIndex: o.orderIndex,
                              bio: o.bio ?? "",
                              history: o.history ?? "",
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

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Hapus Data Pengurus?"
        description="Data pengurus yang dipilih akan dihapus dari struktur."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

