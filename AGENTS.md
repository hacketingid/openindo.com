# openindo.com

Situs [openindo.com](https://openindo.com): katalog free tier dan kredit developer (`/free/`) plus OpenIndo Starter Pack (`/`).

- Next.js 14 App Router, `output: 'export'` (situs statis di `out/`).
- Katalog: satu berkas YAML per layanan di `catalog/<kategori>/<id>.yml`, logo di `public/logos/<id>.png|svg`.
  Aturan isi ada di [CONTRIBUTING.md](CONTRIBUTING.md). Validator: `npm run check`.
- Daftar katalog di README dibuat `npm run readme` (`scripts/generate-readme.mjs`) di antara penanda `<!-- catalog:start -->` / `<!-- stats:start -->`; jangan diedit manual.
- Teks UI Bahasa Indonesia, slug URL bahasa Inggris, tanpa em-dash.
- Semua tautan keluar lewat `utm()` di `lib/site.js` (menambah `utm_source=openindo`).
- Tema gelap/terang disimpan di cookie `oi_tema`.

```bash
npm ci
npm run dev     # http://localhost:4988
npm run build   # cek katalog + build statis ke out/
```

Catatan deploy internal tidak disimpan di repo ini.
