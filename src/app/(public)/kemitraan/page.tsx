import React from "react";
import { Handshake } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PartnershipForm } from "./PartnershipForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kemitraan Strategis",
  description: "Jaringan mitra dan pengajuan kerja sama Karang Taruna Kecamatan Cikancung.",
};

export default async function KemitraanPage() {
  const partners = await safeDb(
    () =>
      prisma.partnership.findMany({
        where: { status: { in: ["AKTIF", "SELESAI"] } },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      }),
    []
  );

  return (
    <div>
      <PageHeader
        badge="E-Partnership"
        title="Kemitraan Strategis"
        description="Kolaborasi lintas sektor bersama pemerintah, dunia usaha, akademisi, media, dan komunitas untuk pemberdayaan pemuda Cikancung."
        breadcrumbs={[{ label: "Kemitraan Strategis" }]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-heading text-2xl font-extrabold text-[#071B4D] dark:text-white flex items-center gap-2">
              <Handshake className="h-6 w-6 text-[#1D4ED8]" />
              <span>Mitra & Riwayat Kolaborasi</span>
            </h2>
            <div className="space-y-4">
              {partners.map((p) => (
                <Card key={p.id}>
                  <CardContent className="p-6 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="navy">{p.sector}</Badge>
                      <Badge variant={p.status === "AKTIF" ? "green" : "blue"}>
                        {p.status}
                      </Badge>
                    </div>
                    <h3 className="font-heading text-lg font-bold text-[#071B4D] dark:text-white">
                      {p.organizationName}
                    </h3>
                    <p className="text-xs font-semibold text-[#1D4ED8]">
                      {p.cooperationType}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {p.proposalSummary}
                    </p>
                    {p.collaborationHistory && (
                      <div className="text-xs text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800">
                        Riwayat: {p.collaborationHistory}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <Card>
              <CardContent className="p-6 sm:p-8 space-y-4">
                <Badge variant="gold">Formulir Kerja Sama</Badge>
                <h2 className="font-heading text-xl font-extrabold text-[#071B4D] dark:text-white">
                  Ajukan Kemitraan Baru
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ajukan proposal kolaborasi program sosial, UMKM, lingkungan, atau pengembangan kapasitas pemuda.
                </p>
                <PartnershipForm />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

