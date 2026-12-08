import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Search,
} from "lucide-react";
import { getWebsiteSettings } from "@/lib/queries";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AspirationTrackingClient } from "@/components/aspirasi/AspirationTrackingClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Hubungi Kami",
  description:
    "Kanal Aspirasi Digital, pengaduan masyarakat, tracking tiket, dan kontak Sekretariat Karang Taruna Kecamatan Cikancung.",
};

export default async function HubungiKamiPage() {
  const settings = await getWebsiteSettings();

  return (
    <div>
      <PageHeader
        badge="E-Aspiration & Sekretariat"
        title="Hubungi Kami & Aspirasi Digital"
        description="Sampaikan aspirasi kepemudaan, kritik, saran, atau hubungi Sekretariat resmi Karang Taruna Kecamatan Cikancung."
        breadcrumbs={[{ label: "Hubungi Kami" }]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-5">
            <Card className="bg-gradient-to-br from-[#071B4D] via-[#1D4ED8] to-[#0EA5E9] text-white border-none">
              <CardContent className="p-8 space-y-5">
                <Badge variant="gold">Sekretariat Resmi</Badge>
                <h2 className="font-heading text-2xl font-extrabold">
                  {settings?.orgName ?? "Karang Taruna Kecamatan Cikancung"}
                </h2>
                <div className="space-y-4 text-sm text-slate-100">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-[#38BDF8] shrink-0 mt-0.5" />
                    <span>{settings?.officeAddress}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-[#38BDF8] shrink-0" />
                    <span>{settings?.email}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-[#38BDF8] shrink-0" />
                    <span>{settings?.phone}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 space-y-4">
                <Badge variant="blue">Aspirasi Digital</Badge>
                <h3 className="font-heading text-lg font-extrabold text-[#071B4D] dark:text-white">
                  Suara Anda, Perubahan Bersama.
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Pilih penyampaian cepat melalui WhatsApp resmi pengurus atau kirim aspirasi terstruktur melalui formulir digital dengan nomor tiket tracking.
                </p>
                <div className="flex flex-col gap-2.5">
                  <Link
                    href="/aspirasi"
                    className="inline-flex items-center justify-between rounded-xl bg-[#071B4D] px-4 py-3 text-xs font-bold text-white hover:bg-[#1D4ED8] transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-[#38BDF8]" />
                      <span>Buka Portal Aspirasi Digital</span>
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/aspirasi#formulir-aspirasi"
                    className="inline-flex items-center justify-between rounded-xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <MessageCircle className="h-4 w-4" />
                      <span>Pilih WhatsApp / Formulir Online</span>
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1D4ED8] uppercase tracking-wider">
              <Search className="h-4 w-4" />
              <span>Cek Status Tiket Aspirasi</span>
            </div>
            <AspirationTrackingClient />
          </div>
        </div>
      </div>
    </div>
  );
}
