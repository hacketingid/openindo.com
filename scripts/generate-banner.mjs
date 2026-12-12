#!/usr/bin/env node
// Gambar ulang banner README (.github/assets/banner-*.svg): logo, tagline, dan peta titik Nusantara
// dengan kota anggota Dinding yang menyala. Pakai: `npm run banner`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(ROOT);
const PETA = JSON.parse(fs.readFileSync('lib/peta-titik.json', 'utf8'));
const { KOTA } = await import('../lib/kota.mjs');
const { loadWall } = await import('../lib/wall.mjs');
const { loadCatalog } = await import('../lib/catalog.mjs');

// Logo: ambil path wordmark dari banner lama supaya bentuknya sama persis dengan situs.
const LAMA = fs.readFileSync('.github/assets/banner-terang.svg', 'utf8');
const LOGO = LAMA.match(/<svg x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*" (viewBox="[^"]*">[\s\S]*?<\/svg>)/)?.[1];
if (!LOGO) { console.error('Logo tidak ditemukan di banner lama'); process.exit(1); }
const W = 1280, H = 440;
const { items } = loadCatalog();
const kota = [...new Set(loadWall().orang.map((o) => o.kota || o.city).filter((c) => KOTA[c]))];

// Peta: 116 x 44 grid, diletakkan di kanan.
const S = 6.4, X0 = 500, Y0 = 118;
const titik = PETA.titik.map(([k, r]) => `M${(X0 + k * S).toFixed(1)} ${(Y0 + r * S).toFixed(1)}h0`).join('');
const xy = ([lat, lon]) => [X0 + ((lon - PETA.lon0) / PETA.step) * S, Y0 + ((PETA.lat1 - lat) / PETA.step) * S];

function banner(t) {
  const nyala = kota.map((c) => {
    const [x, y] = xy(KOTA[c]);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14" fill="#e11d2e" opacity=".16"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#e11d2e"/>`;
  }).join('');
  const logo = `<svg x="64" y="72" width="300" height="68.7" ${LOGO.replace(/fill="#(09090b|fafafa)"/g, `fill="${t.fg}"`)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="OpenIndo: free tier, kredit, dan alat gratis untuk developer Indonesia">
<title>OpenIndo</title>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="20" fill="${t.bg}" stroke="${t.garis}"/>
<path d="${titik}" stroke="${t.titik}" stroke-width="3.2" stroke-linecap="round"/>
${nyala}
${logo}
<text x="64" y="206" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="30" font-weight="500" fill="${t.fg}">Free tier, kredit, dan alat gratis</text>
<text x="64" y="246" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="30" font-weight="500" fill="${t.fg}">untuk developer Indonesia</text>
<text x="64" y="366" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="17" fill="${t.redup}">${items.length} layanan · dicek dari halaman resmi</text>
<text x="64" y="394" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="17" fill="${t.redup}">openindo.com</text>
</svg>
`;
}

const tema = {
  terang: { bg: '#ffffff', fg: '#09090b', redup: '#71717a', garis: '#e4e4e7', titik: '#d4d4d8' },
  gelap: { bg: '#09090b', fg: '#fafafa', redup: '#a1a1aa', garis: '#27272a', titik: '#3f3f46' },
};
for (const [nama, t] of Object.entries(tema)) fs.writeFileSync(`.github/assets/banner-${nama}.svg`, banner(t));
console.log(`Banner diperbarui: ${items.length} layanan, kota menyala: ${kota.join(', ') || '-'}`);
