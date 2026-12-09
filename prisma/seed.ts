import {
  PrismaClient,
  Role,
  OfficialLevel,
  MemberStatus,
  ProgramStatus,
  NewsCategory,
  PublishStatus,
  AgendaScope,
  AgendaStatus,
  LetterType,
  LetterCategory,
  LetterStatus,
  ReportType,
  ReportStatus,
  DocumentCategory,
  AccessLevel,
  AspirationStatus,
  PartnerSector,
  PartnershipStatus,
  MediaType,
  TransparencyCategory,
  AchievementLevel,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Portal Digital Karang Taruna Kecamatan Cikancung...");

  // 1. Website Settings
  const missions = [
    "Memperkuat kelembagaan dan tata kelola organisasi.",
    "Meningkatkan kualitas sumber daya manusia kepemudaan.",
    "Mendorong pemberdayaan ekonomi dan kewirausahaan pemuda.",
    "Mengembangkan kepedulian sosial dan semangat kemanusiaan.",
    "Membangun kolaborasi dengan pemerintah, dunia usaha, dan masyarakat.",
    "Memanfaatkan teknologi digital untuk kemajuan organisasi.",
  ];

  await prisma.websiteSetting.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      orgName: "Karang Taruna Kecamatan Cikancung",
      logoUrl: "/images/logo-karang-taruna.png",
      slogan: "PEMUDA BERGERAK. MASYARAKAT BERDAYA.",
      tagline: "Kolaborasi • Kepedulian • Pengabdian • Pemberdayaan",
      motto: "Muda Berkarya, Masyarakat Berdaya.",
      description:
        "Karang Taruna Kecamatan Cikancung merupakan wadah pengembangan generasi muda yang berorientasi pada penguatan kapasitas kepemudaan, pemberdayaan sosial, pengembangan potensi lokal, serta peningkatan partisipasi pemuda dalam pembangunan masyarakat.\n\nMelalui semangat kebersamaan, gotong royong, dan solidaritas sosial, Karang Taruna Kecamatan Cikancung berkomitmen membangun ekosistem kepemudaan yang aktif, inovatif, mandiri, dan berdaya saing.",
      vision:
        "Terwujudnya generasi muda Kecamatan Cikancung yang berkarakter, berdaya, inovatif, mandiri, dan berkontribusi nyata dalam pembangunan sosial kemasyarakatan.",
      missionJson: JSON.stringify(missions),
      chairpersonName: "Ketua Karang Taruna Kecamatan Cikancung (Diperbarui via Admin)",
      chairpersonTitle: "Ketua Karang Taruna Kecamatan Cikancung",
      chairpersonPhoto: "/images/logo-karang-taruna.png",
      chairpersonGreeting:
        "Assalamu'alaikum Warahmatullahi Wabarakatuh, Salam Kesetiakawanan Sosial.\n\nSelamat datang di Portal Digital Resmi Karang Taruna Kecamatan Cikancung. Kehadiran ekosistem digital ini merupakan komitmen nyata kita bersama dalam mewujudkan tata kelola organisasi kepemudaan yang modern, transparan, akuntabel, dan terhubung hingga tingkat desa.\n\nMari jadikan ruang kolaborasi ini sebagai pusat penggerak inovasi sosial, pemberdayaan ekonomi pemuda, serta pengabdian tulus bagi masyarakat Kecamatan Cikancung. Pemuda Bergerak, Masyarakat Berdaya.",
      officeAddress:
        "Sekretariat Karang Taruna Kecamatan Cikancung, Kabupaten Bandung, Jawa Barat",
      email: "sekretariat@karangtarunacikancung.or.id",
      phone: "Diatur melalui Pengaturan Admin",
      whatsapp: "",
      heroImageUrl: "/images/hero-banner.svg",
    },
  });

  // 2. Villages (9 Desa di Kecamatan Cikancung — data pengurus dikosongkan agar diisi resmi melalui Admin)
  const villageNames = [
    { name: "Desa Cikancung", slug: "cikancung", code: "KT-DS-01" },
    { name: "Desa Cikasungka", slug: "cikasungka", code: "KT-DS-02" },
    { name: "Desa Cihanyir", slug: "cihanyir", code: "KT-DS-03" },
    { name: "Desa Ciluluk", slug: "ciluluk", code: "KT-DS-04" },
    { name: "Desa Hegarmanah", slug: "hegarmanah", code: "KT-DS-05" },
    { name: "Desa Mandalasari", slug: "mandalasari", code: "KT-DS-06" },
    { name: "Desa Mekarlaksana", slug: "mekarlaksana", code: "KT-DS-07" },
    { name: "Desa Srirahayu", slug: "srirahayu", code: "KT-DS-08" },
    { name: "Desa Tanjunglaya", slug: "tanjunglaya", code: "KT-DS-09" },
  ];

  const villages: Record<string, string> = {};
  for (const v of villageNames) {
    const created = await prisma.village.upsert({
      where: { slug: v.slug },
      update: {},
      create: {
        name: v.name,
        slug: v.slug,
        code: v.code,
        logoUrl: "/images/logo-karang-taruna.png",
        chairpersonName: null, // Tidak mengarang data pengurus resmi
        chairpersonPhone: null,
        email: null,
        address: `Sekretariat Karang Taruna ${v.name}, Kec. Cikancung, Kab. Bandung`,
        period: "2024–2029",
        profile: `Unit organisasi Karang Taruna tingkat ${v.name} yang menjadi ujung tombak penggerak kepemudaan, kegiatan sosial, dan pemberdayaan masyarakat di wilayah ${v.name}. Data lengkap pengurus dan program kerja dikelola langsung oleh Admin ${v.name}.`,
        vision: `Menjadikan pemuda ${v.name} sebagai pelopor kesetiakawanan sosial dan kemandirian masyarakat.`,
        mission:
          "1. Menggerakkan partisipasi pemuda RW/Dusun.\n2. Melaksanakan program sosial dan lingkungan.\n3. Mengembangkan potensi ekonomi kreatif pemuda desa.",
        workPrograms: JSON.stringify([
          "Pendataan Anggota & Penguatan Kelembagaan Karang Taruna Unit RW",
          "Gerakan Bakti Sosial & Kepedulian Lingkungan Desa",
          "Pelatihan Kewirausahaan Pemuda Berbasis Potensi Desa",
        ]),
        isActive: true,
      },
    });
    villages[v.slug] = created.id;
  }

  // 3. Users (RBAC Accounts)
  const fallbackPass = crypto.randomBytes(12).toString("hex");
  const defaultPassword = process.env.SEED_DEFAULT_PASSWORD || fallbackPass;
  const kartaAdminPassword = process.env.SEED_ADMIN_PASSWORD || fallbackPass;
  if (!process.env.SEED_ADMIN_PASSWORD) {
    console.warn(
      "[seed] PERINGATAN: SEED_ADMIN_PASSWORD belum disetel di environment variables."
    );
  }
  const defaultPasswordHash = await bcrypt.hash(defaultPassword, 10);
  const kartaAdminHash = await bcrypt.hash(kartaAdminPassword, 10);

  await prisma.user.upsert({
    where: { email: "karta26@karangtarunacikancung.or.id" },
    update: {
      username: "karta26",
      role: Role.SUPER_ADMIN,
      isActive: true,
      ...(process.env.SEED_ADMIN_PASSWORD ? { passwordHash: kartaAdminHash } : {}),
    },
    create: {
      name: "Admin Karang Taruna (Karta26)",
      username: "karta26",
      email: "karta26@karangtarunacikancung.or.id",
      passwordHash: kartaAdminHash,
      role: Role.SUPER_ADMIN,
      isActive: true,
    },
  });

  const superAdmin = await prisma.user.upsert({
    where: { email: "superadmin@karangtarunacikancung.or.id" },
    update: {},
    create: {
      name: "Super Administrator",
      email: "superadmin@karangtarunacikancung.or.id",
      passwordHash: defaultPasswordHash,
      role: Role.SUPER_ADMIN,
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "admin.kecamatan@karangtarunacikancung.or.id" },
    update: {},
    create: {
      name: "Admin Kecamatan Cikancung",
      email: "admin.kecamatan@karangtarunacikancung.or.id",
      passwordHash: defaultPasswordHash,
      role: Role.ADMIN_KECAMATAN,
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "sekretariat@karangtarunacikancung.or.id" },
    update: {},
    create: {
      name: "Sekretariat Karang Taruna",
      email: "sekretariat@karangtarunacikancung.or.id",
      passwordHash: defaultPasswordHash,
      role: Role.SEKRETARIAT,
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "admin.cikancung@karangtarunacikancung.or.id" },
    update: {},
    create: {
      name: "Admin Desa Cikancung",
      email: "admin.cikancung@karangtarunacikancung.or.id",
      passwordHash: defaultPasswordHash,
      role: Role.ADMIN_DESA,
      villageId: villages["cikancung"],
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "humas@karangtarunacikancung.or.id" },
    update: {},
    create: {
      name: "Tim Humas & Publikasi",
      email: "humas@karangtarunacikancung.or.id",
      passwordHash: defaultPasswordHash,
      role: Role.HUMAS,
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "bendahara@karangtarunacikancung.or.id" },
    update: {},
    create: {
      name: "Bendahara Organisasi",
      email: "bendahara@karangtarunacikancung.or.id",
      passwordHash: defaultPasswordHash,
      role: Role.BENDAHARA,
      isActive: true,
    },
  });

  // 4. Structural Officials Template (tidak mengarang nama pejabat resmi)
  const existingOfficials = await prisma.official.count();
  if (existingOfficials === 0) {
    const structureTemplate = [
      {
        fullName: "Menunggu Pengisian Data Resmi",
        position: "Ketua Karang Taruna Kecamatan",
        division: "Pimpinan Harian",
        orderIndex: 1,
        bio: "Pimpinan tertinggi organisasi tingkat kecamatan yang mengoordinasikan seluruh bidang dan Karang Taruna Desa.",
      },
      {
        fullName: "Menunggu Pengisian Data Resmi",
        position: "Wakil Ketua",
        division: "Pimpinan Harian",
        orderIndex: 2,
        bio: "Membantu Ketua dalam koordinasi program lintas bidang dan pembinaan Karang Taruna Desa.",
      },
      {
        fullName: "Menunggu Pengisian Data Resmi",
        position: "Sekretaris Kecamatan",
        division: "Kesekretariatan",
        orderIndex: 3,
        bio: "Mengelola tata kelola administrasi, persuratan (E-Letter), dan arsip kelembagaan.",
      },
      {
        fullName: "Menunggu Pengisian Data Resmi",
        position: "Bendahara Kecamatan",
        division: "Keuangan & Transparansi",
        orderIndex: 4,
        bio: "Mengelola keuangan organisasi secara transparan dan akuntabel.",
      },
      {
        fullName: "Menunggu Pengisian Data Resmi",
        position: "Koordinator Bidang Sosial & Kemanusiaan",
        division: "Bidang Sosial & Pengabdian",
        orderIndex: 5,
        bio: "Menggerakkan program Cikancung Peduli, tanggap bencana, dan santunan sosial.",
      },
      {
        fullName: "Menunggu Pengisian Data Resmi",
        position: "Koordinator Bidang Ekonomi & UMKM",
        division: "Bidang Pemberdayaan Ekonomi",
        orderIndex: 6,
        bio: "Mendorong kemandirian ekonomi pemuda melalui program Pemuda Berdaya.",
      },
      {
        fullName: "Menunggu Pengisian Data Resmi",
        position: "Koordinator Bidang Lingkungan Hidup",
        division: "Bidang Lingkungan & Kebersihan",
        orderIndex: 7,
        bio: "Menginisiasi program Cikancung Hijau, pengelolaan sampah, dan penghijauan.",
      },
      {
        fullName: "Menunggu Pengisian Data Resmi",
        position: "Koordinator Bidang Digital & Publikasi",
        division: "Bidang Teknologi & Humas",
        orderIndex: 8,
        bio: "Mengelola Digital Youth Movement, literasi digital, serta informasi publik.",
      },
    ];

    for (const off of structureTemplate) {
      await prisma.official.create({
        data: {
          ...off,
          level: OfficialLevel.KECAMATAN,
          period: "2024–2029",
          history: "Slot struktur organisasi siap diperbarui melalui modul E-Organization.",
          isActive: true,
        },
      });
    }
  }

  // 5. Six Strategic Programs (Program Strategis Organisasi)
  const programsData = [
    {
      title: "Cikancung Peduli",
      slug: "cikancung-peduli",
      category: "Sosial & Kemanusiaan",
      tagline: "Gerakan sosial, santunan, dan kemanusiaan.",
      description:
        "Program aksi cepat tanggap sosial dan solidaritas kemanusiaan Karang Taruna Kecamatan Cikancung untuk membantu masyarakat prasejahtera, penyandang disabilitas, lansia, serta korban bencana alam melalui gerakan gotong royong pemuda lintas desa.",
      objectives:
        "1. Menghimpun dan menyalurkan bantuan sosial secara tepat sasaran dan transparan.\n2. Membentuk tim relawan pemuda siaga bencana tingkat kecamatan dan desa.\n3. Menguatkan nilai kesetiakawanan sosial di tengah masyarakat.",
      status: ProgramStatus.ACTIVE,
      progress: 75,
      location: "Seluruh Desa di Kecamatan Cikancung",
      picName: "Bidang Sosial & Kemanusiaan",
      coverImage: "/images/program-peduli.svg",
      activitiesJson: JSON.stringify([
        { title: "Santunan Sosial & Paket Sembako Terpadu", date: "Triwulan I & III", status: "Berjalan" },
        { title: "Pembentukan Relawan Pemuda Tanggap Bencana", date: "Berkelanjutan", status: "Aktif" },
        { title: "Aksi Donor Darah & Bakti Kesehatan Masyarakat", date: "Semester I & II", status: "Terjadwal" },
      ]),
      orderIndex: 1,
    },
    {
      title: "Pemuda Berdaya",
      slug: "pemuda-berdaya",
      category: "Ekonomi & Kewirausahaan",
      tagline: "UMKM, kewirausahaan, dan ekonomi kreatif.",
      description:
        "Ekosistem inkubasi bisnis, pendampingan UMKM pemuda, pelatihan keterampilan vokasi, dan perluasan akses pasar bagi produk lokal unggulan Kecamatan Cikancung agar pemuda berdaya secara ekonomi.",
      objectives:
        "1. Meningkatkan kapasitas wirausaha muda melalui pelatihan manajemen dan legalitas usaha.\n2. Memfasilitasi promosi dan pemasaran produk UMKM pemuda desa.\n3. Membangun jejaring kemitraan usaha bersama sektor swasta dan pemerintah.",
      status: ProgramStatus.ACTIVE,
      progress: 68,
      location: "Sentra UMKM Desa & Kecamatan Cikancung",
      picName: "Bidang Ekonomi Kreatif & UMKM",
      coverImage: "/images/program-berdaya.svg",
      activitiesJson: JSON.stringify([
        { title: "Klinik UMKM & Pendampingan NIB/PIRT Pemuda", date: "Bulanan", status: "Berjalan" },
        { title: "Bazar Ekonomi Kreatif Pemuda Cikancung", date: "Semester II", status: "Terjadwal" },
        { title: "Pelatihan Branding & Pemasaran Produk Lokal", date: "Triwulan II", status: "Aktif" },
      ]),
      orderIndex: 2,
    },
    {
      title: "Cikancung Hijau",
      slug: "cikancung-hijau",
      category: "Lingkungan Hidup",
      tagline: "Lingkungan, kebersihan, dan penghijauan.",
      description:
        "Gerakan kolaboratif pelestarian lingkungan hidup melalui penanaman pohon produktif, edukasi pemilahan sampah berbasis bank sampah pemuda, dan aksi bersih daerah aliran sungai serta fasilitas publik.",
      objectives:
        "1. Mendorong terbentuknya unit bank sampah pemuda di setiap desa.\n2. Melaksanakan penanaman bibit pohon di lahan kritis dan ruang terbuka hijau.\n3. Meningkatkan kesadaran ekologis generasi muda.",
      status: ProgramStatus.ACTIVE,
      progress: 70,
      location: "9 Desa Kecamatan Cikancung",
      picName: "Bidang Lingkungan Hidup",
      coverImage: "/images/program-hijau.svg",
      activitiesJson: JSON.stringify([
        { title: "Gerakan Tanam Seribu Pohon Lintas Desa", date: "Musim Penghujan", status: "Berjalan" },
        { title: "Aksi Jumat Bersih & Normalisasi Saluran Air", date: "Mingguan", status: "Aktif" },
        { title: "Workshop Pengolahan Sampah Organik & Bank Sampah", date: "Triwulan II", status: "Terjadwal" },
      ]),
      orderIndex: 3,
    },
    {
      title: "Pemimpin Muda",
      slug: "pemimpin-muda",
      category: "Kaderisasi & Kepemimpinan",
      tagline: "Pendidikan kepemimpinan dan kaderisasi.",
      description:
        "Program kaderisasi berjenjang dan pendidikan kepemimpinan untuk mencetak pengurus Karang Taruna yang berintegritas, memahami tata kelola organisasi, komunikasi publik, serta kepemimpinan sosial.",
      objectives:
        "1. Menyelenggarakan Latihan Kepemimpinan Dasar (LKD) bagi pengurus desa dan unit RW.\n2. Membentuk kader penggerak pembangunan partisipatif.\n3. Menyiapkan regenerasi kepemimpinan organisasi yang berkualitas.",
      status: ProgramStatus.ACTIVE,
      progress: 80,
      location: "Aula Kecamatan Cikancung",
      picName: "Bidang Kaderisasi & Organisasi",
      coverImage: "/images/program-pemimpin.svg",
      activitiesJson: JSON.stringify([
        { title: "Sekolah Kepemimpinan Karang Taruna (SKKT)", date: "Semester I", status: "Berjalan" },
        { title: "Rapat Kerja & Penguatan Kapasitas Pengurus Desa", date: "Tahunan", status: "Selesai" },
        { title: "Forum Diskusi Kebijakan Publik & Kepemudaan", date: "Triwulanan", status: "Aktif" },
      ]),
      orderIndex: 4,
    },
    {
      title: "Digital Youth Movement",
      slug: "digital-youth-movement",
      category: "Teknologi & Inovasi",
      tagline: "Literasi digital, teknologi, dan inovasi.",
      description:
        "Inisiatif transformasi digital kepemudaan melalui penguatan literasi digital, keamanan siber, pembuatan konten positif, pemanfaatan portal organisasi terpadu, serta pelatihan keterampilan teknologi bagi pemuda desa.",
      objectives:
        "1. Mengintegrasikan administrasi Karang Taruna kecamatan dan desa dalam satu portal digital.\n2. Melatih pemuda desa dalam bidang desain grafis, media digital, dan pemasaran daring.\n3. Membangun budaya informasi yang akurat dan menangkal disinformasi.",
      status: ProgramStatus.ACTIVE,
      progress: 85,
      location: "Kecamatan Cikancung & Ruang Komunitas Digital",
      picName: "Bidang Teknologi, Informasi & Humas",
      coverImage: "/images/program-digital.svg",
      activitiesJson: JSON.stringify([
        { title: "Implementasi Portal Digital & E-Membership", date: "Berjalan", status: "Aktif" },
        { title: "Kelas Literasi Digital & Konten Kreator Desa", date: "Bulanan", status: "Berjalan" },
        { title: "Pelatihan Administrasi Digital Karang Taruna Desa", date: "Triwulan II", status: "Aktif" },
      ]),
      orderIndex: 5,
    },
    {
      title: "Cikancung Youth Festival",
      slug: "cikancung-youth-festival",
      category: "Olahraga, Seni & Budaya",
      tagline: "Olahraga, seni, budaya, dan kreativitas.",
      description:
        "Festival tahunan kebanggaan pemuda Kecamatan Cikancung yang memadukan turnamen olahraga kepemudaan, pentas seni tradisi Sunda dan kontemporer, pameran karya kreatif, serta panggung apresiasi pemuda berprestasi.",
      objectives:
        "1. Menjadi ruang ekspresi positif bakat olahraga, seni, dan budaya pemuda.\n2. Mempererat persaudaraan antar Karang Taruna Desa se-Kecamatan Cikancung.\n3. Melestarikan seni budaya lokal dalam kemasan modern.",
      status: ProgramStatus.PLANNED,
      progress: 45,
      location: "Lapangan Utama Kecamatan Cikancung",
      picName: "Bidang Olahraga, Seni & Budaya",
      coverImage: "/images/program-festival.svg",
      activitiesJson: JSON.stringify([
        { title: "Turnamen Olahraga Antar Karang Taruna Desa", date: "Agustus – September", status: "Persiapan" },
        { title: "Panggung Kreasi Seni & Budaya Lokal Cikancung", date: "Puncak Festival", status: "Terjadwal" },
        { title: "Penganugerahan Pemuda Inspiratif Cikancung", date: "Penutupan", status: "Terjadwal" },
      ]),
      orderIndex: 6,
    },
  ];

  const programMap: Record<string, string> = {};
  for (const p of programsData) {
    const created = await prisma.program.upsert({
      where: { slug: p.slug },
      update: {},
      create: p,
    });
    programMap[p.slug] = created.id;
  }

  // 6. News / Publications (5 articles across categories)
  const newsData = [
    {
      title: "Peluncuran Portal Digital Karang Taruna Kecamatan Cikancung untuk Tata Kelola Terpadu",
      slug: "peluncuran-portal-digital-karang-taruna-cikancung",
      excerpt:
        "Karang Taruna Kecamatan Cikancung menghadirkan sistem informasi dan manajemen organisasi terpadu yang menghubungkan pengurus kecamatan, sembilan desa, serta masyarakat.",
      content:
        "Dalam upaya mewujudkan organisasi kepemudaan yang modern, transparan, dan akuntabel, Karang Taruna Kecamatan Cikancung resmi mengembangkan Portal Digital Terintegrasi.\n\nPortal ini menggabungkan tiga pilar utama: Portal Informasi Publik, Sistem Manajemen Organisasi (E-Organization, E-Membership, E-Letter, E-Reporting, E-Archive), serta Jaringan Pemuda Desa.\n\nMelalui sistem ini, setiap Karang Taruna Desa dapat mengelola profil organisasi, melaporkan kegiatan secara terstruktur, serta memperluas kolaborasi lintas wilayah menuju Cikancung yang berdaya.",
      category: NewsCategory.BERITA,
      coverImage: "/images/news-portal.svg",
      status: PublishStatus.PUBLISHED,
      publishedAt: new Date("2026-11-15T09:00:00Z"),
      isFeatured: true,
      authorId: superAdmin.id,
      programId: programMap["digital-youth-movement"],
    },
    {
      title: "Gerakan Cikancung Peduli: Sinergi Pemuda Lintas Desa dalam Aksi Solidaritas Sosial",
      slug: "gerakan-cikancung-peduli-sinergi-pemuda-lintas-desa",
      excerpt:
        "Melalui program Cikancung Peduli, pemuda dari berbagai desa bergerak bersama menyiapkan jaringan relawan sosial dan layanan kepedulian masyarakat.",
      content:
        "Kesetiakawanan sosial merupakan jati diri Karang Taruna. Melalui program strategis Cikancung Peduli, koordinasi antar unit desa diperkuat untuk merespons kebutuhan sosial dan kemanusiaan secara cepat.\n\nKegiatan mencakup pemetaan kebutuhan warga rentan, aksi bakti sosial berkala, serta kesiapsiagaan relawan muda menghadapi musim penghujan di wilayah Kecamatan Cikancung.",
      category: NewsCategory.PENGABDIAN,
      coverImage: "/images/program-peduli.svg",
      status: PublishStatus.PUBLISHED,
      publishedAt: new Date("2026-11-22T10:00:00Z"),
      isFeatured: true,
      authorId: superAdmin.id,
      programId: programMap["cikancung-peduli"],
    },
    {
      title: "Penguatan Ekosistem UMKM Pemuda Desa melalui Program Pemuda Berdaya",
      slug: "penguatan-ekosistem-umkm-pemuda-desa-pemuda-berdaya",
      excerpt:
        "Mendorong kemandirian ekonomi generasi muda melalui pendampingan usaha mikro, inovasi kemasan produk lokal, dan pemanfaatan pemasaran digital.",
      content:
        "Program Pemuda Berdaya hadir untuk menjembatani potensi kreatif generasi muda di Kecamatan Cikancung dengan peluang ekonomi modern.\n\nFokus utama meliputi pendampingan perizinan usaha, peningkatan kualitas produk kuliner dan kerajinan desa, serta kolaborasi pemasaran digital yang melibatkan jaringan Karang Taruna di sembilan desa.",
      category: NewsCategory.PEMBERDAYAAN,
      coverImage: "/images/program-berdaya.svg",
      status: PublishStatus.PUBLISHED,
      publishedAt: new Date("2026-11-28T08:30:00Z"),
      isFeatured: false,
      authorId: superAdmin.id,
      programId: programMap["pemuda-berdaya"],
    },
    {
      title: "Konsolidasi Kader Pemimpin Muda: Membangun Standar Tata Kelola Organisasi Desa",
      slug: "konsolidasi-kader-pemimpin-muda-tata-kelola-desa",
      excerpt:
        "Penguatan kapasitas administrasi, manajemen program kerja, dan kepemimpinan kolaboratif bagi jajaran pengurus Karang Taruna tingkat desa.",
      content:
        "Kualitas organisasi ditentukan oleh kesiapan sumber daya manusianya. Melalui program Pemimpin Muda, Karang Taruna Kecamatan Cikancung menyusun standar pembinaan administrasi dan pelaporan berbasis digital.\n\nSetiap desa didorong untuk mengoptimalkan modul E-Reporting dan E-Archive guna menjaga akuntabilitas program kerja.",
      category: NewsCategory.PRESTASI,
      coverImage: "/images/program-pemimpin.svg",
      status: PublishStatus.PUBLISHED,
      publishedAt: new Date("2026-12-02T11:00:00Z"),
      isFeatured: false,
      authorId: superAdmin.id,
      programId: programMap["pemimpin-muda"],
    },
  ];

  for (const n of newsData) {
    await prisma.news.upsert({
      where: { slug: n.slug },
      update: {},
      create: n,
    });
  }

  // 7. Agendas
  const agendasData = [
    {
      title: "Rapat Koordinasi Karang Taruna Kecamatan & 9 Desa se-Cikancung",
      slug: "rakor-karang-taruna-kecamatan-dan-desa",
      description:
        "Agenda konsolidasi program kerja tahunan, sinkronisasi pendataan anggota (E-Membership), serta pembaruan data resmi pengurus Karang Taruna Desa.",
      scope: AgendaScope.KECAMATAN,
      category: "Konsolidasi Organisasi",
      location: "Aula Kecamatan Cikancung",
      startDate: new Date("2026-12-20T09:00:00Z"),
      endDate: new Date("2026-12-20T13:00:00Z"),
      maxParticipants: 100,
      invitationNote: "Terbuka bagi Ketua, Sekretaris, dan Admin Portal masing-masing Karang Taruna Desa.",
      reminderNote: "Mohon membawa rekap struktur pengurus desa untuk diinput ke sistem.",
      coverImage: "/images/program-pemimpin.svg",
      status: AgendaStatus.UPCOMING,
    },
    {
      title: "Workshop Digital Youth Movement: Administrasi & Media Sosial Organisasi",
      slug: "workshop-digital-youth-movement-administrasi-media",
      description:
        "Pelatihan intensif penggunaan modul E-Letter, E-Reporting, dan strategi komunikasi publik yang profesional bagi tim Humas dan Sekretariat desa.",
      scope: AgendaScope.KECAMATAN,
      category: "Literasi Digital",
      location: "Gedung Serbaguna Cikancung",
      startDate: new Date("2026-12-27T08:30:00Z"),
      endDate: new Date("2026-12-27T15:00:00Z"),
      maxParticipants: 80,
      invitationNote: "Perwakilan maksimal 5 pemuda per desa.",
      reminderNote: "Peserta diharapkan membawa laptop atau perangkat seluler.",
      coverImage: "/images/program-digital.svg",
      status: AgendaStatus.UPCOMING,
    },
    {
      title: "Peringatan Bulan Bakti Karang Taruna Tingkat Kabupaten & Daerah",
      slug: "bulan-bakti-karang-taruna-daerah",
      description:
        "Partisipasi kontingen Karang Taruna Kecamatan Cikancung dalam rangkaian bakti sosial, pameran UMKM pemuda, dan temu karya tingkat daerah.",
      scope: AgendaScope.DAERAH,
      category: "Pengabdian Masyarakat",
      location: "Kabupaten Bandung",
      startDate: new Date("2027-01-15T08:00:00Z"),
      endDate: new Date("2027-01-16T16:00:00Z"),
      maxParticipants: 150,
      invitationNote: "Terbuka bagi delegasi pemuda dan pelaku UMKM binaan desa.",
      coverImage: "/images/program-peduli.svg",
      status: AgendaStatus.UPCOMING,
    },
    {
      title: "Forum Kepemudaan Nasional & Penguatan Jaringan Sosial Pemuda",
      slug: "forum-kepemudaan-nasional-jaringan-sosial",
      description:
        "Agenda nasional sinkronisasi program pemberdayaan kepemudaan dan kesetiakawanan sosial yang diikuti perwakilan Karang Taruna daerah.",
      scope: AgendaScope.NASIONAL,
      category: "Agenda Nasional",
      location: "Jakarta / Daring Nasional",
      startDate: new Date("2027-02-10T09:00:00Z"),
      endDate: new Date("2027-02-10T17:00:00Z"),
      maxParticipants: 50,
      invitationNote: "Pendaftaran delegasi melalui Sekretariat Kecamatan.",
      coverImage: "/images/news-portal.svg",
      status: AgendaStatus.UPCOMING,
    },
  ];

  for (const a of agendasData) {
    await prisma.agenda.upsert({
      where: { slug: a.slug },
      update: {},
      create: a,
    });
  }

  // 8. Gallery Items
  const existingGallery = await prisma.galleryItem.count();
  if (existingGallery === 0) {
    await prisma.galleryItem.createMany({
      data: [
        {
          title: "Identitas Visual Portal Digital Karang Taruna Cikancung",
          description: "Peluncuran ekosistem digital organisasi tingkat kecamatan.",
          mediaType: MediaType.PHOTO,
          mediaUrl: "/images/news-portal.svg",
          category: "Kelembagaan",
          eventDate: new Date("2026-11-15"),
          programId: programMap["digital-youth-movement"],
          isFeatured: true,
        },
        {
          title: "Aksi Kemanusiaan Program Cikancung Peduli",
          description: "Dokumentasi visual program pengabdian dan solidaritas sosial.",
          mediaType: MediaType.PHOTO,
          mediaUrl: "/images/program-peduli.svg",
          category: "Sosial",
          eventDate: new Date("2026-11-22"),
          programId: programMap["cikancung-peduli"],
          isFeatured: true,
        },
        {
          title: "Inkubasi Kewirausahaan Pemuda Berdaya",
          description: "Program pengembangan UMKM dan ekonomi kreatif pemuda desa.",
          mediaType: MediaType.PHOTO,
          mediaUrl: "/images/program-berdaya.svg",
          category: "Pemberdayaan",
          eventDate: new Date("2026-11-28"),
          programId: programMap["pemuda-berdaya"],
          isFeatured: true,
        },
        {
          title: "Gerakan Pelestarian Lingkungan Cikancung Hijau",
          description: "Aksi penghijauan dan pengelolaan kebersihan lingkungan desa.",
          mediaType: MediaType.PHOTO,
          mediaUrl: "/images/program-hijau.svg",
          category: "Lingkungan",
          eventDate: new Date("2026-12-01"),
          programId: programMap["cikancung-hijau"],
          isFeatured: false,
        },
      ],
    });
  }

  // 9. Document Archive (Public & Internal templates)
  const existingDocs = await prisma.documentArchive.count();
  if (existingDocs === 0) {
    await prisma.documentArchive.createMany({
      data: [
        {
          title: "Pedoman Umum Tata Kelola Organisasi Karang Taruna",
          description: "Dokumen rujukan tata kelola kelembagaan, tugas pokok, dan fungsi kepengurusan tingkat kecamatan dan desa.",
          category: DocumentCategory.PEDOMAN,
          fileUrl: "/docs/pedoman-organisasi-karang-taruna.txt",
          fileName: "pedoman-organisasi-karang-taruna.txt",
          fileSize: 2048,
          mimeType: "text/plain",
          accessLevel: AccessLevel.PUBLIC,
          uploadedById: superAdmin.id,
        },
        {
          title: "Template Proposal Pengajuan Kemitraan & Kolaborasi Program",
          description: "Format resmi pengajuan kerja sama kegiatan dengan pemerintah, dunia usaha, akademisi, dan komunitas.",
          category: DocumentCategory.TEMPLATE_SURAT,
          fileUrl: "/docs/template-proposal-kemitraan.txt",
          fileName: "template-proposal-kemitraan.txt",
          fileSize: 1536,
          mimeType: "text/plain",
          accessLevel: AccessLevel.PUBLIC,
          uploadedById: superAdmin.id,
        },
        {
          title: "Format Laporan Pertanggungjawaban (LPJ) Kegiatan Desa",
          description: "Standar penyusunan laporan kegiatan Karang Taruna Desa untuk diunggah pada modul E-Reporting.",
          category: DocumentCategory.LAPORAN,
          fileUrl: "/docs/format-lpj-kegiatan-desa.txt",
          fileName: "format-lpj-kegiatan-desa.txt",
          fileSize: 1792,
          mimeType: "text/plain",
          accessLevel: AccessLevel.PUBLIC,
          uploadedById: superAdmin.id,
        },
        {
          title: "Dokumen Internal Rencana Kerja Sekretariat (Akses Terbatas)",
          description: "Arsip internal pengelolaan surat-menyurat dan verifikasi administrasi pengurus.",
          category: DocumentCategory.SK_PENGURUS,
          fileUrl: "/docs/rencana-kerja-sekretariat.txt",
          fileName: "rencana-kerja-sekretariat.txt",
          fileSize: 1024,
          mimeType: "text/plain",
          accessLevel: AccessLevel.INTERNAL,
          uploadedById: superAdmin.id,
        },
      ],
    });
  }

  // 10. Transparency Records (tidak mengarang nominal keuangan fiktif; menggunakan catatan kerangka akuntabilitas)
  const existingTransparency = await prisma.transparencyRecord.count();
  if (existingTransparency === 0) {
    await prisma.transparencyRecord.createMany({
      data: [
        {
          title: "Kerangka Pelaporan Program Strategis Kecamatan Cikancung Tahun 2026",
          fiscalYear: 2026,
          category: TransparencyCategory.PROGRAM,
          summary:
            "Publikasi berkala status pelaksanaan enam program strategis organisasi yang terhubung langsung dengan modul E-Reporting dan verifikasi Sekretariat.",
          isPublic: true,
          createdById: superAdmin.id,
        },
        {
          title: "Rekapitulasi Standar Akuntabilitas Kegiatan Sosial & Kemanusiaan",
          fiscalYear: 2026,
          category: TransparencyCategory.SOSIAL,
          summary:
            "Catatan pelaksanaan kegiatan sosial terbuka bagi masyarakat sebagai wujud pertanggungjawaban moral dan organisasi. Angka realisasi resmi dipublikasikan setelah verifikasi Bendahara.",
          isPublic: true,
          createdById: superAdmin.id,
        },
        {
          title: "Kebijakan Publikasi Anggaran & Perlindungan Data Pribadi",
          fiscalYear: 2026,
          category: TransparencyCategory.EVALUASI,
          summary:
            "Setiap publikasi penggunaan anggaran melalui portal ini telah melalui penyaringan data pribadi penerima manfaat dan pembatasan akses dokumen internal sesuai standar privasi.",
          isPublic: true,
          createdById: superAdmin.id,
        },
      ],
    });
  }

  // 11. Partnerships (Mitra Strategis — slot institusional)
  const existingPartners = await prisma.partnership.count();
  if (existingPartners === 0) {
    await prisma.partnership.createMany({
      data: [
        {
          organizationName: "Pemerintah Kecamatan Cikancung",
          sector: PartnerSector.PEMERINTAH,
          contactPerson: "Koordinator Kemitraan Kecamatan",
          email: "kemitraan@karangtarunacikancung.or.id",
          phone: "-",
          cooperationType: "Pembinaan & Sinergi Pembangunan Kepemudaan",
          proposalSummary: "Sinergi program pemberdayaan masyarakat dan pelayanan kepemudaan di 9 desa.",
          collaborationHistory: "Kolaborasi berkelanjutan dalam forum koordinasi kecamatan dan agenda kemasyarakatan.",
          status: PartnershipStatus.AKTIF,
          isFeatured: true,
        },
        {
          organizationName: "Forum Karang Taruna Desa se-Kecamatan Cikancung",
          sector: PartnerSector.KOMUNITAS,
          contactPerson: "Sekretariat Bersama Desa",
          email: "sekretariat@karangtarunacikancung.or.id",
          phone: "-",
          cooperationType: "Jaringan Aksi Sosial & Pemberdayaan Desa",
          proposalSummary: "Jaringan koordinasi 9 Karang Taruna Desa untuk program lintas wilayah.",
          collaborationHistory: "Konsolidasi program Cikancung Peduli, Cikancung Hijau, dan Pemuda Berdaya.",
          status: PartnershipStatus.AKTIF,
          isFeatured: true,
        },
        {
          organizationName: "Mitra Dunia Usaha & UMKM Lokal (Terbuka untuk Kolaborasi)",
          sector: PartnerSector.SWASTA_BUMN,
          contactPerson: "Bidang Kemitraan & Ekonomi",
          email: "sekretariat@karangtarunacikancung.or.id",
          phone: "-",
          cooperationType: "Program CSR, Pelatihan Vokasi & Inkubasi UMKM",
          proposalSummary: "Ruang kemitraan strategis bagi dunia usaha yang ingin mendukung pemberdayaan pemuda Cikancung.",
          status: PartnershipStatus.AKTIF,
          isFeatured: true,
        },
      ],
    });
  }

  // 12. Achievements (Slot Prestasi & Apresiasi)
  const existingAchievements = await prisma.achievement.count();
  if (existingAchievements === 0) {
    await prisma.achievement.createMany({
      data: [
        {
          title: "Inisiatif Transformasi Digital Organisasi Kepemudaan Kecamatan",
          recipientName: "Karang Taruna Kecamatan Cikancung",
          level: AchievementLevel.KECAMATAN,
          year: 2026,
          organizer: "Karang Taruna Kecamatan Cikancung",
          category: "Inovasi Tata Kelola Digital",
          description:
            "Pengembangan ekosistem digital terintegrasi meliputi portal informasi publik, E-Organization, E-Membership, dan E-Reporting desa. Daftar prestasi resmi selanjutnya dikelola melalui Dashboard Admin.",
          imageUrl: "/images/news-portal.svg",
        },
      ],
    });
  }

  // 13. Initial Sample Letter & Member Slot (for testing modules cleanly)
  const existingLetters = await prisma.letter.count();
  if (existingLetters === 0) {
    await prisma.letter.create({
      data: {
        letterNumber: "001/KT-CKC/UND/XII/2026",
        type: LetterType.KELUAR,
        category: LetterCategory.UNDANGAN,
        subject: "Undangan Rapat Koordinasi & Pemutakhiran Data Pengurus Desa",
        sender: "Sekretariat Karang Taruna Kecamatan Cikancung",
        recipient: "Seluruh Ketua Karang Taruna Desa se-Kecamatan Cikancung",
        letterDate: new Date("2026-12-08"),
        summary: "Undangan rapat koordinasi sinkronisasi data kelembagaan dan pengenalan portal digital.",
        contentBody:
          "Dengan hormat,\n\nDalam rangka penguatan tata kelola organisasi dan integrasi data Karang Taruna tingkat desa pada Portal Digital Kecamatan Cikancung, bersama ini kami mengundang Bapak/Ibu Ketua beserta Sekretaris Karang Taruna Desa se-Kecamatan Cikancung untuk hadir pada Rapat Koordinasi Kecamatan.\n\nDemikian surat undangan ini kami sampaikan. Atas perhatian dan kehadirannya kami ucapkan terima kasih.",
        status: LetterStatus.TERKIRIM,
        createdById: superAdmin.id,
      },
    });
  }

  const existingMembers = await prisma.member.count();
  if (existingMembers === 0) {
    await prisma.member.create({
      data: {
        memberNumber: "KT-CKC-2026-0001",
        fullName: "Contoh Anggota Terdaftar (Dapat Diedit/Hapus)",
        email: "anggota.contoh@karangtarunacikancung.or.id",
        phone: "080000000000",
        birthPlace: "Kabupaten Bandung",
        gender: "Laki-laki",
        address: "Kecamatan Cikancung, Kab. Bandung",
        villageId: villages["cikancung"],
        skills: "Organisasi Kepemudaan, Literasi Digital",
        interests: "Sosial & Pemberdayaan Pemuda",
        qrToken: "KT-CKC-QR-DEMO-0001",
        status: MemberStatus.ACTIVE,
      },
    });
  }

  const existingReports = await prisma.activityReport.count();
  if (existingReports === 0) {
    await prisma.activityReport.create({
      data: {
        title: "Laporan Awal Pemetaan Potensi Pemuda Desa Cikancung",
        villageId: villages["cikancung"],
        programId: programMap["digital-youth-movement"],
        reportType: ReportType.KEGIATAN_DESA,
        activityDate: new Date("2026-12-05"),
        location: "Desa Cikancung",
        participantsCount: 25,
        summary: "Pemetaan awal potensi UMKM, relawan sosial, dan kader literasi digital pemuda di wilayah Desa Cikancung.",
        outcomes: "Terhimpunnya data awal kebutuhan pendampingan pemuda desa untuk ditindaklanjuti pada triwulan berikutnya.",
        status: ReportStatus.VERIFIED,
        verifierNotes: "Terverifikasi sebagai format contoh laporan E-Reporting desa.",
        submittedById: superAdmin.id,
        verifiedById: superAdmin.id,
        verifiedAt: new Date("2026-12-06"),
      },
    });
  }

  const existingAspiration = await prisma.aspiration.count();
  if (existingAspiration === 0) {
    await prisma.aspiration.create({
      data: {
        ticketNumber: "ASP-2026-0001",
        senderName: "Perwakilan Pemuda Desa",
        villageName: "Desa Cikancung",
        category: "Kritik dan Saran",
        subject: "Usulan Jadwal Pelatihan Pemasaran Digital bagi UMKM Pemula",
        message: "Mohon diadakan pelatihan rutin foto produk dan pemasaran digital bagi pelaku usaha muda di tingkat desa.",
        isPublic: true,
        status: AspirationStatus.DALAM_TINDAK_LANJUT,
        responseNote: "Sedang dijadwalkan dalam agenda program Pemuda Berdaya dan Digital Youth Movement.",
        handledById: superAdmin.id,
        history: {
          create: [
            {
              status: AspirationStatus.MENUNGGU_VERIFIKASI,
              note: "Aspirasi diterima sistem.",
              changedByName: "Sistem",
            },
            {
              status: AspirationStatus.DALAM_TINDAK_LANJUT,
              note: "Sedang dijadwalkan dalam agenda program Pemuda Berdaya dan Digital Youth Movement.",
              changedByName: "Super Administrator",
            },
          ],
        },
      },
    });
  }

  await prisma.auditLog.create({
    data: {
      userId: superAdmin.id,
      userName: superAdmin.name,
      userRole: superAdmin.role,
      action: "SEED_DATABASE",
      entity: "System",
      details: "Inisialisasi database awal Portal Digital Karang Taruna Kecamatan Cikancung.",
    },
  });

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

