// Cek wall/*.yml. Gagal (exit 1) kalau ada berkas yang salah.
import { loadWall } from '../lib/wall.mjs';
const { orang, kota, errors } = loadWall();
for (const e of errors) console.error(e);
if (errors.length) { console.error(`\n${errors.length} galat di wall/`); process.exit(1); }
console.log(`${orang.length} orang di dinding dari ${kota.length} kota`);
