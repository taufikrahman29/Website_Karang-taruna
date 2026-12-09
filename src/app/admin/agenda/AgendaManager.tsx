"use client";

import React, { useEffect, useState } from "react";
import { CalendarDays, Edit3, Plus, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { formatDateID } from "@/lib/utils";

interface AgendaItem {
  id: string;
  title: string;
  description: string;
  scope: string;
  category: string;
  location: string;
  startDate: string;
  status: string;
  maxParticipants: number | null;
  invitationNote: string | null;
  reminderNote: string | null;
  _count: { registrations: number };
  registrations: Array<{
    id: string;
    fullName: string;
    phone: string;
    villageName: string | null;
  }>;
}

const EMPTY_FORM = {
  title: "",
  description: "",
  scope: "KECAMATAN",
  category: "Kegiatan Pemuda",
  location: "",
  startDate: "",
  maxParticipants: "100",
  invitationNote: "",
  reminderNote: "",
};

export function AgendaManager({ canDelete }: { canDelete: boolean }) {
  const { notify } = useToast();
  const [items, setItems] = useState<AgendaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/agendas");
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/agendas")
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
    const url = editingId ? `/api/admin/agendas/${editingId}` : "/api/admin/agendas";
    const method = editingId ? "PUT" : "POST";
    const payload = {
      ...form,
      maxParticipants: form.maxParticipants ? Number(form.maxParticipants) : null,
    };
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      notify({ type: "error", title: "Gagal", description: data.error });
      return;
    }
    notify({
      type: "success",
      title: editingId ? "Agenda Diperbarui" : "Agenda Ditambahkan",
    });
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    await load();
  };

  const handleStatusChange = async (id: string, status: string) => {
    const res = await fetch(`/api/admin/agendas/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify({ type: "success", title: "Status Agenda Diperbarui" });
      await load();
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/admin/agendas/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      notify({ type: "success", title: "Agenda Dihapus" });
      setDeleteId(null);
      await load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            Manajemen Agenda (E-Agenda)
          </h1>
          <p className="text-xs text-slate-500">
            Kelola jadwal kegiatan, undangan, pengingat, dan peserta terdaftar.
          </p>
        </div>
        <Button
          variant="navy"
          onClick={() => {
            setEditingId(null);
            setForm(EMPTY_FORM);
            setShowForm(!showForm);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>{showForm ? "Tutup" : "Buat Agenda Baru"}</span>
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">Nama Kegiatan *</label>
                  <Input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold block mb-1">Lingkup</label>
                    <Select
                      value={form.scope}
                      onChange={(e) => setForm({ ...form, scope: e.target.value })}
                    >
                      <option value="NASIONAL">NASIONAL</option>
                      <option value="DAERAH">DAERAH</option>
                      <option value="KECAMATAN">KECAMATAN</option>
                      <option value="DESA">DESA</option>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">Kuota</label>
                    <Input
                      type="number"
                      value={form.maxParticipants}
                      onChange={(e) => setForm({ ...form, maxParticipants: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">Waktu Mulai *</label>
                  <Input
                    required
                    type="datetime-local"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Lokasi *</label>
                  <Input
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Kategori *</label>
                  <Input
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Deskripsi *</label>
                <Textarea
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">Catatan Undangan</label>
                  <Input
                    value={form.invitationNote}
                    onChange={(e) => setForm({ ...form, invitationNote: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Pengingat Peserta</label>
                  <Input
                    value={form.reminderNote}
                    onChange={(e) => setForm({ ...form, reminderNote: e.target.value })}
                  />
                </div>
              </div>
              <Button type="submit" variant="primary">
                {editingId ? "Simpan Perubahan" : "Simpan Agenda"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : items.length === 0 ? (
        <EmptyState
          title="Belum Ada Agenda"
          description="Tambahkan agenda kegiatan pertama Anda."
          icon={<CalendarDays className="h-6 w-6" />}
        />
      ) : (
        <div className="space-y-4">
          {items.map((a) => (
            <Card key={a.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="gold">{a.scope}</Badge>
                      <Badge variant="blue">{a.status}</Badge>
                      <span className="text-xs text-slate-500">
                        {formatDateID(a.startDate, true)}
                      </span>
                    </div>
                    <h3 className="font-heading text-base font-bold">{a.title}</h3>
                    <p className="text-xs text-slate-500">{a.location}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Select
                      className="h-8 w-36 text-xs"
                      value={a.status}
                      onChange={(e) => handleStatusChange(a.id, e.target.value)}
                    >
                      <option value="UPCOMING">UPCOMING</option>
                      <option value="ONGOING">ONGOING</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </Select>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setExpandedId(expandedId === a.id ? null : a.id)}
                    >
                      <Users className="h-3.5 w-3.5" />
                      <span>{a._count.registrations} Peserta</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingId(a.id);
                        setForm({
                          title: a.title,
                          description: a.description,
                          scope: a.scope,
                          category: a.category,
                          location: a.location,
                          startDate: new Date(a.startDate).toISOString().slice(0, 16),
                          maxParticipants: a.maxParticipants ? String(a.maxParticipants) : "",
                          invitationNote: a.invitationNote ?? "",
                          reminderNote: a.reminderNote ?? "",
                        });
                        setShowForm(true);
                      }}
                    >
                      <Edit3 className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    </Button>
                    {canDelete && (
                      <Button size="sm" variant="danger" onClick={() => setDeleteId(a.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>

                {expandedId === a.id && (
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-bold mb-2">Daftar Peserta Terdaftar:</div>
                    {a.registrations.length === 0 ? (
                      <p className="text-xs text-slate-500">Belum ada pendaftar.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {a.registrations.map((r) => (
                          <div
                            key={r.id}
                            className="rounded-xl bg-slate-50 dark:bg-slate-900 p-2.5 text-xs"
                          >
                            <div className="font-bold">{r.fullName}</div>
                            <div className="text-slate-500">
                              {r.phone} • {r.villageName || "Umum"}
                            </div>
                          </div>
                        ))}
                      </div>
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
        title="Hapus Agenda?"
        description="Agenda dan daftar peserta terkait akan dihapus permanen."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
