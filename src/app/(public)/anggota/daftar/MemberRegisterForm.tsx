"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, CreditCard, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

interface VillageOption {
  id: string;
  name: string;
}

export function MemberRegisterForm({ villages }: { villages: VillageOption[] }) {
  const { notify } = useToast();
  const [tab, setTab] = useState<"register" | "lookup">("register");
  const [loading, setLoading] = useState(false);
  const [lookupCode, setLookupCode] = useState("");
  const [foundMember, setFoundMember] = useState<{
    id: string;
    memberNumber: string;
    fullName: string;
    status: string;
    village: { name: string };
  } | null>(null);
  const [createdMember, setCreatedMember] = useState<{
    id: string;
    memberNumber: string;
    fullName: string;
    villageName: string;
  } | null>(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    birthPlace: "",
    birthDate: "",
    gender: "Laki-laki",
    address: "",
    villageId: villages[0]?.id ?? "",
    skills: "",
    interests: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/public/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        notify({ type: "error", title: "Registrasi Gagal", description: data.error });
        return;
      }
      setCreatedMember(data.member);
      notify({
        type: "success",
        title: "Registrasi Anggota Berhasil",
        description: `Nomor Anggota: ${data.member.memberNumber}`,
      });
    } catch {
      notify({ type: "error", title: "Terjadi kesalahan jaringan." });
    } finally {
      setLoading(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFoundMember(null);
    try {
      const res = await fetch(
        `/api/public/members?code=${encodeURIComponent(lookupCode.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        notify({ type: "error", title: "Tidak Ditemukan", description: data.error });
        return;
      }
      setFoundMember(data.member);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setTab("register")}
          className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
            tab === "register"
              ? "bg-[#071B4D] text-white"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
          }`}
        >
          Daftar Anggota Baru
        </button>
        <button
          type="button"
          onClick={() => setTab("lookup")}
          className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
            tab === "lookup"
              ? "bg-[#071B4D] text-white"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
          }`}
        >
          Cek Kartu Digital & QR
        </button>
      </div>

      {tab === "lookup" ? (
        <div className="space-y-4">
          <form onSubmit={handleLookup} className="flex gap-2">
            <Input
              required
              value={lookupCode}
              onChange={(e) => setLookupCode(e.target.value)}
              placeholder="Masukkan Nomor Anggota (misal: KT-CKC-2026-0001)"
            />
            <Button type="submit" variant="navy" disabled={loading}>
              <Search className="h-4 w-4" />
              <span>Cari</span>
            </Button>
          </form>

          {foundMember && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-mono text-xs font-bold text-[#1D4ED8]">
                  {foundMember.memberNumber}
                </div>
                <div className="font-heading text-base font-bold">
                  {foundMember.fullName}
                </div>
                <div className="text-xs text-slate-500">
                  {foundMember.village.name} • Status: {foundMember.status}
                </div>
              </div>
              <Link
                href={`/anggota/kartu/${foundMember.id}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#071B4D] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1D4ED8]"
              >
                <CreditCard className="h-4 w-4 text-[#38BDF8]" />
                <span>Buka Kartu QR</span>
              </Link>
            </div>
          )}
        </div>
      ) : createdMember ? (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-8 text-center space-y-4">
          <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
          <h3 className="font-heading text-xl font-extrabold text-slate-900 dark:text-white">
            Pendaftaran Berhasil!
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Selamat datang, <strong>{createdMember.fullName}</strong> ({createdMember.villageName}).
            Nomor Anggota Anda adalah{" "}
            <span className="font-mono font-bold text-[#071B4D] dark:text-[#38BDF8]">
              {createdMember.memberNumber}
            </span>
            . Status keanggotaan menunggu aktivasi pengurus.
          </p>
          <div className="pt-2">
            <Link
              href={`/anggota/kartu/${createdMember.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#071B4D] px-6 py-3 text-sm font-bold text-white hover:bg-[#1D4ED8]"
            >
              <CreditCard className="h-4 w-4 text-[#38BDF8]" />
              <span>Lihat Kartu Anggota Digital & QR Code</span>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold block mb-1">Nama Lengkap *</label>
              <Input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Sesuai KTP/Kartu Pelajar"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Karang Taruna Desa *</label>
              <Select
                required
                value={form.villageId}
                onChange={(e) => setForm({ ...form, villageId: e.target.value })}
              >
                {villages.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold block mb-1">Email *</label>
              <Input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="email@contoh.com"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">No. WhatsApp / HP *</label>
              <Input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="08xxxxxxxxxx"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold block mb-1">Tempat Lahir</label>
              <Input
                value={form.birthPlace}
                onChange={(e) => setForm({ ...form, birthPlace: e.target.value })}
                placeholder="Kab. Bandung"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Tanggal Lahir</label>
              <Input
                type="date"
                value={form.birthDate}
                onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Jenis Kelamin</label>
              <Select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </Select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold block mb-1">Alamat Domisili *</label>
            <Textarea
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Kampung / RT / RW / Desa"
              className="min-h-[80px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold block mb-1">Keahlian / Kompetensi</label>
              <Input
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                placeholder="Desain, Wirausaha, Olahraga, IT, dll."
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Minat Bidang Program</label>
              <Input
                value={form.interests}
                onChange={(e) => setForm({ ...form, interests: e.target.value })}
                placeholder="Sosial, UMKM, Lingkungan, Digital, Seni"
              />
            </div>
          </div>

          <Button type="submit" variant="navy" size="lg" className="w-full" disabled={loading}>
            {loading ? "Memproses Registrasi..." : "Daftar & Terbitkan Kartu Anggota Digital"}
          </Button>
        </form>
      )}
    </div>
  );
}
