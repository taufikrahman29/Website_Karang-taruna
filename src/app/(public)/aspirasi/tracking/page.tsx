import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/public/PageHeader";
import { AspirationTrackingClient } from "@/components/aspirasi/AspirationTrackingClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tracking Status Aspirasi",
  description:
    "Lacak status dan riwayat tindak lanjut aspirasi masyarakat Karang Taruna Kecamatan Cikancung menggunakan nomor tiket.",
};

export default async function AspirasiTrackingPage({
  searchParams,
}: {
  searchParams: Promise<{ ticket?: string }>;
}) {
  const sp = await searchParams;

  return (
    <div>
      <PageHeader
        badge="Tracking Aspirasi Digital"
        title="Pantau Status Aspirasi Anda"
        description="Masukkan nomor tiket unik (contoh: ASP-2026-0001) untuk memeriksa status terkini, riwayat verifikasi, dan tanggapan pengurus."
        breadcrumbs={[
          { label: "Aspirasi Digital", href: "/aspirasi" },
          { label: "Tracking Tiket" },
        ]}
        action={
          <Link
            href="/aspirasi"
            className="inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/25 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/25"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kirim Aspirasi Baru</span>
          </Link>
        }
      />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
        <AspirationTrackingClient initialTicket={sp.ticket ?? ""} />
      </div>
    </div>
  );
}

