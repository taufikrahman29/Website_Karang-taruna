"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

export function AgendaRegisterForm({
  agendaId,
  disabled = false,
}: {
  agendaId: string;
  disabled?: boolean;
}) {
  const { notify } = useToast();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    organization: "",
    villageName: "",
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/public/agenda-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agendaId, ...form }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify({ type: "error", title: "Pendaftaran Gagal", description: data.error });
        return;
      }
      setSuccess(true);
      notify({
        type: "success",
        title: "Pendaftaran Berhasil",
        description: "Data kehadiran Anda telah tercatat di E-Agenda.",
      });
    } catch {
      notify({
        type: "error",
        title: "Terjadi Kesalahan",
        description: "Tidak dapat terhubung ke server.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-6 text-center space-y-2">
        <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
        <h3 className="font-heading text-lg font-bold text-emerald-900 dark:text-emerald-200">
          Pendaftaran Terkonfirmasi
        </h3>
        <p className="text-xs text-emerald-700 dark:text-emerald-300">
          Terima kasih telah mendaftar. Silakan simpan jadwal kegiatan dan hadir tepat waktu.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="text-xs font-semibold block mb-1">Nama Lengkap *</label>
        <Input
          required
          value={form.fullName}
          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          placeholder="Nama lengkap peserta"
          disabled={disabled}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold block mb-1">Email *</label>
          <Input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="email@contoh.com"
            disabled={disabled}
          />
        </div>
        <div>
          <label className="text-xs font-semibold block mb-1">No. WhatsApp *</label>
          <Input
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="08xxxxxxxxxx"
            disabled={disabled}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold block mb-1">Asal Desa</label>
          <Input
            value={form.villageName}
            onChange={(e) => setForm({ ...form, villageName: e.target.value })}
            placeholder="Contoh: Desa Cikancung"
            disabled={disabled}
          />
        </div>
        <div>
          <label className="text-xs font-semibold block mb-1">Instansi / Unit</label>
          <Input
            value={form.organization}
            onChange={(e) => setForm({ ...form, organization: e.target.value })}
            placeholder="Karang Taruna Unit / Komunitas"
            disabled={disabled}
          />
        </div>
      </div>
      <div>
        <label className="text-xs font-semibold block mb-1">Catatan (Opsional)</label>
        <Textarea
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          placeholder="Pertanyaan atau kebutuhan khusus"
          className="min-h-[70px]"
          disabled={disabled}
        />
      </div>
      <Button
        type="submit"
        variant="navy"
        className="w-full"
        disabled={loading || disabled}
      >
        {loading ? "Mendaftarkan..." : disabled ? "Pendaftaran Ditutup" : "Daftar Peserta Kegiatan"}
      </Button>
    </form>
  );
}

