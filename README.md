# nazar-portfolio

Portofolio pribadi **Nazar Muhammad Fikri Fadillah** berbasis [vinext](https://github.com/cloudflare/vinext) (Next.js 16, React 19, TypeScript, Tailwind CSS 4, Framer Motion) dengan dukungan **Cloudflare D1 + R2**, **Dashboard Admin CMS**, **Live Preview**, **Analitik Pengunjung ringan**, **Form Kontak + Inbox**, **Halaman Studi Kasus (`/projects/[slug]`)**, **switch bahasa ID/EN**, dan **toggle Dark/Light mode**.

## Prasyarat

- Node.js `>=22.13.0`

## Fitur Utama

- **Portofolio Publik (`/`)**: Hero, Skills, Featured Project, Selected Projects (filter kategori + pencarian), Process, Tools, About, dan Contact (form kirim pesan ke D1 + Email/WhatsApp).
- **Detail Studi Kasus (`/projects/[slug]`)**: Metadata SEO dinamis, Peran, Tantangan, Solusi, galeri gambar, tautan repo/demo, dan proyek terkait.
- **Dashboard Admin (`/admin`)**:
  - Autentikasi single-admin password (PBKDF2-SHA256) + cookie sesi `HttpOnly` bertanda tangan HMAC-SHA256 (`/admin/login`).
  - CRUD Proyek + upload cover image ke R2 (`/admin/projects`).
  - Edit Profil, Hero, About, Kontak & upload CV PDF ke R2 (`/admin/profile`).
  - Kelola Skills & Tool Groups (`/admin/skills`).
  - Inbox pesan masuk (`/admin/inbox`).
  - Live Preview desktop/mobile & mode Draft vs Published (`/admin/preview`).
  - Analitik pengunjung ringan tanpa PII langsung di halaman Ringkasan (`/admin`).
- **Preferensi Pengunjung**: Switch bahasa **`EN` / `ID`** dan tema **Dark / Light mode** tanpa *flash* saat reload.

## Memulai di Lokal

```bash
npm install
npm run dev
```

### Setup Autentikasi Admin Lokal

Runtime lokal `vinext dev` (Cloudflare Workers / Miniflare) membaca secret dari **`.dev.vars`** (sudah masuk `.gitignore`).

1. Generate hash password admin:
   ```bash
   npm run admin:hash -- "password-anda"
   ```
2. Buat file **`.dev.vars`** di root proyek (dan opsional salin ke `.env.local` bila diperlukan tooling lain):
   ```env
   ADMIN_PASSWORD_HASH=pbkdf2$...
   ADMIN_SESSION_SECRET=<string-acak-minimal-32-karakter>
   ```
3. Restart `npm run dev`, lalu buka `http://localhost:3040/admin`.

### Database D1 & Storage R2

Proyek ini **tidak** menggunakan `wrangler.jsonc`; binding dikelola lewat `.openai/hosting.json` (`d1: "DB"`, `r2: "MEDIA"`) dan disimulasikan di `vite.config.ts`.

- Schema Drizzle: `db/schema.ts`
- Migrasi SQL: `drizzle/0000_wakeful_jackal.sql`
- Seed idempoten: `drizzle/seed.sql` (dan helper `db/seed.ts`)
- Fallback aman: jika D1 belum tersedia/dimigrasi, halaman publik tetap berjalan memakai data awal dari `data/portfolio.ts` dan `db/seed-data.ts`.

## Struktur Folder Utama

- `app/` — Route App Router (`page.tsx`, `layout.tsx`, `globals.css`, `projects/[slug]/`, `admin/`, `api/`)
- `components/` — Komponen UI (`layout/`, `sections/`, `admin/`, `analytics/`, `providers/`, `ui/`)
- `data/portfolio.ts` — Data awal portofolio (seed & fallback)
- `db/` — Konfigurasi Drizzle D1/R2 (`index.ts`, `schema.ts`, `seed-data.ts`, `seed.ts`)
- `drizzle/` — File migrasi & seed SQL
- `lib/` — Auth Web Crypto, repository data, validasi, preview gate, analitik, kontak, dan kamus `i18n.ts`
- `scripts/` — Utilitas CLI (`hash-admin-password.mjs`)
- `tests/` — Tes render HTML, auth, preview, analitik, kontak, dan migrasi SQLite D1
- `worker/index.ts` — Entry point Cloudflare Worker

## Perintah Kerja

- `npm run dev` — Jalankan server development lokal (port default `3040` → `http://localhost:3040`)
- `npm run build` — Build produksi (`vinext build`)
- `npm run start` — Jalankan hasil build (`vinext start`, port default `3040`)
- `npm test` — Build produksi lalu jalankan seluruh test suite (`node --test`)
- `npm run lint` — Cek ESLint
- `npm run db:generate` — Generate migrasi Drizzle setelah mengubah `db/schema.ts`
- `npm run admin:hash -- "<password>"` — Generate hash PBKDF2-SHA256 untuk `ADMIN_PASSWORD_HASH`

## Catatan Git Workflow

- Remote: `origin` (`https://github.com/NazarMuhammadFF/Porto-folio-Nazar.git`)
- Branch: gunakan nama singkat `<tipe>/<topik-singkat>`
- Commit: pesan informatif sesuai cakupan perubahan
- Push: hanya setelah persetujuan eksplisit pengelola

## Catatan Opsional (Auth ChatGPT / SIWC)

Helper opsional `app/chatgpt-auth.ts` tetap tersedia jika situs ini suatu saat di-deploy ke OpenAI Workspace Sites dan membutuhkan *Sign in with ChatGPT*. Route cadangan `/signin-with-chatgpt`, `/signout-with-chatgpt`, dan `/callback` sebaiknya tidak ditimpa. Dashboard `/admin` saat ini memakai autentikasi single-admin berbasis password + cookie agar tetap portabel di semua hosting.
