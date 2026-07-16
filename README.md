# Kalkulator Estimasi BEP

Aplikasi web untuk menghitung **Break Even Point (BEP)**, laba kotor, dan laba bersih usaha kuliner (Ayam + Nasi + Add On).

## Stack

- Next.js 16 (App Router) + TypeScript + React 19
- Tailwind CSS v4
- **Shared data**: Upstash Redis (Vercel Marketplace / legacy Vercel KV)
- **Per browser**: biaya operasional Public (`localStorage`)

## Fitur data

| Data | Tempat | Shared? |
|------|--------|---------|
| Skenario Low / Mid / High / Super | Redis via API | ✅ Semua user sama |
| Harga paket Booth & Gerobak | Redis via API | ✅ Semua user sama |
| OpEx Public (sewa, listrik, gaji, …) | `localStorage` | ❌ Per browser |
| Auth Admin | Cookie httpOnly + env password | Server-side |

## Menjalankan lokal

```bash
npm install
cp .env.example .env.local
# Opsional: isi UPSTASH_* / ADMIN_PASSWORD
npm run dev
```

- Public: [http://localhost:3000](http://localhost:3000)
- Admin: [http://localhost:3000/admin](http://localhost:3000/admin)
- Password default dev (tanpa env): `admin123`

Tanpa Redis env, server memakai **memory store** (data hilang saat restart proses). Cocok untuk dev; production **wajib** Redis.

## Setup Redis di Vercel (production)

**Tutorial lengkap:** [`docs/TUTORIAL-VERCEL-REDIS.md`](./docs/TUTORIAL-VERCEL-REDIS.md)

Ringkas: Connect Redis (Upstash) → set `ADMIN_PASSWORD` + `ADMIN_SESSION_SECRET` → Redeploy → uji Admin simpan = Public semua user sama.

## API

| Method | Path | Auth | Fungsi |
|--------|------|------|--------|
| GET | `/api/presets` | — | Baca skenario shared |
| PUT | `/api/presets` | Admin cookie | Simpan skenario |
| GET | `/api/investment` | — | Baca paket Booth/Gerobak |
| PUT | `/api/investment` | Admin cookie | Simpan paket |
| POST | `/api/auth/login` | — | Login admin |
| POST | `/api/auth/logout` | — | Logout |
| GET | `/api/auth/me` | Cookie | Status sesi |

## Deploy

```bash
npm run build   # cek lokal
git push        # lalu import repo di Vercel
# atau: npx vercel --prod
```

## Struktur

```
src/
  app/
    api/           # auth, presets, investment
    admin/
  components/
  hooks/           # fetch API shared + public costs local
  lib/
    kv.ts          # Redis client
    store.ts       # get/set presets & investment
    auth-server.ts # session cookie
  types/
```

## Admin

Per skenario (Low / Mid / High / Super) — **shared ke semua pengunjung**:

- Kuantitas penjualan harian
- Harga jual & HPP
- HPP tambahan (Saus Sambal / Tomat)
- Paket investasi Booth & Gerobak

Mode **Custom** di Public = simulasi sementara di browser user (tidak mengubah preset shared).
