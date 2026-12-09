# Panduan Deployment & Operasional — Portal Digital Karang Taruna Kecamatan Cikancung

## 1. Mengapa Error 500 Terjadi di Vercel Jika Database Belum Dihubungkan?
Vercel Serverless bersifat *read-only* dan tidak mendukung SQLite (`file:./dev.db`). Oleh karena itu, proyek ini menyiapkan **dua skema Prisma**:
- **Produksi / Vercel (`prisma/schema.prisma`)**: Menggunakan **PostgreSQL** (`provider = "postgresql"`).
- **Lokal (`prisma/schema.sqlite.prisma`)**: Menggunakan **SQLite** otomatis ketika `DATABASE_URL` diawali `file:`.

---

## 2. Langkah Deploy Sukses di Vercel (3 Menit)
1. **Tambahkan Database PostgreSQL Gratis**:
   - Di Dashboard Vercel proyek Anda, buka tab **Storage** (atau **Integrations**) → tambahkan **Neon Postgres** / **Supabase** / **Prisma Postgres**, lalu hubungkan ke proyek ini agar `DATABASE_URL` (`postgresql://...`) otomatis terisi.
2. **Atur Environment Variables di Vercel** (*Settings → Environment Variables*):
   - `DATABASE_URL`: String koneksi PostgreSQL (`postgresql://...`)
   - `AUTH_SECRET`: String acak minimal 32 karakter (buat dengan `openssl rand -base64 32`)
   - `NEXT_PUBLIC_APP_URL`: `https://website-karang-taruna-ten.vercel.app` (atau domain Anda)
   - `SEED_ADMIN_PASSWORD`: Kata sandi akun `karta26`
   - `SEED_KETUA_USERNAME`: Username akun Ketua (`Ketua_cikancung`)
   - `SEED_KETUA_PASSWORD`: Kata sandi akun Ketua
   - `SEED_DEFAULT_PASSWORD`: Kata sandi awal akun RBAC lainnya
3. **Redeploy di Vercel**:
   - Saat build di Vercel berjalan, skrip `scripts/vercel-build.mjs` akan otomatis:
     1. Menjalankan `prisma generate` untuk PostgreSQL
     2. Menjalankan `prisma db push --schema=prisma/schema.prisma` untuk membuat seluruh tabel
     3. Menjalankan `prisma/seed.ts` (aman/idempoten) untuk mengisi 6 program strategis, 9 desa, dan akun admin awal
     4. Menjalankan `next build`
4. **Cek Status Koneksi**:
   - Buka `https://<domain-anda>/api/health` untuk memastikan `"dbConnected": true` dan `"hasAuthSecret": true`.

---

## 3. Catatan Upload File di Vercel
Secara default pada mode lokal, unggahan berkas disimpan ke `public/uploads/`. Karena filesystem Vercel bersifat sementara, untuk penyimpanan file permanen di produksi hubungkan `src/lib/upload.ts` ke Cloudinary, Vercel Blob, AWS S3, atau Cloudflare R2.
