"use client";

import React, { useEffect, useState } from "react";
import { CreditCard, Download, Edit3, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { exportToCsv } from "@/lib/export-utils";

interface MemberItem {
  id: string;
  memberNumber: string;
  fullName: string;
  email: string;
  phone: string;
  address: string | null;
  status: string;
  skills: string | null;
  interests: string | null;
  villageId: string;
  village: { name: string };
}

export function MembersManager({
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
  const [items, setItems] = useState<MemberItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    villageId: villageId ?? villages[0]?.id ?? "",
    skills: "",
    interests: "",
    status: "ACTIVE",
  });

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/members");
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/members")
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
      fullName: "",
      email: "",
      phone: "",
      address: "",
      villageId: villageId ?? villages[0]?.id ?? "",
      skills: "",
      interests: "",
      status: "ACTIVE",
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `/api/admin/members/${editingId}` : "/api/admin/members";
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
      title: editingId ? "Data Anggota Diperbarui" : "Anggota Ditambahkan",
    });
    setShowForm(false);
    setEditingId(null);
    resetForm();
    await load();
  };

  const handleStatusChange = async (id: string, status: string) => {
    const res = await fetch(`/api/admin/members/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify({ type: "success", title: "Status Keanggotaan Diperbarui" });
      await load();
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/admin/members/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      notify({ type: "success", title: "Data Anggota Dihapus" });
      setDeleteId(null);
      await load();
    }
  };

  const filtered = items.filter((m) => {
    if (statusFilter !== "ALL" && m.status !== statusFilter) return false;
    if (
      q &&
      !m.fullName.toLowerCase().includes(q.toLowerCase()) &&
      !m.memberNumber.toLowerCase().includes(q.toLowerCase())
    )
      return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Data Anggota (E-Membership)
          </h1>
          <p className="text-xs text-slate-500">
            Verifikasi pendaftaran, edit data, status keanggotaan, ekspor CSV, dan kartu QR digital.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() =>
              exportToCsv(
                "data-anggota-kt-cikancung.csv",
                ["Nomor Anggota", "Nama", "Desa", "Email", "Telepon", "Status"],
                filtered.map((m) => [
                  m.memberNumber,
                  m.fullName,
                  m.village.name,
                  m.email,
                  m.phone,
                  m.status,
                ])
              )
            }
          >
            <Download className="h-4 w-4" />
            <span>Ekspor CSV</span>
          </Button>
          <Button
            variant="navy"
            onClick={() => {
              setEditingId(null);
              resetForm();
              setShowForm(!showForm);
            }}
          >
            <Plus className="h-4 w-4" />
            <span>{showForm ? "Tutup" : "Tambah Anggota"}</span>
          </Button>
        </div>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Input required placeholder="Nama Lengkap *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                <Input required type="email" disabled={Boolean(editingId)} placeholder="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <Input required placeholder="No. WhatsApp *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                {!isVillageAdmin && !editingId && (
                  <Select value={form.villageId} onChange={(e) => setForm({ ...form, villageId: e.target.value })}>
                    {villages.map((v) => (
                      <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                  </Select>
                )}
                <Input placeholder="Alamat" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                <Input placeholder="Keahlian / Kompetensi" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
                <Input placeholder="Minat Program" value={form.interests} onChange={(e) => setForm({ ...form, interests: e.target.value })} />
              </div>
              <Button type="submit" variant="primary">
                {editingId ? "Simpan Perubahan" : "Simpan Anggota"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau nomor anggota..." className="pl-9" />
        </div>
        <Select className="w-44" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="ALL">Semua Status</option>
          <option value="PENDING">PENDING</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="SUSPENDED">SUSPENDED</option>
          <option value="ALUMNI">ALUMNI</option>
        </Select>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : filtered.length === 0 ? (
        <EmptyState title="Tidak Ada Anggota" description="Belum ada anggota yang sesuai dengan filter." />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">No. Anggota</th>
                  <th className="px-4 py-3">Nama</th>
                  <th className="px-4 py-3">Desa</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filtered.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#071B4D] dark:text-[#38BDF8]">
                      {m.memberNumber}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold">{m.fullName}</div>
                      <div className="text-xs text-slate-500">{m.phone}</div>
                    </td>
                    <td className="px-4 py-3 text-xs">{m.village.name}</td>
                    <td className="px-4 py-3">
                      <Select
                        className="h-8 w-32 text-xs"
                        value={m.status}
                        onChange={(e) => handleStatusChange(m.id, e.target.value)}
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="SUSPENDED">SUSPENDED</option>
                        <option value="ALUMNI">ALUMNI</option>
                      </Select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <a
                          href={`/anggota/kartu/${m.id}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <CreditCard className="h-3.5 w-3.5 text-[#1D4ED8]" />
                          <span>Kartu QR</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(m.id);
                            setForm({
                              fullName: m.fullName,
                              email: m.email,
                              phone: m.phone,
                              address: m.address ?? "",
                              villageId: m.villageId,
                              skills: m.skills ?? "",
                              interests: m.interests ?? "",
                              status: m.status,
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
                            onClick={() => setDeleteId(m.id)}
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
        title="Hapus Data Anggota?"
        description="Data keanggotaan dan kartu digitalnya akan dihapus permanen."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
