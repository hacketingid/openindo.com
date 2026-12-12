# Kontribusi ke katalog OpenIndo

Katalog di openindo.com dibangun dari berkas di `catalog/`. Satu layanan = satu berkas YAML.

## Tambah atau perbarui item

1. Buat atau ubah `catalog/<kategori>/<id>.yml`. `<id>` = huruf kecil, angka, dan tanda minus, sama dengan nama berkas.
2. Isi semua kolom wajib (lihat di bawah). **Ambil dari halaman resmi layanan**, bukan dari blog atau ingatan.
3. Isi `checked` dengan tanggal kamu mengecek halaman sumber.
4. Jalankan `node scripts/check-catalog.mjs` lalu buka pull request.

PR yang menambah item tanpa sumber resmi, menyalin dari daftar lain, atau berisi tautan afiliasi akan ditutup.

## Format

```yaml
name: Nama layanan
url: https://situs-resmi.com
category: database            # slug dari catalog/_categories.yml
summary: Apa yang gratis, satu kalimat.
highlight: 500 MB                # opsional: angka kunci di daftar, maks 24 karakter, diambil dari limits
limits:                       # batas yang paling penting, 1 sampai 5 poin
  - 500 MB penyimpanan
  - 1 proyek
requires: Tanpa kartu kredit  # opsional: syarat (kartu kredit, verifikasi, dsb.)
type: free-tier               # free-tier | credits | open-source | free | trial
source: https://situs-resmi.com/pricing   # halaman resmi tempat info diambil
checked: 2026-12-12           # YYYY-MM-DD
tags: [postgres, serverless]  # opsional
local: false                  # opsional: true kalau produk Indonesia
```

`type`:
- `free-tier`: paket gratis permanen dengan batas.
- `credits`: kredit sekali (misalnya $100 di awal).
- `open-source`: perangkat lunak terbuka yang bisa dijalankan sendiri.
- `free`: gratis tanpa batas berarti (misalnya data publik).
- `trial`: uji coba berbatas waktu.

## Logo

Simpan ikon resmi layanan di `public/logos/<nama-berkas>.png` (persegi, minimal 64 px) atau `.svg`.
Pakai ikon dari situs resminya, bukan gambar buatan sendiri. Tanpa logo, daftar menampilkan huruf pertama.

## Gaya tulisan

Bahasa Indonesia yang wajar, singkat, faktual. Tanpa kata promosi ("terbaik", "wajib"), tanpa membandingkan
atau menjelekkan layanan lain, tanpa em-dash. Angka ditulis seperti di halaman resmi.

## Item basi

Kalau batas berubah atau layanan tutup, perbarui berkasnya atau hapus. Item yang `checked`-nya lebih dari
6 bulan diberi tanda "perlu dicek ulang" di situs.
