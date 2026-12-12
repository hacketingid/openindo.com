// Baca dan periksa katalog di catalog/. Dipakai saat build (app/free) dan oleh scripts/check-catalog.mjs.
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

const DIR = path.join(process.cwd(), 'catalog');
export const TYPES = { 'free-tier': 'Free tier', credits: 'Kredit', 'open-source': 'Open source', free: 'Gratis', trial: 'Uji coba' };
const KEYS = ['name', 'url', 'category', 'summary', 'highlight', 'limits', 'requires', 'type', 'source', 'checked', 'tags', 'local'];
const WAJIB = ['name', 'url', 'category', 'summary', 'limits', 'type', 'source', 'checked'];
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const STALE_DAYS = 183;

const LOGOS = path.join(process.cwd(), 'public', 'logos');
function logoOf(id) {
  for (const ext of ['svg', 'png']) if (fs.existsSync(path.join(LOGOS, `${id}.${ext}`))) return `/logos/${id}.${ext}`;
  return null;
}

export function loadCategories() {
  return YAML.parse(fs.readFileSync(path.join(DIR, '_categories.yml'), 'utf8'));
}

/** Semua item + daftar galat. Item yang galat tidak ikut di `items`. */
export function loadCatalog({ today = new Date() } = {}) {
  const categories = loadCategories();
  const slugs = new Set(categories.map((c) => c.slug));
  const items = []; const errors = []; const urls = new Map();
  for (const dir of fs.readdirSync(DIR, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    if (!slugs.has(dir.name)) { errors.push(`catalog/${dir.name}/: kategori tidak dikenal`); continue; }
    for (const f of fs.readdirSync(path.join(DIR, dir.name)).sort()) {
      if (!f.endsWith('.yml')) continue;
      const rel = `catalog/${dir.name}/${f}`;
      const raw = fs.readFileSync(path.join(DIR, dir.name, f), 'utf8');
      const salah = (m) => errors.push(`${rel}: ${m}`);
      const n0 = errors.length;
      let d;
      try { d = YAML.parse(raw); } catch (e) { salah(`YAML tidak valid (${e.message.split('\n')[0]})`); continue; }
      if (!d || typeof d !== 'object') { salah('kosong'); continue; }
      const id = f.slice(0, -4);
      if (!ID.test(id)) salah('nama berkas harus huruf kecil, angka, dan tanda minus');
      if (raw.includes('—')) salah('ada em-dash (—), ganti dengan koma atau titik');
      for (const k of Object.keys(d)) if (!KEYS.includes(k)) salah(`kolom tidak dikenal: ${k}`);
      for (const k of WAJIB) if (d[k] === undefined || d[k] === null || d[k] === '') salah(`kolom wajib kosong: ${k}`);
      if (d.category && d.category !== dir.name) salah(`category "${d.category}" tidak sama dengan folder "${dir.name}"`);
      for (const k of ['url', 'source']) if (d[k] && !/^https:\/\/[^\s]+$/.test(String(d[k]))) salah(`${k} harus https://`);
      if (d.type && !TYPES[d.type]) salah(`type harus salah satu: ${Object.keys(TYPES).join(', ')}`);
      if (d.summary && String(d.summary).length > 180) salah('summary maksimal 180 karakter');
      if (d.highlight !== undefined && (typeof d.highlight !== 'string' || !d.highlight.trim() || d.highlight.length > 24)) salah('highlight maksimal 24 karakter');
      if (d.limits !== undefined && (!Array.isArray(d.limits) || d.limits.length < 1 || d.limits.length > 5 || d.limits.some((x) => typeof x !== 'string' || !x.trim()))) salah('limits harus daftar 1 sampai 5 teks');
      if (d.tags !== undefined && (!Array.isArray(d.tags) || d.tags.some((t) => !ID.test(String(t))))) salah('tags harus daftar huruf kecil');
      if (d.local !== undefined && typeof d.local !== 'boolean') salah('local harus true atau false');
      const checked = d.checked instanceof Date ? d.checked.toISOString().slice(0, 10) : String(d.checked || '');
      if (d.checked && (!/^\d{4}-\d{2}-\d{2}$/.test(checked) || Number.isNaN(Date.parse(checked)))) salah('checked harus YYYY-MM-DD');
      else if (d.checked && Date.parse(checked) > today.getTime() + 86400000) salah('checked tidak boleh di masa depan');
      if (d.url) {
        const kunci = String(d.url).replace(/\/+$/, '').toLowerCase();
        if (urls.has(kunci)) salah(`url sama dengan ${urls.get(kunci)}`); else urls.set(kunci, rel);
      }
      if (errors.length > n0) continue;
      const umur = (today.getTime() - Date.parse(checked)) / 86400000;
      items.push({
        id, name: String(d.name), url: d.url, category: d.category, summary: String(d.summary),
        highlight: d.highlight ? String(d.highlight) : null, logo: logoOf(id),
        limits: d.limits, requires: d.requires ? String(d.requires) : null, type: d.type, source: d.source,
        checked, stale: umur > STALE_DAYS, tags: d.tags || [], local: d.local === true, file: rel,
      });
    }
  }
  items.sort((a, b) => a.name.localeCompare(b.name, 'id'));
  return { categories, items, errors };
}
