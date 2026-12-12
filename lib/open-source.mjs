// Open source buatan developer Indonesia: satu berkas per repo di open-source/<owner>--<repo>.yml.
// Dipakai saat build (app/open-source), oleh scripts/check-open-source.mjs dan README.
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

const DIR = path.join(process.cwd(), 'open-source');
const KEYS = ['repo', 'summary', 'topic', 'city', 'code'];
export const TOPIK = {
  ai: 'AI & data science', backend: 'Backend', frontend: 'Frontend', mobile: 'Mobile',
  data: 'Data Indonesia', devtools: 'Alat developer', payment: 'Pembayaran', lainnya: 'Lainnya',
};
const NAMA = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
const REPO = /^[A-Za-z0-9._-]{1,100}$/;

// Angka star, bahasa, dan deskripsi diambil saat build (scripts/fetch-open-source.mjs). Tidak ada = tanpa angka.
let META = {};
try { META = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'lib', 'open-source-meta.json'), 'utf8')); } catch {}

export function loadOpenSource() {
  const proyek = []; const errors = [];
  if (!fs.existsSync(DIR)) return { proyek, errors };
  for (const f of fs.readdirSync(DIR).sort()) {
    if (!f.endsWith('.yml')) { if (f !== 'README.md') errors.push(`open-source/${f}: cuma berkas .yml`); continue; }
    const rel = `open-source/${f}`; const salah = (m) => errors.push(`${rel}: ${m}`); const n0 = errors.length;
    let d;
    try { d = YAML.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); } catch (e) { salah(`YAML tidak valid (${e.message.split('\n')[0]})`); continue; }
    if (!d || typeof d !== 'object') { salah('kosong'); continue; }
    for (const k of Object.keys(d)) if (!KEYS.includes(k)) salah(`kolom "${k}" tidak dikenal (yang boleh: ${KEYS.join(', ')})`);
    const repo = String(d.repo ?? '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/$/, '');
    const [owner, nama, ...lebih] = repo.split('/');
    if (!owner || !nama || lebih.length || !NAMA.test(owner) || !REPO.test(nama)) salah('repo wajib, format owner/nama (contoh: gojek/heimdall)');
    else if (f !== `${owner.toLowerCase()}--${nama.toLowerCase()}.yml`) salah(`nama berkas harus ${owner.toLowerCase()}--${nama.toLowerCase()}.yml`);
    const summary = String(d.summary ?? '').trim();
    if (summary.length < 10 || summary.length > 140) salah('summary wajib, 10 sampai 140 karakter');
    if (/—/.test(summary)) salah('summary tanpa em-dash');
    const topic = String(d.topic ?? '').trim();
    if (!TOPIK[topic]) salah(`topic wajib salah satu dari: ${Object.keys(TOPIK).join(', ')}`);
    if (d.code != null && !/^[A-Za-z0-9]{4,20}$/.test(String(d.code))) salah('code harus kode ajakan OpenIndo (4-20 huruf/angka)');
    if (errors.length === n0) {
      const m = META[repo.toLowerCase()] || {};
      proyek.push({ repo, owner, nama, summary, topic, kota: d.city ? String(d.city).trim() : null,
        stars: m.stars ?? null, bahasa: m.language ?? null, arsip: !!m.archived, foto: fs.existsSync(path.join(process.cwd(), 'public', 'avatars', `${owner.toLowerCase()}.png`)) });
    }
  }
  const dobel = proyek.map((p) => p.repo.toLowerCase()).filter((r, i, a) => a.indexOf(r) !== i);
  for (const r of new Set(dobel)) errors.push(`repo ${r} ada lebih dari sekali`);
  proyek.sort((a, b) => (b.stars ?? -1) - (a.stars ?? -1) || a.repo.localeCompare(b.repo));
  return { proyek, errors };
}
