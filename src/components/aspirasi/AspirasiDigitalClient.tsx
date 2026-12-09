"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  CheckCircle2,
  Clock,
  Copy,
  FileUp,
  MessageCircle,
  MessageSquare,
  RefreshCw,
  Search,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { buildAspirationWhatsappUrl } from "@/lib/aspirations";

interface AspirasiDigitalClientProps {
  whatsappNumber: string;
  categories: string[];
  villages: Array<{ id: string; name: string }>;
}

export function AspirasiDigitalClient({
  whatsappNumber,
  categories,
  villages,
}: AspirasiDigitalClientProps) {
  const { notify } = useToast();
  const formSectionRef = useRef<HTMLDivElement>(null);

  // WhatsApp Quick Compose state
  const [showWaModal, setShowWaModal] = useState(false);
  const [waForm, setWaForm] = useState({
    name: "",
    village: villages[0]?.name ?? "",
    category: categories[0] ?? "Kepemudaan dan Organisasi",
    message: "",
  });

  // Website Aspiration Form state
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<string | null>(null);
  const [captcha, setCaptcha] = useState({ a: 3, b: 4 });
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [form, setForm] = useState({
    isAnonymous: false,
    isPublic: false,
    senderName: "",
    villageName: villages[0]?.name ?? "Desa Cikancung",
    senderPhone: "",
    senderEmail: "",
    category: categories[0] ?? "Kepemudaan dan Organisasi",
    subject: "",
    message: "",
    attachmentUrl: "",
    attachmentName: "",
  });

  const refreshCaptcha = () => {
    setCaptcha({
      a: Math.floor(Math.random() * 8) + 2,
      b: Math.floor(Math.random() * 8) + 1,
    });
    setCaptchaAnswer("");
  };

  useEffect(() => {
    const t = setTimeout(() => {
      setCaptcha({
        a: Math.floor(Math.random() * 8) + 2,
        b: Math.floor(Math.random() * 8) + 1,
      });
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const hasWaConfigured = Boolean(whatsappNumber && whatsappNumber.replace(/\D/g, "").length >= 8);

  const handleOpenWhatsAppDirect = () => {
    if (!hasWaConfigured) {
      notify({
        type: "info",
        title: "Nomor WhatsApp Belum Dikonfigurasi",
        description:
          "Pengurus belum mengatur nomor WhatsApp resmi di Dashboard Admin. Silakan gunakan Formulir Aspirasi Online.",
      });
      return;
    }
    setShowWaModal(true);
  };

  const waTargetUrl = buildAspirationWhatsappUrl({
    phone: whatsappNumber,
    name: waForm.name,
    village: waForm.village,
    category: waForm.category,
    message: waForm.message,
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/public/aspirations/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        notify({ type: "error", title: "Unggah Gagal", description: data.error });
        return;
      }
      setForm((prev) => ({
        ...prev,
        attachmentUrl: data.url,
        attachmentName: data.fileName,
      }));
      notify({
        type: "success",
        title: "Lampiran Terunggah",
        description: data.fileName,
      });
    } catch {
      notify({ type: "error", title: "Gagal mengunggah lampiran." });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/public/aspirations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          honeypot,
          captchaA: captcha.a,
          captchaB: captcha.b,
          captchaAnswer: Number(captchaAnswer),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify({ type: "error", title: "Gagal Mengirim", description: data.error });
        refreshCaptcha();
        return;
      }
      setCreatedTicket(data.ticketNumber);
      notify({
        type: "success",
        title: "Aspirasi Berhasil Dikirim",
        description: `Kode Tracking Anda: ${data.ticketNumber}`,
      });
      refreshCaptcha();
    } catch {
      notify({ type: "error", title: "Tidak dapat terhubung ke server." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-14">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071B4D] via-[#1D4ED8] to-[#0EA5E9] text-white">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#FFFFFF_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-4 py-1.5 text-xs font-bold tracking-wide text-[#F4B400]">
                <span>ASPIRASI DIGITAL • &quot;Suara Anda, Perubahan Bersama.&quot;</span>
              </div>
              <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Sampaikan Aspirasi Anda
              </h1>
              <p className="text-sm sm:text-lg text-slate-100 leading-relaxed max-w-2xl">
                Setiap suara memiliki arti. Mari bersama membangun lingkungan yang lebih baik melalui aspirasi, kritik, dan saran.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  type="button"
                  variant="sky"
                  size="lg"
                  onClick={() =>
                    formSectionRef.current?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Isi Formulir Aspirasi</span>
                </Button>
                <Link
                  href="/aspirasi/tracking"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
                >
                  <Search className="h-4 w-4" />
                  <span>Lacak Tiket Aspirasi</span>
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5">
              <img
                src="/images/aspirasi-illustration.svg"
                alt="Ilustrasi Aspirasi Digital Karang Taruna Kecamatan Cikancung"
                className="w-full h-auto rounded-3xl shadow-2xl border border-white/20"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. DUA KARTU PILIHAN UTAMA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-20 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* KARTU PERTAMA — ASPIRASI CEPAT */}
          <Card className="shadow-xl border-emerald-200/80 dark:border-emerald-900/60 overflow-hidden">
            <CardContent className="p-7 sm:p-8 flex flex-col justify-between h-full space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <MessageCircle className="h-6 w-6" />
                  </div>
                  <Badge variant="green">
                    <Zap className="h-3 w-3" />
                    <span>Komunikasi Langsung</span>
                  </Badge>
                </div>
                <h2 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
                  Sampaikan via WhatsApp
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Ingin menyampaikan aspirasi secara langsung? Hubungi pengurus melalui WhatsApp.
                </p>
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 p-3 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2">
                  <Clock className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
                  <span>
                    Komunikasi dilakukan secara langsung ke pengelola resmi. Kecepatan respons bergantung pada ketersediaan pengurus.
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleOpenWhatsAppDirect}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-5 text-sm shadow-sm transition-colors cursor-pointer"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>Hubungi via WhatsApp</span>
                </button>
                {!hasWaConfigured && (
                  <p className="text-[11px] text-center text-slate-500">
                    Nomor WhatsApp aspirasi belum diatur oleh admin. Gunakan formulir website di bawah.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* KARTU KEDUA — ASPIRASI WEBSITE */}
          <Card className="shadow-xl border-[#1D4ED8]/25 overflow-hidden">
            <CardContent className="p-7 sm:p-8 flex flex-col justify-between h-full space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-2xl bg-[#1D4ED8]/10 text-[#1D4ED8] dark:text-[#38BDF8] flex items-center justify-center">
                    <MessageSquare className="h-6 w-6" />
                  </div>
                  <Badge variant="blue">
                    <ShieldCheck className="h-3 w-3" />
                    <span>Bertiket & Terpantau</span>
                  </Badge>
                </div>
                <h2 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
                  Kirim Aspirasi Online
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Sampaikan aspirasi melalui formulir digital dan pantau perkembangan tindak lanjutnya.
                </p>
                <div className="rounded-xl bg-[#1D4ED8]/5 dark:bg-sky-950/30 border border-[#1D4ED8]/20 p-3 text-xs text-slate-700 dark:text-slate-200 flex items-start gap-2">
                  <Clock className="h-4 w-4 shrink-0 mt-0.5 text-[#1D4ED8] dark:text-[#38BDF8]" />
                  <span>
                    Respons mengikuti antrean verifikasi pengurus dan dilengkapi nomor tiket tracking unik.
                  </span>
                </div>
              </div>

              <Button
                type="button"
                variant="primary"
                size="lg"
                className="w-full"
                onClick={() =>
                  formSectionRef.current?.scrollIntoView({ behavior: "smooth" })
                }
              >
                <ArrowDown className="h-4 w-4" />
                <span>Isi Formulir Aspirasi</span>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* WhatsApp Prefill Modal */}
      {showWaModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          onClick={() => setShowWaModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1838] p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-heading text-lg font-extrabold text-[#071B4D] dark:text-white">
                <MessageCircle className="h-5 w-5 text-emerald-600" />
                <span>Siapkan Pesan WhatsApp</span>
              </div>
              <button
                type="button"
                onClick={() => setShowWaModal(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Tutup
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Lengkapi isian berikut agar pesan WhatsApp Anda langsung terformat rapi untuk pengurus Karang Taruna Kecamatan Cikancung.
            </p>
            <div className="space-y-3">
              <Input
                placeholder="Nama Anda (opsional)"
                value={waForm.name}
                onChange={(e) => setWaForm({ ...waForm, name: e.target.value })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Select
                  value={waForm.village}
                  onChange={(e) => setWaForm({ ...waForm, village: e.target.value })}
                >
                  {villages.map((v) => (
                    <option key={v.id} value={v.name}>
                      {v.name}
                    </option>
                  ))}
                  <option value="Lainnya / Umum">Lainnya / Umum</option>
                </Select>
                <Select
                  value={waForm.category}
                  onChange={(e) => setWaForm({ ...waForm, category: e.target.value })}
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>
              <Textarea
                placeholder="Tuliskan isi aspirasi singkat Anda..."
                value={waForm.message}
                onChange={(e) => setWaForm({ ...waForm, message: e.target.value })}
                className="min-h-[90px]"
              />
              {waTargetUrl && (
                <a
                  href={waTargetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-5 text-sm transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Kirim Pesan via WhatsApp Sekarang</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. FORMULIR ASPIRASI REGULER MELALUI WEBSITE */}
      <section
        ref={formSectionRef}
        id="formulir-aspirasi"
        className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pb-16 space-y-6"
      >
        <Card>
          <CardContent className="p-6 sm:p-10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <Badge variant="navy" className="mb-1.5">
                  Formulir Aspirasi Online
                </Badge>
                <h2 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
                  Sampaikan Aspirasi Terstruktur
                </h2>
              </div>
              <Link
                href="/aspirasi/tracking"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] hover:underline"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Sudah punya tiket? Lacak di sini →</span>
              </Link>
            </div>

            {createdTicket ? (
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-8 text-center space-y-4">
                <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
                <h3 className="font-heading text-xl font-extrabold text-slate-900 dark:text-white">
                  Aspirasi Berhasil Dikirim!
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Aspirasi Anda telah tersimpan dalam sistem dan menunggu verifikasi pengurus. Simpan kode tracking berikut:
                </p>
                <div className="inline-flex items-center gap-3 rounded-xl bg-white dark:bg-[#071B4D] border border-slate-200 dark:border-slate-700 px-5 py-3">
                  <span className="font-mono text-lg font-extrabold text-[#071B4D] dark:text-[#38BDF8]">
                    {createdTicket}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(createdTicket);
                      notify({ type: "info", title: "Nomor tiket disalin" });
                    }}
                    className="text-slate-500 hover:text-[#1D4ED8] cursor-pointer"
                    aria-label="Salin kode tracking"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Link
                    href={`/aspirasi/tracking?ticket=${encodeURIComponent(createdTicket)}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#071B4D] px-5 py-3 text-xs font-bold text-white hover:bg-[#1D4ED8]"
                  >
                    <Search className="h-4 w-4" />
                    <span>Pantau Status Tiket Ini</span>
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setCreatedTicket(null);
                      setForm({
                        ...form,
                        subject: "",
                        message: "",
                        attachmentUrl: "",
                        attachmentName: "",
                      });
                    }}
                  >
                    Kirim Aspirasi Lainnya
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Honeypot anti-spam */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />

                {/* Identitas Publik vs Anonim */}
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/60 p-4 space-y-2">
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Pilihan Privasi Identitas
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, isAnonymous: false })}
                      className={`rounded-xl border px-4 py-2.5 text-left text-xs transition-all cursor-pointer ${
                        !form.isAnonymous
                          ? "border-[#1D4ED8] bg-[#1D4ED8]/10 text-[#071B4D] dark:text-white font-bold"
                          : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      Identitas Publik (Tampilkan Nama)
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, isAnonymous: true })}
                      className={`rounded-xl border px-4 py-2.5 text-left text-xs transition-all cursor-pointer ${
                        form.isAnonymous
                          ? "border-[#1D4ED8] bg-[#1D4ED8]/10 text-[#071B4D] dark:text-white font-bold"
                          : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      Anonim (Identitas Disembunyikan)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold block mb-1">
                      Nama Lengkap {form.isAnonymous ? "(Opsional - Mode Anonim)" : "*"}
                    </label>
                    <Input
                      required={!form.isAnonymous}
                      disabled={form.isAnonymous}
                      value={form.isAnonymous ? "" : form.senderName}
                      onChange={(e) => setForm({ ...form, senderName: e.target.value })}
                      placeholder={
                        form.isAnonymous
                          ? "Identitas disembunyikan (Anonim)"
                          : "Masukkan nama lengkap"
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">Asal Desa *</label>
                    <Select
                      required
                      value={form.villageName}
                      onChange={(e) => setForm({ ...form, villageName: e.target.value })}
                    >
                      {villages.map((v) => (
                        <option key={v.id} value={v.name}>
                          {v.name}
                        </option>
                      ))}
                      <option value="Lainnya / Umum">Lainnya / Umum</option>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold block mb-1">
                      Nomor WhatsApp (Opsional, untuk notifikasi status)
                    </label>
                    <Input
                      value={form.senderPhone}
                      onChange={(e) => setForm({ ...form, senderPhone: e.target.value })}
                      placeholder="08xxxxxxxxxx"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">
                      Kategori Aspirasi *
                    </label>
                    <Select
                      required
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold block mb-1">Judul Aspirasi *</label>
                  <Input
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Ringkasan topik aspirasi Anda"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold block mb-1">
                    Deskripsi Lengkap *
                  </label>
                  <Textarea
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Jelaskan aspirasi, lokasi, atau usulan tindak lanjut secara jelas..."
                    className="min-h-[130px]"
                  />
                </div>

                {/* Upload Lampiran */}
                <div>
                  <label className="text-xs font-semibold block mb-1">
                    Foto / Dokumen Pendukung (Opsional, maks. 5MB — JPG, PNG, WEBP, PDF)
                  </label>
                  <label className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 px-4 py-3 text-xs cursor-pointer hover:border-[#1D4ED8]">
                    <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 truncate">
                      <FileUp className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                      <span className="truncate">
                        {uploading
                          ? "Mengunggah berkas..."
                          : form.attachmentName || "Pilih foto atau PDF pendukung"}
                      </span>
                    </span>
                    <span className="rounded-lg bg-[#071B4D] text-white px-3 py-1 text-[11px] font-semibold">
                      {uploading ? "..." : "Unggah"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={handleFileUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Anti-Spam Verification */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs">
                    <span className="font-bold text-[#071B4D] dark:text-white block">
                      Verifikasi Anti-Spam *
                    </span>
                    <span className="text-slate-500">
                      Berapa hasil dari{" "}
                      <strong className="text-[#1D4ED8] dark:text-[#38BDF8]">
                        {captcha.a} + {captcha.b}
                      </strong>
                      ?
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      required
                      type="number"
                      value={captchaAnswer}
                      onChange={(e) => setCaptchaAnswer(e.target.value)}
                      placeholder="Jawaban"
                      className="w-28"
                    />
                    <button
                      type="button"
                      onClick={refreshCaptcha}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      title="Ganti soal"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="navy"
                  size="lg"
                  className="w-full"
                  disabled={loading || uploading}
                >
                  {loading ? "Mengirim Aspirasi..." : "Kirim Aspirasi Online"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

