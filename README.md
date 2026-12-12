# OpenIndo

Katalog free tier, kredit, dan alat gratis untuk developer, dirawat komunitas developer Indonesia.
Lihat hasilnya di **[openindo.com/free](https://openindo.com/free/)**.

Tiap layanan diambil dari halaman resminya dan diberi tanggal cek. Layanan yang batasnya berubah atau
sudah tutup diperbarui lewat pull request.

## Kontribusi

Tambah atau perbarui layanan: satu berkas YAML di `catalog/<kategori>/`. Formatnya ada di
[CONTRIBUTING.md](CONTRIBUTING.md). Sebelum kirim PR:

```bash
npm ci
npm run check
```

Yang paling dibutuhkan:

- Layanan yang belum ada, terutama produk Indonesia.
- Item dengan tanda "Perlu dicek ulang" (terakhir dicek lebih dari 6 bulan lalu).
- Koreksi angka yang sudah berubah di halaman resminya.
