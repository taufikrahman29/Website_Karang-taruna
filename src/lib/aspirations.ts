export const DEFAULT_ASPIRATION_CATEGORIES = [
  "Kepemudaan dan Organisasi",
  "Sosial dan Kemasyarakatan",
  "Pendidikan dan Pelatihan",
  "Lingkungan Hidup",
  "Infrastruktur dan Fasilitas Umum",
  "Kegiatan dan Program Karang Taruna",
  "Kritik dan Saran",
  "Lainnya",
];

export type AspirationStatusKey =
  | "MENUNGGU_VERIFIKASI"
  | "SEDANG_DITINJAU"
  | "DALAM_TINDAK_LANJUT"
  | "SELESAI"
  | "DITOLAK";

export const ASPIRATION_STATUS_META: Record<
  AspirationStatusKey,
  { label: string; badgeVariant: "amber" | "blue" | "sky" | "green" | "red"; step: number }
> = {
  MENUNGGU_VERIFIKASI: {
    label: "Menunggu Verifikasi",
    badgeVariant: "amber",
    step: 1,
  },
  SEDANG_DITINJAU: {
    label: "Sedang Ditinjau",
    badgeVariant: "blue",
    step: 2,
  },
  DALAM_TINDAK_LANJUT: {
    label: "Dalam Tindak Lanjut",
    badgeVariant: "sky",
    step: 3,
  },
  SELESAI: {
    label: "Selesai",
    badgeVariant: "green",
    step: 4,
  },
  DITOLAK: {
    label: "Ditolak",
    badgeVariant: "red",
    step: 4,
  },
};

export function normalizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

export function buildAspirationWhatsappUrl(params: {
  phone: string;
  name?: string;
  village?: string;
  category?: string;
  message?: string;
}): string | null {
  const normalized = normalizeWhatsappNumber(params.phone);
  if (!normalized) return null;

  const text = `HALO ADMIN KARANG TARUNA KECAMATAN CIKANCUNG

Saya ingin menyampaikan aspirasi.

Nama: ${params.name?.trim() || ""}
Asal Desa: ${params.village?.trim() || ""}
Kategori: ${params.category?.trim() || ""}
Isi Aspirasi: ${params.message?.trim() || ""}

Mohon aspirasi saya dapat ditindaklanjuti. Terima kasih.`;

  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

