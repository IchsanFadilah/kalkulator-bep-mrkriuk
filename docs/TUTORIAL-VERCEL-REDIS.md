# Tutorial: Deploy Shared Skenario ke Vercel (Redis + Env)

Tutorial ini membuat **skenario Low / Mid / High / Super** dan **harga paket Booth & Gerobak** sama untuk **semua orang** yang membuka website Anda.

---

## Apa yang akan Anda setup?

| No | Item | Fungsi |
|----|------|--------|
| 1 | **Redis** (Upstash di Vercel) | Tempat menyimpan data skenario di cloud |
| 2 | **Environment Variables** | Password admin + kunci sesi (rahasia) |
| 3 | **Deploy / Redeploy** | Agar production memakai setting baru |

Tanpa langkah 1–3, app tetap bisa jalan, tapi data shared belum andal di production.

---

## Prasyarat

- Akun [Vercel](https://vercel.com) (gratis cukup)
- Project sudah di-deploy ke Vercel **atau** repo sudah di-import
- Kode app sudah versi fullstack (ada folder `src/app/api/`)

Kalau belum pernah deploy:

1. Push kode ke GitHub
2. Vercel → **Add New Project** → pilih repo → **Deploy**

---

## Bagian A — Hubungkan Redis

### A1. Buka project di Vercel

1. Login ke [https://vercel.com](https://vercel.com)
2. Klik **project** kalkulator BEP Anda

### A2. Buka Storage / Marketplace

Pilih salah satu jalur (tampilan Vercel bisa sedikit beda):

**Jalur 1 — Storage**

1. Tab **Storage** (atau **Stores**)
2. **Create Database** / **Browse Storage**
3. Pilih **Redis** / **Upstash Redis**

**Jalur 2 — Marketplace / Integrations**

1. Menu **Integrations** atau **Marketplace**
2. Cari **Redis** atau **Upstash**
3. **Add Integration** → pilih project ini

### A3. Create & Connect

1. Isi nama store (contoh: `bep-redis`)
2. Pilih region (pilih yang dekat user, mis. Singapore jika ada)
3. **Connect** / **Link** ke project kalkulator
4. Centang environment: **Production**, **Preview**, **Development** (minimal Production)

### A4. Pastikan env Redis terisi

1. Project → **Settings** → **Environment Variables**
2. Cari salah satu pasangan berikut:

**Opsi modern (Upstash):**

| Name | Contoh isi |
|------|------------|
| `UPSTASH_REDIS_REST_URL` | `https://xxxx.upstash.io` |
| `UPSTASH_REDIS_REST_TOKEN` | `AXxxxx...` |

**Opsi legacy (nama KV):**

| Name | Contoh isi |
|------|------------|
| `KV_REST_API_URL` | `https://xxxx...` |
| `KV_REST_API_TOKEN` | `AXxxxx...` |

App mendukung **keduanya**. Cukup satu pasangan yang lengkap.

> Jangan share token ke publik / commit ke GitHub.

---

## Bagian B — Isi Environment Variables Admin

Masih di **Settings → Environment Variables**, tambah:

### B1. `ADMIN_PASSWORD`

- **Value:** password login Admin yang kuat  
  Contoh: `MrKriuk!Admin2026`
- **Environment:** Production (dan Preview jika perlu)
- **Jangan** pakai `admin123` di production

### B2. `ADMIN_SESSION_SECRET`

- **Value:** string acak panjang (bukan password yang sama)  
  Contoh generate di terminal:

```bash
openssl rand -hex 32
```

- Tempel hasilnya sebagai value
- **Environment:** Production (+ Preview)

### B3. Simpan

Klik **Save** untuk setiap variable.

---

## Bagian C — Redeploy

Env & Redis **baru aktif** setelah build ulang.

### Cara 1 — dari dashboard

1. Tab **Deployments**
2. Klik deployment terbaru → menu **⋯**
3. **Redeploy**
4. Pastikan **Use existing Build Cache** bisa dimatikan jika env baru tidak terbaca
5. Tunggu status **Ready**

### Cara 2 — dari Git

```bash
git add .
git commit -m "Deploy with Redis shared store"
git push
```

Vercel akan build otomatis.

### Cara 3 — CLI

```bash
npx vercel --prod
```

---

## Bagian D — Uji setelah live

### D1. Login Admin

1. Buka: `https://NAMA-PROJECT.vercel.app/admin`
2. Masukkan **ADMIN_PASSWORD** yang Anda set di Vercel  
   (bukan password lama di kode, kecuali Anda tidak set env)
3. Harus masuk ke Dashboard

### D2. Simpan skenario shared

1. Pilih tab **Mid** (atau Low/High/Super)
2. Ubah salah satu angka (mis. qty Ayam Pack)
3. Klik **Simpan**
4. Harus muncul toast sukses (shared)

### D3. Cek dari “user lain”

1. Buka Public di **Incognito** / HP / browser lain  
   `https://NAMA-PROJECT.vercel.app/`
2. Pilih skenario yang sama (Mid)
3. Qty / harga harus **sama** dengan yang Admin simpan

### D4. Cek OpEx (tetap per browser)

- Sewa, Listrik, Gaji di Public = **localStorage**
- Boleh beda antar device — itu **sengaja** (simulasi pribadi)

---

## Ringkasan alur (gambar teks)

```
Anda di Vercel
    │
    ├─► Connect Redis (Upstash)
    │       └─► URL + TOKEN otomatis
    │
    ├─► Set ADMIN_PASSWORD
    ├─► Set ADMIN_SESSION_SECRET
    │
    └─► Redeploy
            │
            ▼
     Website live
            │
    ┌───────┴────────┐
    │                │
 Admin /admin     Public /
 Simpan skenario  Baca skenario
    │                │
    └───────┬────────┘
            ▼
         Redis
   (data sama semua user)
```

---

## Checklist cepat

- [ ] Project sudah di Vercel
- [ ] Redis / Upstash connected
- [ ] Ada `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (atau `KV_*`)
- [ ] Ada `ADMIN_PASSWORD`
- [ ] Ada `ADMIN_SESSION_SECRET`
- [ ] Redeploy sukses (status Ready)
- [ ] Login `/admin` berhasil
- [ ] Simpan skenario → terlihat di Public browser lain

---

## Troubleshooting

### Login admin gagal

- Pastikan `ADMIN_PASSWORD` di Vercel = yang Anda ketik
- Redeploy setelah menambah env
- Coba clear cookie site / incognito

### Simpan skenario error / data tidak shared

- Cek Redis env terisi di **Production**
- Cek Redis connected ke **project yang benar**
- Lihat **Deployments → Logs** saat error
- Pastikan status build **Ready** setelah env diubah

### Data hilang setelah redeploy

- Jika **tidak** pakai Redis (hanya memory), data hilang saat restart — normal  
- Solusi: pastikan Redis env ada di Production

### Env ada di Local tapi tidak di Production

- Di Environment Variables, centang **Production** (bukan hanya Development)
- Redeploy production

### Masih pakai password `admin123`

- Itu fallback **dev** jika `ADMIN_PASSWORD` tidak di-set  
- Production: **wajib** set `ADMIN_PASSWORD` sendiri

---

## Lokal (opsional, untuk development)

```bash
cd /path/ke/calculator
cp .env.example .env.local
```

Isi `.env.local` (boleh copy token Redis dari Vercel → Development):

```env
ADMIN_PASSWORD=admin123
ADMIN_SESSION_SECRET=dev-secret-ganti-nanti
UPSTASH_REDIS_REST_URL=https://....
UPSTASH_REDIS_REST_TOKEN=....
```

```bash
npm run dev
```

Tanpa Redis di lokal: app pakai **memory** (data hilang saat `npm run dev` di-stop).

---

## Referensi cepat di repo

| File | Isi |
|------|-----|
| `.env.example` | Daftar env yang dibutuhkan |
| `src/lib/kv.ts` | Koneksi Redis |
| `src/lib/store.ts` | Baca/tulis presets & investment |
| `src/app/api/*` | API shared + auth |
| `README.md` | Ringkasan stack & API |

---

## Selesai

Setelah checklist di atas centang semua, project Anda **fullstack shared**:

- Admin mengatur skenario **sekali**
- Semua pengunjung melihat **data yang sama**
- OpEx di Public tetap **simulasi per user/browser**
