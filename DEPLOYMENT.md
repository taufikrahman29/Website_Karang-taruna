# Panduan Deployment & Operasional — Portal Digital Karang Taruna Kecamatan Cikancung

## 1. Ringkasan Arsitektur
- **Framework**: Next.js 16 (App Router) + TypeScript
- **Styling**: Tailwind CSS v4 (Institutional Navy `#071B4D`, Primary Blue `#0D6EFD`, Gold `#F4B400`)
- **Database & ORM**: Prisma ORM (SQLite untuk pengembangan lokal; PostgreSQL untuk produksi)
- **Autentikasi & Keamanan**: JWT HMAC-SHA256 pada cookie HTTP-Only (`SameSite=Lax`), `bcryptjs`, validasi `Zod`, proteksi CSRF origin, rate limiting, dan `AuditLog` terintegrasi.
- **Role-Based Access Control (RBAC)**:
  1. `SUPER_ADMIN`
  2. `ADMIN_KECAMATAN`
  3. `SEKRETARIAT`
  4. `ADMIN_DESA` (terisolasi pada `villageId` masing-masing di backend)
  5. `HUMAS`
  6. `BENDAHARA`
  7. `PENGUNJUNG`

## 2. Konfigurasi Environment Variables (Produksi)
Salin `.env.example` menjadi `.env` atau atur di Vercel Environment Variables:
- `DATABASE_URL`: String koneksi PostgreSQL produksi (contoh Neon / Supabase / RDS).
- `AUTH_SECRET`: Kunci rahasia minimal 32 karakter acak (`openssl rand -base64 32`). **Wajib diganti** sebelum rilis produksi.
- `NEXT_PUBLIC_APP_URL`: Domain resmi portal, misalnya `https://karangtarunacikancung.or.id`.

## 3. Migrasi Database ke PostgreSQL (Produksi)
1. Ubah `provider = "sqlite"` menjadi `provider = "postgresql"` di `prisma/schema.prisma`.
2. Jalankan migrasi:
   ```bash
   npx prisma migrate deploy
   npx prisma generate
   npm run db:seed
   ```
3. Segera ubah kata sandi default seluruh akun uji coba melalui **Dashboard Admin → User Management** atau ganti di database sebelum membuka akses publik.

## 4. Object Storage untuk Unggahan Berkas (Produksi)
Secara default pada mode lokal/VPS, unggahan disimpan di `public/uploads/`. Untuk deployment serverless (seperti Vercel), hubungkan `src/lib/upload.ts` ke Cloudinary, AWS S3, atau Cloudflare R2 agar berkas foto/PDF tersimpan persisten.

## 5. Strategi Cadangan Data (Backup)
- **Melalui Dashboard Admin (Super Admin)**: Klik **Ekspor Backup DB (JSON)** pada halaman Overview (`/admin` → `/api/admin/backup`) secara berkala.
- **Melalui PostgreSQL (`pg_dump`)**:
  ```bash
  pg_dump "$DATABASE_URL" --format=custom --file="kt-cikancung-$(date +%F).dump"
  ```

## 6. Perintah Verifikasi Lokal
```bash
npm install
npx prisma db push
npm run db:seed
npm run build
npm run start
```

