export interface NavLinkItem {
  label: string;
  href: string;
  description?: string;
}

export interface NavGroup {
  label: string;
  href?: string;
  items?: NavLinkItem[];
}

export const ALL_15_MENUS: NavLinkItem[] = [
  { label: "Beranda", href: "/" },
  { label: "Tentang Kami", href: "/tentang-kami" },
  { label: "Kepengurusan", href: "/kepengurusan" },
  { label: "Karang Taruna Desa", href: "/desa" },
  { label: "Berita Terkini", href: "/berita" },
  { label: "Program Strategis", href: "/program" },
  { label: "Agenda Nasional & Daerah", href: "/agenda" },
  { label: "Pengabdian Masyarakat", href: "/pengabdian" },
  { label: "Pemberdayaan Pemuda", href: "/pemberdayaan" },
  { label: "Prestasi & Penghargaan", href: "/prestasi" },
  { label: "Galeri Multimedia", href: "/galeri" },
  { label: "Transparansi Organisasi", href: "/transparansi" },
  { label: "Kemitraan Strategis", href: "/kemitraan" },
  { label: "Pusat Unduhan", href: "/unduhan" },
  { label: "Hubungi Kami", href: "/hubungi-kami" },
];

export const HEADER_NAV_GROUPS: NavGroup[] = [
  { label: "Beranda", href: "/" },
  {
    label: "Organisasi",
    items: [
      {
        label: "Tentang Kami",
        href: "/tentang-kami",
        description: "Profil, visi, misi, dan identitas resmi organisasi",
      },
      {
        label: "Kepengurusan",
        href: "/kepengurusan",
        description: "Struktur kepengurusan dan bidang kerja kecamatan",
      },
      {
        label: "Karang Taruna Desa",
        href: "/desa",
        description: "Direktori jaringan Karang Taruna 9 desa se-Cikancung",
      },
    ],
  },
  {
    label: "Program & Aksi",
    items: [
      {
        label: "Program Strategis",
        href: "/program",
        description: "6 program unggulan pembangunan kepemudaan",
      },
      {
        label: "Pengabdian Masyarakat",
        href: "/pengabdian",
        description: "Gerakan sosial, kemanusiaan, dan bakti lingkungan",
      },
      {
        label: "Pemberdayaan Pemuda",
        href: "/pemberdayaan",
        description: "Inkubasi UMKM, vokasi, dan ekonomi kreatif pemuda",
      },
      {
        label: "Prestasi & Penghargaan",
        href: "/prestasi",
        description: "Apresiasi dan capaian karya pemuda Cikancung",
      },
    ],
  },
  {
    label: "Publikasi",
    items: [
      {
        label: "Berita Terkini",
        href: "/berita",
        description: "Warta resmi kegiatan dan publikasi organisasi",
      },
      {
        label: "Agenda Nasional & Daerah",
        href: "/agenda",
        description: "Kalender kegiatan dan pendaftaran peserta",
      },
      {
        label: "Galeri Multimedia",
        href: "/galeri",
        description: "Dokumentasi foto dan video kegiatan pemuda",
      },
    ],
  },
  {
    label: "Layanan & Transparansi",
    items: [
      {
        label: "Transparansi Organisasi",
        href: "/transparansi",
        description: "Laporan program, rekap sosial, dan akuntabilitas",
      },
      {
        label: "Kemitraan Strategis",
        href: "/kemitraan",
        description: "Kolaborasi mitra pemerintah, swasta, dan komunitas",
      },
      {
        label: "Pusat Unduhan",
        href: "/unduhan",
        description: "Dokumen pedoman, template surat, dan arsip publik",
      },
      {
        label: "Aspirasi Digital",
        href: "/aspirasi",
        description: "Sampaikan aspirasi via WhatsApp atau formulir bertiket",
      },
      {
        label: "Tracking Aspirasi",
        href: "/aspirasi/tracking",
        description: "Pantau status dan riwayat tindak lanjut tiket",
      },
      {
        label: "Hubungi Kami",
        href: "/hubungi-kami",
        description: "Kontak resmi sekretariat dan kanal layanan publik",
      },
    ],
  },
];

