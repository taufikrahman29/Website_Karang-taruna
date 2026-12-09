"use client";

import React, { useEffect, useState } from "react";
import { Edit3, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";

interface PartnerItem {
  id: string;
  organizationName: string;
  sector: string;
  contactPerson: string;
  email: string;
  phone: string;
  cooperationType: string;
  proposalSummary: string;
  collaborationHistory: string | null;
  status: string;
  isFeatured: boolean;
}

const EMPTY_FORM = {
  organizationName: "",
  sector: "SWASTA_BUMN",
  contactPerson: "",
  email: "",
  phone: "",
  cooperationType: "",
  proposalSummary: "",
  collaborationHistory: "",
  status: "AKTIF",
  isFeatured: false,
};

export function PartnershipsManager({
  canWrite,
  canDelete,
}: {
  canWrite: boolean;
  canDelete: boolean;
}) {
  const { notify } = useToast();
  const [items, setItems] = useState<PartnerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/partnerships");
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/partnerships")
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
    const url = editingId ? `/api/admin/partnerships/${editingId}` : "/api/admin/partnerships";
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
      title: editingId ? "Data Mitra Diperbarui" : "Mitra Ditambahkan",
    });
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    await load();
  };

  const handleStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/admin/partnerships/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify({ type: "success", title: "Status Kemitraan Diperbarui" });
      await load();
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/admin/partnerships/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      notify({ type: "success", title: "Mitra Dihapus" });
      setDeleteId(null);
      await load();
    }
  };

  const filtered = items.filter((p) =>
    p.organizationName.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Kemitraan Strategis (E-Partnership)
          </h1>
          <p className="text-xs text-slate-500">
            Kelola permohonan kerja sama, database mitra, dan riwayat kolaborasi.
          </p>
        </div>
        {canWrite && (
          <Button
            variant="navy"
            onClick={() => {
              setEditingId(null);
              setForm(EMPTY_FORM);
              setShowForm(!showForm);
            }}
          >
            <Plus className="h-4 w-4" />
            <span>{showForm ? "Tutup" : "Tambah Mitra"}</span>
          </Button>
        )}
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Input required placeholder="Nama Mitra *" value={form.organizationName} onChange={(e) => setForm({ ...form, organizationName: e.target.value })} />
                <Select value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })}>
                  <option value="PEMERINTAH">PEMERINTAH</option>
                  <option value="SWASTA_BUMN">SWASTA_BUMN</option>
                  <option value="AKADEMISI">AKADEMISI</option>
                  <option value="KOMUNITAS">KOMUNITAS</option>
                  <option value="MEDIA">MEDIA</option>
                </Select>
                <Input required placeholder="Bentuk Kerja Sama *" value={form.cooperationType} onChange={(e) => setForm({ ...form, cooperationType: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Input required placeholder="Narahubung *" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
                <Input required type="email" placeholder="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <Input required placeholder="Telepon *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <Textarea required placeholder="Ringkasan kolaborasi *" value={form.proposalSummary} onChange={(e) => setForm({ ...form, proposalSummary: e.target.value })} />
              <Textarea placeholder="Riwayat kolaborasi / catatan pelaksanaan" value={form.collaborationHistory} onChange={(e) => setForm({ ...form, collaborationHistory: e.target.value })} />
              <Button type="submit" variant="primary">
                {editingId ? "Simpan Perubahan" : "Simpan Mitra"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="relative max-w-sm">
        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama mitra..." className="pl-9" />
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : filtered.length === 0 ? (
        <EmptyState title="Belum Ada Mitra" description="Belum ada data mitra yang sesuai pencarian." />
      ) : (
        <div className="space-y-4">
          {filtered.map((p) => (
            <Card key={p.id}>
              <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="navy">{p.sector}</Badge>
                    <Badge variant={p.status === "AKTIF" ? "green" : "amber"}>{p.status}</Badge>
                  </div>
                  <h3 className="font-heading text-base font-bold">{p.organizationName}</h3>
                  <div className="text-xs font-semibold text-[#1D4ED8]">{p.cooperationType}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{p.proposalSummary}</p>
                </div>

                {canWrite && (
                  <div className="flex items-center gap-2 shrink-0">
                    <Select className="h-8 w-36 text-xs" value={p.status} onChange={(e) => handleStatus(p.id, e.target.value)}>
                      <option value="PENGAJUAN">PENGAJUAN</option>
                      <option value="REVIEW">REVIEW</option>
                      <option value="AKTIF">AKTIF</option>
                      <option value="SELESAI">SELESAI</option>
                      <option value="DITOLAK">DITOLAK</option>
                    </Select>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(p.id);
                        setForm({
                          organizationName: p.organizationName,
                          sector: p.sector,
                          contactPerson: p.contactPerson,
                          email: p.email,
                          phone: p.phone,
                          cooperationType: p.cooperationType,
                          proposalSummary: p.proposalSummary,
                          collaborationHistory: p.collaborationHistory ?? "",
                          status: p.status,
                          isFeatured: p.isFeatured,
                        });
                        setShowForm(true);
                      }}
                      className="p-1.5 text-[#1D4ED8] cursor-pointer"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    {canDelete && (
                      <button type="button" onClick={() => setDeleteId(p.id)} className="p-1.5 text-red-500 cursor-pointer">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Hapus Data Mitra?"
        description="Data kemitraan ini akan dihapus permanen."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
