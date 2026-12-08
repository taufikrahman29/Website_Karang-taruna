"use client";

import { jsPDF } from "jspdf";

export function exportToCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => {
    const s = String(val ?? "").replace(/"/g, '""');
    return `"${s}"`;
  };
  const csvContent = [
    headers.map(escape).join(","),
    ...rows.map((r) => r.map(escape).join(",")),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function downloadLetterPdf(letter: {
  letterNumber: string;
  type: string;
  category: string;
  subject: string;
  sender: string;
  recipient: string;
  letterDate: string;
  contentBody?: string | null;
  summary?: string | null;
}) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  doc.setFillColor(7, 27, 77);
  doc.rect(0, 0, 210, 32, "F");

  doc.setTextColor(244, 180, 0);
  doc.setFontSize(10);
  doc.text("KARANG TARUNA KECAMATAN CIKANCUNG", 20, 13);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text("SURAT RESMI ORGANISASI (E-LETTER)", 20, 22);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  let y = 46;

  const lines: Array<[string, string]> = [
    ["Nomor Surat", letter.letterNumber],
    ["Jenis / Kategori", `${letter.type} — ${letter.category}`],
    ["Tanggal Surat", new Date(letter.letterDate).toLocaleDateString("id-ID")],
    ["Pengirim", letter.sender],
    ["Penerima", letter.recipient],
    ["Perihal", letter.subject],
  ];

  for (const [label, val] of lines) {
    doc.setFont("helvetica", "bold");
    doc.text(`${label}:`, 20, y);
    doc.setFont("helvetica", "normal");
    const wrapped = doc.splitTextToSize(val, 130);
    doc.text(wrapped, 60, y);
    y += Math.max(7, wrapped.length * 6);
  }

  doc.setDrawColor(203, 213, 225);
  doc.line(20, y + 2, 190, y + 2);
  y += 12;

  const body = letter.contentBody || letter.summary || "-";
  const bodyLines = doc.splitTextToSize(body, 170);
  doc.text(bodyLines, 20, y);

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(
    "Dokumen dihasilkan melalui Portal Digital Karang Taruna Kecamatan Cikancung",
    20,
    282
  );

  doc.save(`${letter.letterNumber.replace(/[/\\]/g, "-")}.pdf`);
}

