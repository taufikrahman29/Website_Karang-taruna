import React from "react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { MemberRegisterForm } from "./MemberRegisterForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Registrasi E-Membership",
  description: "Pendaftaran anggota digital dan penerbitan QR Code keanggotaan Karang Taruna Kecamatan Cikancung.",
};

export default async function DaftarAnggotaPage() {
  const villages = await safeDb(
    () =>
      prisma.village.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" },
        select: { id: true, name: true },
      }),
    []
  );

  return (
    <div>
      <PageHeader
        badge="E-Membership"
        title="Registrasi Anggota Digital"
        description="Bergabunglah dalam jaringan pemuda Karang Taruna Kecamatan Cikancung dan dapatkan Kartu Anggota Digital dengan QR Code verifikasi."
        breadcrumbs={[{ label: "Registrasi Anggota" }]}
      />

      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardContent className="p-6 sm:p-10 space-y-6">
            <div>
              <h2 className="font-heading text-xl font-extrabold text-[#071B4D] dark:text-white">
                Formulir Pendaftaran Anggota
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Data pribadi Anda dilindungi dan hanya digunakan untuk administrasi keanggotaan Karang Taruna.
              </p>
            </div>
            <MemberRegisterForm villages={villages} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

