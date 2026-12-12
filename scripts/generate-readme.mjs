#!/usr/bin/env node
// Tulis ulang bagian katalog dan statistik di README.md dari isi catalog/.
// Pakai: `npm run readme` (tulis) atau `node scripts/generate-readme.mjs --check` (gagal kalau README belum diperbarui).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(ROOT); // lib/catalog.mjs membaca relatif ke cwd
const { loadCatalog, TYPES } = await import('../lib/catalog.mjs');
const { loadWall } = await import('../lib/wall.mjs');

const SITE = 'https://openindo.com/free';
const KOLOM = 6;
const LOGO_PX = 32;
const LOGO_KOSONG = '.github/assets/logo-kosong.svg';
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/** Tautan keluar membawa utm_source=openindo (sama dengan utm() di lib/site.js). Tautan ke openindo.com dibiarkan. */
function utm(u) {
  try {
    const x = new URL(u);
    if (/(^|\.)openindo\.com$/.test(x.hostname) || x.searchParams.has('utm_source')) return u;
    x.searchParams.set('utm_source', 'openindo'); return x.toString();
  } catch { return u; }
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tanggal = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${BULAN[m - 1]} ${y}`; };
const badge = (label, nilai, warna) =>
  `https://img.shields.io/badge/${encodeURIComponent(label.replace(/-/g, '--'))}-${encodeURIComponent(String(nilai).replace(/-/g, '--'))}-${warna}?style=flat-square`;

const { categories, items, errors } = loadCatalog();
if (errors.length) {
  for (const e of errors) console.error(`✗ ${e}`);
  console.error('Perbaiki galat katalog dulu (npm run check).');
  process.exit(1);
}

const perKategori = categories
  .map((c) => ({ ...c, items: items.filter((i) => i.category === c.slug) }))
  .filter((c) => c.items.length);
const lokal = items.filter((i) => i.local).length;
const terbaru = items.reduce((a, i) => (i.checked > a ? i.checked : a), '');
const perTipe = Object.entries(TYPES)
  .map(([k, label]) => [label, items.filter((i) => i.type === k).length])
  .filter(([, n]) => n);

// Statistik di bagian atas README.
const stats = [
  '<p align="center">',
  `  <a href="${SITE}/"><img alt="${items.length} layanan" src="${badge('layanan', items.length, '09090b')}"></a>`,
  `  <a href="#katalog"><img alt="${perKategori.length} kategori" src="${badge('kategori', perKategori.length, '09090b')}"></a>`,
  `  <img alt="${lokal} produk Indonesia" src="${badge('produk Indonesia', lokal, 'e11d2e')}">`,
  `  <img alt="Dicek ${tanggal(terbaru)}" src="${badge('dicek', tanggal(terbaru), '52525b')}">`,
  '</p>',
].join('\n');

// Daftar isi kategori: tabel ringkas dua kolom.
const daftar = [];
daftar.push('| Kategori | Layanan | Kategori | Layanan |', '| :-- | --: | :-- | --: |');
for (let i = 0; i < perKategori.length; i += 2) {
  const sel = (c) => (c ? `[${c.label}](#${c.slug}) | ${c.items.length}` : ' | ');
  daftar.push(`| ${sel(perKategori[i])} | ${sel(perKategori[i + 1])} |`);
}

// Grid logo per kategori.
function grid(list) {
  const baris = [];
  for (let i = 0; i < list.length; i += KOLOM) {
    const sel = list.slice(i, i + KOLOM).map((it) => {
      const src = it.logo ? `public${it.logo}` : LOGO_KOSONG;
      return `    <td align="center" valign="top" width="${Math.floor(100 / KOLOM)}%"><a href="${esc(utm(it.url))}"><img src="${src}" width="${LOGO_PX}" height="${LOGO_PX}" alt=""><br><sub>${esc(it.name)}</sub></a></td>`;
    });
    baris.push(['  <tr>', ...sel, '  </tr>'].join('\n'));
  }
  return ['<table>', ...baris, '</table>'].join('\n');
}

const bagian = perKategori.map((c) => [
  `<h3 id="${c.slug}">${esc(c.label)} <sup>${c.items.length}</sup></h3>`,
  '',
  `${c.desc} [Lihat batas lengkap di openindo.com](${SITE}/${c.slug}/)`,
  '',
  grid(c.items),
].join('\n'));

const katalog = [
  daftar.join('\n'),
  '',
  `Jenis: ${perTipe.map(([l, n]) => `${l} ${n}`).join(' · ')}. Batas, syarat, dan tanggal cek tiap layanan ada di situs.`,
  '',
  bagian.join('\n\n'),
].join('\n');

// Dinding: foto anggota (dari GitHub) + satu kotak kosong ajakan.
const { orang } = loadWall();
const kotaWall = new Set(orang.map((o) => o.kota).filter(Boolean));
const dinding = [
  '<p align="center">',
  ...orang.map((o) => `  <a href="https://openindo.com/@${o.user}"><img src="https://github.com/${o.user}.png?size=112" width="56" height="56" alt="${esc(o.nama)}" title="${esc(o.nama)}${o.kota ? ', ' + esc(o.kota) : ''}"></a>`),
  `  <a href="wall/README.md"><img src=".github/assets/dinding-tambah.svg" width="56" height="56" alt="Tambah namamu"></a>`,
  '</p>',
  '',
  `<p align="center"><sub>${orang.length} developer dari ${kotaWall.size} kota · <a href="https://openindo.com/wall/">lihat peta di openindo.com/wall</a></sub></p>`,
].join('\n');

function ganti(teks, nama, isi) {
  const re = new RegExp(`(<!-- ${nama}:start -->)[\\s\\S]*?(<!-- ${nama}:end -->)`);
  if (!re.test(teks)) { console.error(`Penanda <!-- ${nama}:start --> / <!-- ${nama}:end --> tidak ada di README.md`); process.exit(1); }
  return teks.replace(re, (_, a, b) => `${a}\n${isi}\n${b}`);
}

const file = path.join(ROOT, 'README.md');
const lama = fs.readFileSync(file, 'utf8');
const baru = ganti(ganti(ganti(lama, 'stats', stats), 'catalog', katalog), 'wall', dinding);

// Pastikan semua gambar lokal yang dirujuk ada.
const hilang = [...baru.matchAll(/src="(?!https?:)([^"]+)"/g)].map((m) => m[1]).filter((p) => !fs.existsSync(path.join(ROOT, p)));
if (hilang.length) { console.error(`Gambar tidak ditemukan: ${[...new Set(hilang)].join(', ')}`); process.exit(1); }

if (process.argv.includes('--check')) {
  if (baru !== lama) { console.error('README.md belum diperbarui. Jalankan: npm run readme'); process.exit(1); }
  console.log('README.md sudah sesuai katalog.');
} else {
  fs.writeFileSync(file, baru);
  console.log(`README.md diperbarui: ${items.length} layanan di ${perKategori.length} kategori` + (baru === lama ? ' (tidak ada perubahan)' : ''));
}
