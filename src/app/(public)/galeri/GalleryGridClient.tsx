"use client";

import React, { useState } from "react";
import { Image as ImageIcon, Video, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";

export interface GalleryDisplayItem {
  id: string;
  title: string;
  description: string | null;
  mediaType: "PHOTO" | "VIDEO";
  mediaUrl: string;
  category: string;
  eventDate: string | null;
}

export function GalleryGridClient({ items }: { items: GalleryDisplayItem[] }) {
  const [filterType, setFilterType] = useState<"ALL" | "PHOTO" | "VIDEO">("ALL");
  const [filterCategory, setFilterCategory] = useState<string>("ALL");
  const [selected, setSelected] = useState<GalleryDisplayItem | null>(null);

  const categories = ["ALL", ...Array.from(new Set(items.map((i) => i.category)))];

  const filtered = items.filter((i) => {
    if (filterType !== "ALL" && i.mediaType !== filterType) return false;
    if (filterCategory !== "ALL" && i.category !== filterCategory) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                filterCategory === cat
                  ? "bg-[#071B4D] text-white"
                  : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700"
              }`}
            >
              {cat === "ALL" ? "Semua Kategori" : cat}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {(["ALL", "PHOTO", "VIDEO"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                filterType === t
                  ? "bg-[#1D4ED8] text-white"
                  : "bg-white dark:bg-[#0C1836] border border-slate-200 dark:border-slate-700"
              }`}
            >
              {t === "ALL" ? "Semua Media" : t === "PHOTO" ? "Foto" : "Video"}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Galeri Kosong"
          description="Belum ada dokumentasi pada filter yang dipilih."
          icon={<ImageIcon className="h-6 w-6" />}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className="text-left group cursor-pointer"
            >
              <Card className="overflow-hidden hover:border-[#1D4ED8] transition-all h-full">
                <div className="aspect-[16/10] bg-slate-900 relative overflow-hidden">
                  {item.mediaType === "VIDEO" ? (
                    <div className="h-full w-full flex flex-col items-center justify-center bg-[#071B4D] text-white gap-2">
                      <Video className="h-10 w-10 text-[#38BDF8]" />
                      <span className="text-xs font-semibold">Putar Video Dokumentasi</span>
                    </div>
                  ) : (
                    <img
                      src={item.mediaUrl}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute top-3 left-3">
                    <Badge variant="navy">{item.mediaType}</Badge>
                  </div>
                </div>
                <CardContent className="p-5 space-y-2">
                  <Badge variant="blue">{item.category}</Badge>
                  <h3 className="font-heading text-base font-bold text-slate-900 dark:text-white group-hover:text-[#1D4ED8]">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </CardContent>
              </Card>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-w-3xl w-full rounded-2xl bg-white dark:bg-[#0C1836] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
              <div className="font-heading font-bold text-slate-900 dark:text-white">
                {selected.title}
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Tutup galeri"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[65vh]">
              {selected.mediaType === "VIDEO" ? (
                <iframe
                  src={selected.mediaUrl}
                  title={selected.title}
                  className="w-full aspect-video"
                  allowFullScreen
                />
              ) : (
                <img
                  src={selected.mediaUrl}
                  alt={selected.title}
                  className="max-h-[65vh] w-auto object-contain"
                />
              )}
            </div>
            {selected.description && (
              <div className="p-4 text-sm text-slate-600 dark:text-slate-300">
                {selected.description}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

