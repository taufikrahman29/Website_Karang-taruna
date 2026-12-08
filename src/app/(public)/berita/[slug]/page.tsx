import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Eye, Tag } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeDb } from "@/lib/queries";
import { formatDateID } from "@/lib/utils";
import { PageHeader } from "@/components/public/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function BeritaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const article = await safeDb(
    () =>
      prisma.news.findUnique({
        where: { slug },
        include: {
          author: { select: { name: true } },
          village: { select: { name: true, slug: true } },
          program: { select: { title: true, slug: true } },
        },
      }),
    null
  );

  if (!article || article.status !== "PUBLISHED") {
    notFound();
  }

  await safeDb(
    () =>
      prisma.news.update({
        where: { id: article.id },
        data: { viewsCount: { increment: 1 } },
      }),
    null
  );

  const related = await safeDb(
    () =>
      prisma.news.findMany({
        where: { status: "PUBLISHED", id: { not: article.id } },
        orderBy: { publishedAt: "desc" },
        take: 3,
      }),
    []
  );

  return (
    <div>
      <PageHeader
        badge={article.category}
        title={article.title}
        description={article.excerpt}
        breadcrumbs={[
          { label: "Berita Terkini", href: "/berita" },
          { label: article.title },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <article className="lg:col-span-8">
            <Card className="overflow-hidden">
              <img
                src={article.coverImage || "/images/news-portal.svg"}
                alt={article.title}
                className="w-full max-h-[420px] object-cover"
              />
              <CardContent className="p-6 sm:p-10 space-y-6">
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-4">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    {formatDateID(article.publishedAt)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5 text-[#38BDF8]" />
                    {article.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5" />
                    {article.viewsCount + 1} kali dibaca
                  </span>
                  {article.author && <span>Oleh: {article.author.name}</span>}
                </div>

                <div className="space-y-4 text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line text-sm sm:text-base">
                  {article.content}
                </div>

                {article.program && (
                  <div className="rounded-xl bg-[#1D4ED8]/5 border border-[#1D4ED8]/20 p-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs text-slate-500">Program Terkait</div>
                      <div className="font-heading text-sm font-bold text-[#071B4D] dark:text-white">
                        {article.program.title}
                      </div>
                    </div>
                    <Link
                      href={`/program/${article.program.slug}`}
                      className="text-xs font-bold text-[#1D4ED8] hover:underline"
                    >
                      Lihat Program →
                    </Link>
                  </div>
                )}

                <div className="pt-4">
                  <Link
                    href="/berita"
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#1D4ED8] hover:underline"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Kembali ke Berita Terkini</span>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </article>

          <aside className="lg:col-span-4 space-y-4">
            <h3 className="font-heading text-lg font-extrabold text-[#071B4D] dark:text-white">
              Berita Lainnya
            </h3>
            {related.map((r) => (
              <Link key={r.id} href={`/berita/${r.slug}`} className="block group">
                <Card className="hover:border-[#1D4ED8] transition-all">
                  <CardContent className="p-4 space-y-1.5">
                    <Badge variant="blue">{r.category}</Badge>
                    <h4 className="font-heading text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#1D4ED8] line-clamp-2">
                      {r.title}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {formatDateID(r.publishedAt)}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </aside>
        </div>
      </div>
    </div>
  );
}

