import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { ArrowLeft, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getWebsiteSettings, safeDb } from "@/lib/queries";
import { formatDateID } from "@/lib/utils";
import { PageHeader } from "@/components/public/PageHeader";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function MemberCardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [member, settings] = await Promise.all([
    safeDb(
      () =>
        prisma.member.findUnique({
          where: { id },
          include: { village: { select: { name: true, code: true } } },
        }),
      null
    ),
    getWebsiteSettings(),
  ]);

  if (!member) notFound();

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const verifyPayload = `${appUrl}/anggota/kartu/${member.id}?token=${member.qrToken}`;
  const qrDataUrl = await QRCode.toDataURL(verifyPayload, {
    width: 220,
    margin: 1,
    color: { dark: "#071B4D", light: "#FFFFFF" },
  });

  return (
    <div>
      <PageHeader
        badge="E-Membership Card"
        title="Kartu Anggota Digital"
        description="Verifikasi keanggotaan resmi Karang Taruna Kecamatan Cikancung."
        breadcrumbs={[
          { label: "Registrasi Anggota", href: "/anggota/daftar" },
          { label: member.memberNumber },
        ]}
      />

      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        {/* Digital Card */}
        <div className="rounded-3xl bg-gradient-to-br from-[#071B4D] via-[#1D4ED8] to-[#0EA5E9] text-white p-6 sm:p-8 shadow-2xl border border-white/15 space-y-6">
          <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
            <div className="flex items-center gap-3">
              <img
                src={settings?.logoUrl || "/images/logo-karang-taruna.png"}
                alt="Logo"
                className="h-12 w-12 object-contain drop-shadow-sm"
              />
              <div>
                <div className="text-[11px] font-bold uppercase tracking-widest text-[#38BDF8]">
                  Kartu Tanda Anggota Digital
                </div>
                <div className="font-heading text-base sm:text-lg font-extrabold">
                  Karang Taruna Kec. Cikancung
                </div>
              </div>
            </div>
            <Badge
              variant={
                member.status === "ACTIVE"
                  ? "green"
                  : member.status === "PENDING"
                  ? "gold"
                  : "red"
              }
            >
              {member.status === "ACTIVE" ? (
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" /> AKTIF
                </span>
              ) : (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {member.status}
                </span>
              )}
            </Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-8 space-y-3">
              <div>
                <div className="text-[11px] text-slate-300 uppercase">Nomor Anggota</div>
                <div className="font-mono text-base sm:text-lg font-bold text-[#38BDF8]">
                  {member.memberNumber}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-300 uppercase">Nama Lengkap</div>
                <div className="font-heading text-xl font-extrabold">
                  {member.fullName}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-slate-300">Unit Desa</div>
                  <div className="font-semibold">{member.village.name}</div>
                </div>
                <div>
                  <div className="text-slate-300">Terdaftar Sejak</div>
                  <div className="font-semibold">{formatDateID(member.joinedAt)}</div>
                </div>
              </div>
              {member.skills && (
                <div className="text-xs">
                  <span className="text-slate-300">Kompetensi: </span>
                  <span className="font-semibold">{member.skills}</span>
                </div>
              )}
            </div>

            <div className="sm:col-span-4 flex flex-col items-center">
              <div className="rounded-2xl bg-white p-2.5 shadow-lg">
                <img
                  src={qrDataUrl}
                  alt={`QR Anggota ${member.memberNumber}`}
                  className="h-32 w-32"
                />
              </div>
              <span className="mt-2 text-[10px] font-mono text-slate-300">
                {member.qrToken}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-white/15 flex items-center justify-between text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[#38BDF8]" />
              Terverifikasi Sistem Portal Digital Cikancung
            </span>
            <span>Muda Berkarya, Masyarakat Berdaya</span>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1D4ED8] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Beranda</span>
          </Link>
          <Link
            href="/anggota/daftar"
            className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:underline"
          >
            Daftarkan Anggota Lain
          </Link>
        </div>
      </div>
    </div>
  );
}

