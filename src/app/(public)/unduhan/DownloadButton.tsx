"use client";

import React, { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function DownloadButton({
  docId,
  initialCount,
}: {
  docId: string;
  initialCount: number;
}) {
  const { notify } = useToast();
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/public/documents/${docId}/download`);
      const data = await res.json();
      if (!res.ok) {
        notify({ type: "error", title: "Akses Ditolak", description: data.error });
        return;
      }
      setCount(data.downloadCount);
      const a = document.createElement("a");
      a.href = data.fileUrl;
      a.download = data.fileName;
      a.target = "_blank";
      document.body.appendChild(a);
      a.click();
      a.remove();
      notify({ type: "success", title: "Mengunduh Dokumen", description: data.fileName });
    } catch {
      notify({ type: "error", title: "Gagal mengunduh dokumen." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-between gap-3 pt-2">
      <span className="text-xs text-slate-500">{count} kali diunduh</span>
      <Button size="sm" variant="navy" onClick={handleDownload} disabled={loading}>
        <Download className="h-3.5 w-3.5" />
        <span>{loading ? "Menyiapkan..." : "Unduh Berkas"}</span>
      </Button>
    </div>
  );
}

