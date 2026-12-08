"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

export function PartnershipForm() {
  const { notify } = useToast();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    organizationName: "",
    sector: "SWASTA_BUMN",
    contactPerson: "",
    email: "",
    phone: "",
    website: "",
    cooperationType: "",
    proposalSummary: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/public/partnerships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        notify({ type: "error", title: "Gagal Mengirim", description: data.error });
        return;
      }
      setSubmitted(true);
      notify({
        type: "success",
        title: "Pengajuan Kemitraan Terkirim",
        description: "Tim kami akan meninjau proposal kolaborasi Anda.",
      });
    } catch {
      notify({ type: "error", title: "Gagal terhubung ke server." });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-6 text-center space-y-2">
        <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
        <h3 className="font-heading text-lg font-bold">Pengajuan Diterima</h3>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Proposal kemitraan Anda telah masuk ke modul E-Partnership dan akan ditindaklanjuti oleh pengurus Kecamatan Cikancung.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="text-xs font-semibold block mb-1">Nama Instansi / Perusahaan / Komunitas *</label>
        <Input
          required
          value={form.organizationName}
          onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
          placeholder="Nama resmi mitra"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold block mb-1">Sektor *</label>
          <Select
            value={form.sector}
            onChange={(e) => setForm({ ...form, sector: e.target.value })}
          >
            <option value="PEMERINTAH">Pemerintah</option>
            <option value="SWASTA_BUMN">Swasta / BUMN</option>
            <option value="AKADEMISI">Akademisi / Kampus</option>
            <option value="KOMUNITAS">Komunitas / Lembaga Sosial</option>
            <option value="MEDIA">Media</option>
          </Select>
        </div>
        <div>
          <label className="text-xs font-semibold block mb-1">Penanggung Jawab *</label>
          <Input
            required
            value={form.contactPerson}
            onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
            placeholder="Nama kontak"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold block mb-1">Email Resmi *</label>
          <Input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="kontak@instansi.id"
          />
        </div>
        <div>
          <label className="text-xs font-semibold block mb-1">Telepon / WhatsApp *</label>
          <Input
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="08xxxxxxxxxx"
          />
        </div>
      </div>
      <div>
        <label className="text-xs font-semibold block mb-1">Bentuk Kerja Sama *</label>
        <Input
          required
          value={form.cooperationType}
          onChange={(e) => setForm({ ...form, cooperationType: e.target.value })}
          placeholder="Contoh: Pelatihan Vokasi Pemuda / Program CSR Lingkungan"
        />
      </div>
      <div>
        <label className="text-xs font-semibold block mb-1">Ringkasan Rencana Kolaborasi *</label>
        <Textarea
          required
          value={form.proposalSummary}
          onChange={(e) => setForm({ ...form, proposalSummary: e.target.value })}
          placeholder="Jelaskan ruang lingkup, sasaran, dan rencana waktu kolaborasi..."
        />
      </div>
      <Button type="submit" variant="navy" className="w-full" disabled={loading}>
        {loading ? "Mengirim Pengajuan..." : "Ajukan Kemitraan Strategis"}
      </Button>
    </form>
  );
}

