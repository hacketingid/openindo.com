// Ambil star, bahasa, dan status arsip tiap repo open-source/ ke lib/open-source-meta.json, plus foto
// pemiliknya ke public/avatars/. Dijalankan saat build. Pakai GITHUB_TOKEN kalau ada (batas API lebih longgar).
// Gagal = tidak apa-apa: data lama dipakai, halaman tetap jalan tanpa angka.
import fs from 'node:fs';
import path from 'node:path';
import { loadOpenSource } from '../lib/open-source.mjs';

const F = path.join(process.cwd(), 'lib', 'open-source-meta.json');
const AV = path.join(process.cwd(), 'public', 'avatars');
fs.mkdirSync(AV, { recursive: true });
let meta = {};
try { meta = JSON.parse(fs.readFileSync(F, 'utf8')); } catch {}
const H = { 'User-Agent': 'openindo-build', Accept: 'application/vnd.github+json', ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) };
const { proyek } = loadOpenSource();
let ok = 0, gagal = 0;
for (const p of proyek) {
  try {
    const r = await fetch(`https://api.github.com/repos/${p.repo}`, { headers: H, signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json();
    meta[p.repo.toLowerCase()] = { stars: j.stargazers_count, language: j.language, archived: j.archived, t: Date.now() };
    ok++;
  } catch (e) { gagal++; console.warn(`repo ${p.repo}: ${e.message}`); }
  const fo = path.join(AV, `${p.owner.toLowerCase()}.png`);
  try { if (Date.now() - fs.statSync(fo).mtimeMs < 7 * 864e5) continue; } catch {}
  try {
    const r = await fetch(`https://github.com/${p.owner}.png?size=160`, { signal: AbortSignal.timeout(10000), redirect: 'follow' });
    if (r.ok && (r.headers.get('content-type') || '').startsWith('image/')) fs.writeFileSync(fo, Buffer.from(await r.arrayBuffer()));
  } catch {}
}
fs.writeFileSync(F, JSON.stringify(meta, null, 1) + '\n');
console.log(`open source: ${ok} diperbarui, ${gagal} gagal, ${proyek.length} repo`);
