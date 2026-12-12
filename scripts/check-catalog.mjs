#!/usr/bin/env node
// Periksa semua berkas di catalog/. Gagal (exit 1) kalau ada galat. Dipakai CI dan `npm run build`.
import { loadCatalog } from '../lib/catalog.mjs';

const { categories, items, errors } = loadCatalog();
const per = Object.fromEntries(categories.map((c) => [c.slug, 0]));
for (const i of items) per[i.category]++;
for (const e of errors) console.error(`✗ ${e}`);
console.log(`${items.length} item valid di ${Object.values(per).filter(Boolean).length} kategori` + (errors.length ? `, ${errors.length} galat` : ''));
const basi = items.filter((i) => i.stale);
if (basi.length) console.log(`! ${basi.length} item perlu dicek ulang: ${basi.map((i) => i.file).join(', ')}`);
process.exit(errors.length ? 1 : 0);
