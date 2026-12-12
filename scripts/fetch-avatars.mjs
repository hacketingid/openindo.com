// Salin foto GitHub peserta dinding ke public/avatars/<user>.png saat build, supaya pengunjung
// tidak perlu memuat gambar dari domain GitHub (bisa tertahan filter jaringan/peramban).
// Foto yang umurnya < 7 hari dilewati. Gagal unduh = tidak apa-apa, halaman memakai inisial.
import fs from 'node:fs';
import path from 'node:path';
import { loadWall } from '../lib/wall.mjs';

const DIR = path.join(process.cwd(), 'public', 'avatars');
fs.mkdirSync(DIR, { recursive: true });
const { orang } = loadWall();
const SEGAR = 7 * 864e5;
let baru = 0; let gagal = 0;
async function ambil(user) {
  const f = path.join(DIR, `${user}.png`);
  try { if (Date.now() - fs.statSync(f).mtimeMs < SEGAR) return; } catch {}
  try {
    const r = await fetch(`https://github.com/${user}.png?size=240`, { signal: AbortSignal.timeout(10000), redirect: 'follow' });
    const tipe = r.headers.get('content-type') || '';
    if (!r.ok || !tipe.startsWith('image/')) throw new Error(`${r.status} ${tipe}`);
    fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
    baru++;
  } catch (e) { gagal++; console.warn(`foto ${user} gagal: ${e.message}`); }
}
for (let i = 0; i < orang.length; i += 8) await Promise.all(orang.slice(i, i + 8).map((o) => ambil(o.user)));
console.log(`foto dinding: ${baru} baru, ${gagal} gagal, ${orang.length} orang`);
