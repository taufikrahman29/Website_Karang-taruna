"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { FileUploadInput } from "@/components/admin/FileUploadInput";

export function SettingsManager() {
  const { notify } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    orgName: "",
    logoUrl: "/images/logo-karang-taruna.png",
    slogan: "",
    tagline: "",
    motto: "",
    description: "",
    vision: "",
    missionJson: "[]",
    chairpersonName: "",
    chairpersonTitle: "",
    chairpersonPhoto: "",
    chairpersonGreeting: "",
    heroImageUrl: "",
    officeAddress: "",
    email: "",
    phone: "",
    whatsapp: "",
    aspirationWhatsapp: "",
  });

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.setting) {
          setForm({
            ...d.setting,
            logoUrl: d.setting.logoUrl ?? "/images/logo-karang-taruna.png",
            chairpersonPhoto: d.setting.chairpersonPhoto ?? "",
            heroImageUrl: d.setting.heroImageUrl ?? "",
            whatsapp: d.setting.whatsapp ?? "",
            aspirationWhatsapp: d.setting.aspirationWhatsapp ?? "",
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        notify({ type: "error", title: "Gagal", description: data.error });
        return;
      }
      notify({ type: "success", title: "Pengaturan Website Disimpan" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white">
          Website Settings & Identitas Organisasi
        </h1>
        <p className="text-xs text-slate-500">
          Perbarui nama resmi ketua, foto, sambutan, visi, misi, alamat sekretariat, dan kontak publik.
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSave} className="space-y-4">
            {/* Logo Organisasi */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="h-20 w-20 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#071B4D] p-2 flex items-center justify-center shrink-0">
                <img
                  src={form.logoUrl || "/images/logo-karang-taruna.png"}
                  alt="Preview Logo Website"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="flex-1 space-y-2">
                <FileUploadInput
                  folder="images"
                  label="Logo Resmi Website / Organisasi (PNG, JPG, WEBP, SVG)"
                  accept="image/*"
                  value={form.logoUrl}
                  onUploaded={(r) => setForm({ ...form, logoUrl: r.url })}
                />
                {form.logoUrl !== "/images/logo-karang-taruna.png" && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm({ ...form, logoUrl: "/images/logo-karang-taruna.png" })
                    }
                    className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    Kembalikan ke Logo Default Karang Taruna
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold block mb-1">Nama Organisasi</label>
                <Input value={form.orgName} onChange={(e) => setForm({ ...form, orgName: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Slogan</label>
                <Input value={form.slogan} onChange={(e) => setForm({ ...form, slogan: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Tagline</label>
                <Input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Motto</label>
                <Input value={form.motto} onChange={(e) => setForm({ ...form, motto: e.target.value })} />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">Profil / Deskripsi Organisasi</label>
              <Textarea className="min-h-[120px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">Visi Organisasi</label>
              <Textarea value={form.vision} onChange={(e) => setForm({ ...form, vision: e.target.value })} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div>
                <label className="text-xs font-semibold block mb-1">Nama Ketua Karang Taruna</label>
                <Input value={form.chairpersonName} onChange={(e) => setForm({ ...form, chairpersonName: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Jabatan Ketua</label>
                <Input value={form.chairpersonTitle} onChange={(e) => setForm({ ...form, chairpersonTitle: e.target.value })} />
              </div>
              <FileUploadInput
                folder="avatars"
                label="Foto Ketua Karang Taruna"
                accept="image/*"
                value={form.chairpersonPhoto}
                onUploaded={(r) => setForm({ ...form, chairpersonPhoto: r.url })}
              />
              <FileUploadInput
                folder="images"
                label="Banner Hero Beranda"
                accept="image/*"
                value={form.heroImageUrl}
                onUploaded={(r) => setForm({ ...form, heroImageUrl: r.url })}
              />
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">Teks Sambutan Ketua</label>
              <Textarea className="min-h-[140px]" value={form.chairpersonGreeting} onChange={(e) => setForm({ ...form, chairpersonGreeting: e.target.value })} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div>
                <label className="text-xs font-semibold block mb-1">Alamat Sekretariat</label>
                <Input value={form.officeAddress} onChange={(e) => setForm({ ...form, officeAddress: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Email Resmi</label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Nomor Telepon / WA</label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">WhatsApp Resmi Aspirasi</label>
                <Input placeholder="6281234567890" value={form.aspirationWhatsapp} onChange={(e) => setForm({ ...form, aspirationWhatsapp: e.target.value })} />
              </div>
            </div>

            <Button type="submit" variant="navy" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan Pengaturan Website"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
