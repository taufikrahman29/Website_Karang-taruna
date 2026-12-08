# Portal Digital Karang Taruna Kecamatan Cikancung

Ekosistem digital terintegrasi untuk **Karang Taruna Kecamatan Cikancung** yang menggabungkan:
1. **Public Information Portal** — 15 menu utama publik, berita editorial, profil 6 program strategis, agenda & pendaftaran peserta, galeri multimedia, transparansi organisasi, pusat unduhan, dan kanal aspirasi.
2. **Organization Management System** — Dashboard administrasi berbasis peran (*Role-Based Access Control*) dengan 16 menu sidebar & 10 modul terintegrasi (`E-Organization`, `E-Membership` + Kartu QR Digital, `E-Agenda`, `E-Letter` + PDF, `E-Reporting`, `E-Archive`, `E-Aspiration`, `E-Publication`, `E-Partnership`, `E-Dashboard`).
3. **Youth Network Platform** — Direktori dan pengelolaan mandiri Karang Taruna tingkat desa se-Kecamatan Cikancung.

## Menjalankan Secara Lokal

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Buka `http://localhost:3000`.

Untuk informasi deployment produksi, migrasi PostgreSQL, dan backup database, lihat [DEPLOYMENT.md](./DEPLOYMENT.md).
