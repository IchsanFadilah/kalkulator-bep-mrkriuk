# Kalkulator Estimasi BEP

Aplikasi web untuk menghitung **Break Even Point (BEP)**, laba kotor, dan laba bersih usaha kuliner (Ayam + Nasi + Add On).

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS v4
- React hooks only
- Persistensi: `localStorage`

## Menjalankan

```bash
npm install
npm run dev
```

- Public: [http://localhost:3000](http://localhost:3000)
- Admin: [http://localhost:3000/admin](http://localhost:3000/admin) — password `admin123`

## Struktur

```
src/
  app/                 # Routes
  components/
    calculator/        # Halaman public
    admin/             # Dashboard admin
    ui/                # Primitives ringan
    layout/
  hooks/
  lib/                 # calculations, format, presets, storage
  types/
```

## Rumus

```
dailyRevenue = pack×hargaPack + pcs×hargaPcs + nasi×hargaNasi + addon×hargaAddon
dailyHPP     = pack×hppPack + … 
dailyGross   = dailyRevenue − dailyHPP
dailyNett    = dailyGross − biayaOperasionalHarian
cmRatio      = dailyGross / dailyRevenue
bepRevenue   = biayaOperasionalHarian / cmRatio
marginOfSafety = dailyRevenue − bepRevenue
```

Semua kuantitas di public = **per hari**. Total periode = harian × Jumlah Hari.

## Admin

Per skenario (Low / Mid / High / Super):

- Harga jual (Pack, Pcs, Nasi, Add On)
- HPP / COGS
- Biaya operasional harian

Fitur: auto-save localStorage, reset default, copy antar skenario, preview di public (`/?scenario=mid`).

Mode **Custom** di public = simulasi sementara, tidak mengubah preset Admin.
