import { DEFAULT_ASPIRATION_CATEGORIES } from "@/lib/aspirations";

export const FALLBACK_WEBSITE_SETTINGS = {
  id: "main",
  orgName: "Karang Taruna Kecamatan Cikancung",
  logoUrl: "/images/logo-karang-taruna.png",
  slogan: "PEMUDA BERGERAK. MASYARAKAT BERDAYA.",
  tagline: "Kolaborasi • Kepedulian • Pengabdian • Pemberdayaan",
  motto: "Muda Berkarya, Masyarakat Berdaya.",
  description:
    "Karang Taruna Kecamatan Cikancung merupakan wadah pengembangan generasi muda yang berorientasi pada penguatan kapasitas kepemudaan, pemberdayaan sosial, pengembangan potensi lokal, serta peningkatan partisipasi pemuda dalam pembangunan masyarakat.",
  vision:
    "Terwujudnya generasi muda Kecamatan Cikancung yang berkarakter, berdaya, inovatif, mandiri, dan berkontribusi nyata dalam pembangunan sosial kemasyarakatan.",
  missionJson: JSON.stringify([
    "Memperkuat kelembagaan dan tata kelola organisasi.",
    "Meningkatkan kualitas sumber daya manusia kepemudaan.",
    "Mendorong pemberdayaan ekonomi dan kewirausahaan pemuda.",
    "Mengembangkan kepedulian sosial dan semangat kemanusiaan.",
    "Membangun kolaborasi dengan pemerintah, dunia usaha, dan masyarakat.",
    "Memanfaatkan teknologi digital untuk kemajuan organisasi.",
  ]),
  chairpersonName: "Ketua Karang Taruna Kecamatan Cikancung",
  chairpersonTitle: "Ketua Karang Taruna Kecamatan Cikancung",
  chairpersonPhoto: "/images/logo-karang-taruna.png",
  chairpersonGreeting:
    "Selamat datang di Portal Digital Resmi Karang Taruna Kecamatan Cikancung. Pemuda Bergerak, Masyarakat Berdaya.",
  officeAddress:
    "Sekretariat Karang Taruna Kecamatan Cikancung, Kabupaten Bandung, Jawa Barat",
  email: "sekretariat@karangtarunacikancung.or.id",
  phone: "Diatur melalui Pengaturan Admin",
  whatsapp: "",
  aspirationWhatsapp: "",
  aspirationCategoriesJson: JSON.stringify(DEFAULT_ASPIRATION_CATEGORIES),
  instagramUrl: null,
  youtubeUrl: null,
  facebookUrl: null,
  tiktokUrl: null,
  heroImageUrl: "/images/hero-banner.svg",
  updatedAt: new Date(),
};

