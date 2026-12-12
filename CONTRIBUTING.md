# Kontribusi

Katalog di [openindo.com/free](https://openindo.com/free/) dan daftar di README dibangun dari `catalog/`.
Satu layanan = satu berkas YAML.

> [!TIP]
> Tidak sempat bikin pull request? [Usulkan layanan](https://github.com/openindo/openindo.com/issues/new?template=add-service.yml)
> atau [laporkan data basi](https://github.com/openindo/openindo.com/issues/new?template=stale-data.yml) lewat issue.

## Bonus kontributor

Kontribusi yang **diterima** dapat perk. Hari ini (13 Des 2026, sampai 22.45 WIB) perknya domain .my.id, .web.id, atau .biz.id:

| Kontribusi | Bonus |
| :-- | :-- |
| Masuk [Dinding](wall/README.md) | 5 domain |
| Layanan baru di katalog | 2 domain per layanan, maks 4 |
| Repo [open source Indonesia](open-source/README.md) | 1 domain per repo |

- Tulis kode ajakan OpenIndo kamu di berkas (kolom `code`) atau di deskripsi PR. Kodenya ada sesudah masuk dengan Google di [openindo.com](https://openindo.com).
- Yang dinilai isi, bukan jumlah: sumber resmi, belum ada di katalog, tanpa tautan afiliasi. Usulan yang tidak memenuhi syarat ditutup tanpa bonus.
- Saat Starter Pack dibuka lagi, perknya bisa berbeda. Star, follow, dan fork tidak pernah diberi hadiah.

## Alur singkat

1. Buat atau ubah `catalog/<kategori>/<id>.yml`. `<id>` berisi huruf kecil, angka, dan tanda minus, sama dengan nama berkas.
2. Isi semua kolom wajib dari **halaman resmi layanan**, bukan dari blog atau ingatan.
3. Isi `checked` dengan tanggal kamu mengecek halaman sumber.
4. Jalankan cek, lalu buka pull request.

```bash
npm ci
npm run check    # wajib lolos
npm run readme   # opsional, perbarui daftar di README
```

> [!IMPORTANT]
> PR yang menambah item tanpa sumber resmi, menyalin dari daftar lain, atau berisi tautan afiliasi akan ditutup.

## Format

```yaml
name: Nama layanan
url: https://situs-resmi.com
category: database            # slug dari catalog/_categories.yml
summary: Apa yang gratis, satu kalimat.
highlight: 500 MB             # opsional: angka kunci, maks 24 karakter, diambil dari limits
limits:                       # batas terpenting, 1 sampai 5 poin
  - 500 MB penyimpanan
  - 1 proyek
requires: Tanpa kartu kredit  # opsional: syarat (kartu kredit, verifikasi, dsb.)
type: free-tier               # free-tier | credits | open-source | free | trial
source: https://situs-resmi.com/pricing   # halaman resmi tempat info diambil
checked: 2026-12-12           # YYYY-MM-DD
tags: [postgres, serverless]  # opsional
local: false                  # opsional: true kalau produk Indonesia
```

| `type` | Artinya |
| :-- | :-- |
| `free-tier` | Paket gratis permanen dengan batas. |
| `credits` | Kredit sekali, misalnya $100 di awal. |
| `open-source` | Perangkat lunak terbuka yang bisa dijalankan sendiri. |
| `free` | Gratis tanpa batas berarti, misalnya data publik. |
| `trial` | Uji coba berbatas waktu. |

## Logo

Simpan ikon resmi di `public/logos/<id>.png` (persegi, minimal 64 px) atau `.svg`. Pakai ikon dari situs resminya,
bukan gambar buatan sendiri. Tanpa logo, situs menampilkan huruf pertama dan README menampilkan ikon kosong.

## Gaya tulisan

Bahasa Indonesia yang wajar, singkat, dan faktual. Tanpa kata promosi ("terbaik", "wajib"), tanpa membandingkan
atau menjelekkan layanan lain, tanpa em-dash. Angka ditulis seperti di halaman resmi.

## Item basi

Kalau batas berubah atau layanan tutup, perbarui berkasnya atau hapus. Item dengan `checked` lebih dari 6 bulan
diberi tanda "perlu dicek ulang" di situs.
