// Dinding Developer Indonesia: satu berkas per orang di wall/<username-github>.yml.
// Dipakai saat build (app/wall) dan oleh scripts/check-wall.mjs.
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { KOTA, ALIAS_KOTA } from './kota.mjs';

// Tanggal gabung dari scripts/wall-joined.mjs (riwayat git). Tidak ada berkasnya = tanpa tanggal.
let JOINED = {};
try { JOINED = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'lib', 'wall-joined.json'), 'utf8')); } catch {}

const DIR = path.join(process.cwd(), 'wall');
// Aturan nama pengguna GitHub: huruf/angka/minus, tidak diawali/diakhiri minus, maks 39.
export const USER = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/;
const KEYS = ['name', 'city', 'code'];

// Nama kota disatukan supaya peringkat tidak terpecah ("Kota Bandung", "bandung" = "Bandung").
const ALIAS = {
  'dki jakarta': 'Jakarta', 'jakarta pusat': 'Jakarta', 'jakarta selatan': 'Jakarta', 'jakarta barat': 'Jakarta',
  'jakarta timur': 'Jakarta', 'jakarta utara': 'Jakarta', jkt: 'Jakarta', jogja: 'Yogyakarta', jogjakarta: 'Yogyakarta',
  yogya: 'Yogyakarta', 'di yogyakarta': 'Yogyakarta', sby: 'Surabaya', bdg: 'Bandung',
};
export function rapikanKota(s) {
  let k = String(s || '').replace(/\s+/g, ' ').trim().replace(/^(kota|kab\.?|kabupaten)\s+/i, '');
  const a = ALIAS[k.toLowerCase()] || ALIAS_KOTA[k.toLowerCase()];
  if (a) return a;
  const rapi = k.toLowerCase().replace(/(^|[\s-])\p{L}/gu, (m) => m.toUpperCase());
  // Samakan dengan ejaan di daftar koordinat kalau cuma beda huruf besar (mis. "Palangka raya").
  return Object.keys(KOTA).find((n) => n.toLowerCase() === rapi.toLowerCase()) || rapi;
}

export function loadWall() {
  const orang = []; const errors = [];
  if (!fs.existsSync(DIR)) return { orang, kota: [], errors };
  for (const f of fs.readdirSync(DIR).sort()) {
    if (!f.endsWith('.yml')) { if (f !== 'README.md') errors.push(`wall/${f}: cuma berkas .yml`); continue; }
    const rel = `wall/${f}`; const user = f.slice(0, -4);
    const salah = (m) => errors.push(`${rel}: ${m}`); const n0 = errors.length;
    if (!USER.test(user)) salah('nama berkas harus username GitHub kamu, huruf kecil (contoh: budi-santoso.yml)');
    let d;
    try { d = YAML.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); } catch (e) { salah(`YAML tidak valid (${e.message.split('\n')[0]})`); continue; }
    if (!d || typeof d !== 'object') { salah('kosong'); continue; }
    for (const k of Object.keys(d)) if (!KEYS.includes(k)) salah(`kolom "${k}" tidak dikenal (yang boleh: ${KEYS.join(', ')})`);
    const nama = String(d.name ?? '').trim(); const kota = rapikanKota(d.city);
    if (!nama || nama.length > 40) salah('name wajib, maks 40 karakter');
    if (!kota || kota.length > 40) salah('city wajib, maks 40 karakter');
    if (/https?:|www\.|[<>]/i.test(nama + kota)) salah('name dan city tidak boleh berisi tautan');
    if (d.code != null && !/^[A-Za-z0-9]{4,20}$/.test(String(d.code))) salah('code (kode ajakan) 4-20 huruf/angka');
    if (errors.length === n0) orang.push({
      user, nama, kota, kode: d.code ? String(d.code).toUpperCase() : null, sejak: JOINED[user] || null,
      foto: fs.existsSync(path.join(process.cwd(), 'public', 'avatars', `${user}.png`)),
    });
  }
  const hit = new Map();
  for (const o of orang) hit.set(o.kota, (hit.get(o.kota) || 0) + 1);
  const kota = [...hit].map(([nama, n]) => ({ nama, n, ll: KOTA[nama] || null })).sort((a, b) => b.n - a.n || a.nama.localeCompare(b.nama, 'id'));
  return { orang, kota, errors };
}
