import React from "react";
import Link from "next/link";
import { FileText, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { formatDateID, formatFileSize } from "@/lib/utils";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { DownloadButton } from "./DownloadButton";
import type { DocumentCategory } from "@prisma/client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pusat Unduhan",
  description: "Arsip dokumen publik, pedoman organisasi, dan template resmi Karang Taruna Kecamatan Cikancung.",
};

const DOC_CATEGORIES: DocumentCategory[] = [
  "PEDOMAN",
  "AD_ART",
  "TEMPLATE_SURAT",
  "LAPORAN",
  "PUBLIKASI",
  "LAINNYA",
];

export default async function UnduhanPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const category = DOC_CATEGORIES.includes(sp.category as DocumentCategory)
    ? (sp.category as DocumentCategory)
    : undefined;

  const docs = await safeDb(
    () =>
      prisma.documentArchive.findMany({
        where: {
          accessLevel: "PUBLIC",
          ...(category ? { category } : {}),
          ...(q
            ? {
                OR: [{ title: { contains: q } }, { description: { contains: q } }],
              }
            : {}),
        },
        orderBy: { createdAt: "desc" },
      }),
    []
  );

  return (
    <div>
      <PageHeader
        badge="E-Archive Publik"
        title="Pusat Unduhan Dokumen"
        description="Unduh pedoman organisasi, template surat kemitraan, dan format laporan resmi yang bersifat terbuka untuk publik."
        breadcrumbs={[{ label: "Pusat Unduhan" }]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <Link
              href="/unduhan"
              className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                !category
                  ? "bg-[#071B4D] text-white"
                  : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700"
              }`}
            >
              Semua
            </Link>
            {DOC_CATEGORIES.map((cat) => (
              <Link
                key={cat}
                href={`/unduhan?category=${cat}`}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                  category === cat
                    ? "bg-[#071B4D] text-white"
                    : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700"
                }`}
              >
                {cat.replace("_", " ")}
              </Link>
            ))}
          </div>

          <form method="GET" className="flex gap-2 w-full md:w-80">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="q"
                defaultValue={q}
                placeholder="Cari dokumen..."
                className="h-10 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0C1836] pl-9 pr-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="h-10 px-4 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
            >
              Cari
            </button>
          </form>
        </div>

        {docs.length === 0 ? (
          <EmptyState
            title="Tidak Ada Dokumen"
            description="Belum ada dokumen publik untuk kategori atau pencarian ini."
            icon={<FileText className="h-6 w-6" />}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {docs.map((doc) => (
              <Card key={doc.id}>
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="blue">{doc.category.replace("_", " ")}</Badge>
                    <span className="text-xs text-slate-500">
                      {formatFileSize(doc.fileSize)} • {formatDateID(doc.createdAt)}
                    </span>
                  </div>
                  <h2 className="font-heading text-lg font-bold text-[#071B4D] dark:text-white">
                    {doc.title}
                  </h2>
                  {doc.description && (
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {doc.description}
                    </p>
                  )}
                  <DownloadButton docId={doc.id} initialCount={doc.downloadCount} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

