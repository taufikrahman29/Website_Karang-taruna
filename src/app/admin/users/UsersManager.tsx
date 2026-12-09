"use client";

import React, { useEffect, useState } from "react";
import { KeyRound, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";

interface UserItem {
  id: string;
  name: string;
  email: string;
  role: string;
  villageId: string | null;
  village?: { name: string } | null;
  isActive: boolean;
}

export function UsersManager({
  isSuperAdmin,
  canDelete,
  villages,
}: {
  isSuperAdmin: boolean;
  canDelete: boolean;
  villages: Array<{ id: string; name: string }>;
}) {
  const { notify } = useToast();
  const [items, setItems] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [resetId, setResetId] = useState<string | null>(null);
  const [newPass, setNewPass] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "ADMIN_DESA",
    villageId: villages[0]?.id ?? "",
  });

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/users");
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/users")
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

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      notify({ type: "error", title: "Gagal", description: data.error });
      return;
    }
    notify({ type: "success", title: "Akun Pengguna Dibuat" });
    setShowAdd(false);
    setForm({ name: "", email: "", password: "", role: "ADMIN_DESA", villageId: villages[0]?.id ?? "" });
    await load();
  };

  const toggleActive = async (u: UserItem) => {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    if (res.ok) {
      notify({ type: "success", title: "Status Akun Diperbarui" });
      await load();
    } else {
      const d = await res.json();
      notify({ type: "error", title: "Ditolak", description: d.error });
    }
  };

  const changeRole = async (u: UserItem, role: string) => {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        role,
        villageId: role === "ADMIN_DESA" ? u.villageId || villages[0]?.id : null,
      }),
    });
    if (res.ok) {
      notify({ type: "success", title: "Peran Pengguna Diperbarui" });
      await load();
    } else {
      const d = await res.json();
      notify({ type: "error", title: "Ditolak", description: d.error });
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetId) return;
    const res = await fetch(`/api/admin/users/${resetId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: newPass }),
    });
    const d = await res.json();
    if (res.ok) {
      notify({ type: "success", title: "Kata Sandi Diperbarui" });
      setResetId(null);
      setNewPass("");
    } else {
      notify({ type: "error", title: "Gagal", description: d.error });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/admin/users/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      notify({ type: "success", title: "Akun Dihapus" });
      setDeleteId(null);
      await load();
    } else {
      const d = await res.json();
      notify({ type: "error", title: "Gagal", description: d.error });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
            User Management & Role-Based Access Control
          </h1>
          <p className="text-xs text-slate-500">
            Kelola akun pengurus, penetapan peran, isolasi Admin Desa, serta reset kata sandi.
          </p>
        </div>
        <Button variant="navy" onClick={() => setShowAdd(!showAdd)}>
          <Plus className="h-4 w-4" />
          <span>Tambah Pengguna</span>
        </Button>
      </div>

      {showAdd && (
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Input required placeholder="Nama Lengkap *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input required type="email" placeholder="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <Input required type="password" placeholder="Kata Sandi (min 8 karakter) *" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {isSuperAdmin && <option value="SUPER_ADMIN">SUPER_ADMIN</option>}
                <option value="ADMIN_KECAMATAN">ADMIN_KECAMATAN</option>
                <option value="SEKRETARIAT">SEKRETARIAT</option>
                <option value="ADMIN_DESA">ADMIN_DESA</option>
                <option value="HUMAS">HUMAS</option>
                <option value="BENDAHARA">BENDAHARA</option>
              </Select>
              {form.role === "ADMIN_DESA" && (
                <Select value={form.villageId} onChange={(e) => setForm({ ...form, villageId: e.target.value })}>
                  {villages.map((v) => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </Select>
              )}
              <Button type="submit" variant="primary">Buat Akun</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {resetId && (
        <Card className="border-[#1D4ED8]">
          <CardContent className="p-5">
            <form onSubmit={handleResetPassword} className="flex flex-wrap items-center gap-3">
              <Input
                required
                type="password"
                minLength={8}
                placeholder="Kata sandi baru (minimal 8 karakter)"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                className="max-w-xs"
              />
              <Button type="submit" variant="primary" size="sm">Simpan Sandi Baru</Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setResetId(null)}>Batal</Button>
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
                  <th className="px-4 py-3">Nama</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Peran (Role)</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {items.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-bold">{u.name}</td>
                    <td className="px-4 py-3 text-xs">{u.email}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Select
                          className="h-8 w-40 text-xs"
                          value={u.role}
                          onChange={(e) => changeRole(u, e.target.value)}
                        >
                          {isSuperAdmin && <option value="SUPER_ADMIN">SUPER_ADMIN</option>}
                          <option value="ADMIN_KECAMATAN">ADMIN_KECAMATAN</option>
                          <option value="SEKRETARIAT">SEKRETARIAT</option>
                          <option value="ADMIN_DESA">ADMIN_DESA</option>
                          <option value="HUMAS">HUMAS</option>
                          <option value="BENDAHARA">BENDAHARA</option>
                        </Select>
                        {u.village && (
                          <span className="text-xs text-slate-500">{u.village.name}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleActive(u)}
                        className="cursor-pointer"
                      >
                        <Badge variant={u.isActive ? "green" : "red"}>
                          {u.isActive ? "AKTIF" : "NONAKTIF"}
                        </Badge>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setResetId(u.id);
                            setNewPass("");
                          }}
                          title="Reset Kata Sandi"
                          className="p-1.5 text-[#1D4ED8] cursor-pointer"
                        >
                          <KeyRound className="h-4 w-4" />
                        </button>
                        {canDelete && (
                          <button type="button" onClick={() => setDeleteId(u.id)} className="text-red-500 p-1.5 cursor-pointer">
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
        title="Hapus Akun Pengguna?"
        description="Pengguna tidak akan dapat masuk ke Dashboard Admin."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
