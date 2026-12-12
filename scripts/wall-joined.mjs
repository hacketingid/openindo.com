// Tanggal gabung Dinding = kapan wall/<user>.yml pertama kali masuk ke git.
// Jalankan di checkout yang punya riwayat git sebelum build (`npm run joined`); hasilnya lib/wall-joined.json
// (tidak di-commit). Server build tidak punya .git, jadi berkas ini ikut dikirim bersama kode.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const out = execFileSync('git', ['log', '--diff-filter=A', '--format=@%aI', '--name-only', '--', 'wall/'], { encoding: 'utf8' });
const hasil = {};
let tgl = null;
for (const baris of out.split('\n')) {
  if (baris.startsWith('@')) tgl = baris.slice(1);
  else if (/^wall\/[a-z0-9-]+\.yml$/.test(baris)) hasil[baris.slice(5, -4)] = tgl; // log terbaru dulu: yang tertua menimpa
}
fs.writeFileSync('lib/wall-joined.json', JSON.stringify(hasil, null, 1) + '\n');
console.log(`tanggal gabung: ${Object.keys(hasil).length} orang`);
