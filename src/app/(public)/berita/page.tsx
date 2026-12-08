import React from "react";
import Link from "next/link";
import { Newspaper, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { formatDateID } from "@/lib/utils";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import type { NewsCategory } from "@prisma/client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Berita Terkini",
  description: "Berita, liputan kegiatan, dan publikasi resmi Karang Taruna Kecamatan Cikancung.",
};

const CATEGORIES: NewsCategory[] = ["BERITA", "PENGABDIAN", "PEMBERDAYAAN", "PRESTASI", "OPINI"];

export default async function BeritaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const category = CATEGORIES.includes(sp.category as NewsCategory)
    ? (sp.category as NewsCategory)
    : undefined;
  const page = Math.max(1, Number(sp.page ?? 1) || 1);
  const pageSize = 9;

  const where = {
    status: "PUBLISHED" as const,
    ...(category ? { category } : {}),
    ...(q
      ? {
          OR: [{ title: { contains: q } }, { excerpt: { contains: q } }],
        }
      : {}),
  };

  const [items, total] = await safeDb(
    () =>
      Promise.all([
        prisma.news.findMany({
          where,
          orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
          skip: (page - 1) * pageSize,
          take: pageSize,
          include: { village: { select: { name: true } }, program: { select: { title: true } } },
        }),
        prisma.news.count({ where }),
      ]),
    [[], 0]
  );

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div>
      <PageHeader
        badge="E-Publication Newsroom"
        title="Berita & Publikasi Terkini"
        description="Informasi resmi kegiatan, program sosial, pemberdayaan ekonomi, dan pengumuman Karang Taruna Kecamatan Cikancung."
        breadcrumbs={[{ label: "Berita Terkini" }]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {/* Search & Category Filter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <Link
              href="/berita"
              className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                !category
                  ? "bg-[#071B4D] text-white"
                  : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700"
              }`}
            >
              Semua
            </Link>
            {CATEGORIES.map((cat) => (
              <Link
                key={cat}
                href={`/berita?category=${cat}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                  category === cat
                    ? "bg-[#071B4D] text-white"
                    : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700"
                }`}
              >
                {cat}
              </Link>
            ))}
          </div>

          <form method="GET" className="flex gap-2 w-full md:w-80">
            {category && <input type="hidden" name="category" value={category} />}
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="q"
                defaultValue={q}
                placeholder="Cari berita..."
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

        {items.length === 0 ? (
          <EmptyState
            title="Belum Ada Berita"
            description="Tidak ditemukan artikel yang cocok dengan kata kunci atau kategori yang dipilih."
            icon={<Newspaper className="h-6 w-6" />}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <Link key={item.id} href={`/berita/${item.slug}`} className="group block">
                <Card className="h-full overflow-hidden hover:border-[#1D4ED8] transition-all">
                  <div className="aspect-[16/10] overflow-hidden bg-slate-900">
                    <img
                      src={item.coverImage || "/images/news-portal.svg"}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <CardContent className="p-6 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="blue">{item.category}</Badge>
                      <span className="text-xs text-slate-500">
                        {formatDateID(item.publishedAt)}
                      </span>
                    </div>
                    <h2 className="font-heading text-lg font-extrabold text-[#071B4D] dark:text-white group-hover:text-[#1D4ED8] line-clamp-2">
                      {item.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                      {item.excerpt}
                    </p>
                    {item.program && (
                      <div className="text-[11px] font-semibold text-[#1D4ED8]">
                        Program: {item.program.title}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}

        <Pagination
          currentPage={page}
          totalPages={totalPages}
          basePath="/berita"
          queryParams={{ q: q || undefined, category }}
        />
      </div>
    </div>
  );
}

