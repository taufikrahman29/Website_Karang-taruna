"use client";

import React, { useState } from "react";
import { Upload, CheckCircle2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";

interface FileUploadInputProps {
  folder: "images" | "documents" | "avatars" | "reports" | "sk";
  label?: string;
  accept?: string;
  value?: string;
  onUploaded: (result: {
    url: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
  }) => void;
}

export function FileUploadInput({
  folder,
  label = "Unggah Berkas",
  accept,
  value,
  onUploaded,
}: FileUploadInputProps) {
  const { notify } = useToast();
  const [uploading, setUploading] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        notify({ type: "error", title: "Unggah Gagal", description: data.error });
        return;
      }
      onUploaded(data);
      notify({
        type: "success",
        title: "Berkas Terunggah",
        description: data.fileName,
      });
    } catch {
      notify({ type: "error", title: "Gagal mengunggah berkas." });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold block">{label}</label>
      <label className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 px-3.5 py-2.5 text-xs cursor-pointer hover:border-[#1D4ED8]">
        <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 truncate">
          {value ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              <span className="truncate">{value}</span>
            </>
          ) : (
            <>
              <Upload className="h-4 w-4 text-[#1D4ED8] shrink-0" />
              <span>{uploading ? "Mengunggah..." : "Pilih berkas dari perangkat"}</span>
            </>
          )}
        </span>
        <span className="rounded-lg bg-[#071B4D] text-white px-2.5 py-1 text-[11px] font-semibold shrink-0">
          {uploading ? "..." : "Browse"}
        </span>
        <input
          type="file"
          accept={accept}
          onChange={handleChange}
          className="hidden"
          disabled={uploading}
        />
      </label>
    </div>
  );
}

