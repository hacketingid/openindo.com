// Bank teks postingan kampanye bagikan (Threads, X, FB, WA). Tiap orang dapat urutan
// yang berbeda (diacak berdasarkan akunnya), supaya timeline tidak penuh tulisan kembar.
// Placeholder: {link} = link profil/ajak orang itu, {repo} = repo GitHub, {domain} = domain
// yang dia klaim (template bertanda `domain: true` hanya dipakai kalau ada).
// Aturan tulisan: santai dan wajar, tanpa em-dash, tanpa nama vendor, tanpa "Rp0".

export const REPO = 'github.com/openindo/openindo.com';

export const TEMPLATE = [
  { domain: true, teks: 'Akhirnya punya {domain} 🎉 Dapetnya dari OpenIndo Starter Pack, gratis setahun.\n\nIni punyaku: {link}\nKatalog free tier buat dev-nya open source juga: {repo}' },
  { domain: true, teks: 'Baru klaim {domain} buat portofolio. Prosesnya cuma pilih nama, klik, beres.\n\nCobain juga: {link}' },
  { domain: true, teks: '{domain} resmi jadi rumah baru side project gue 😄\n\nAmbil punyamu sebelum ditutup: {link}\nRepo-nya di {repo}, bisa ikut nambahin' },
  { domain: true, teks: 'Pagi-pagi iseng nyoba OpenIndo, eh sekarang punya {domain}.\n\n{link}' },
  { domain: true, teks: 'Ternyata domain bisa didaftarin lewat AI agent juga. Gue tetep klik manual sih, sekarang punya {domain} 😅\n\nStarter Pack-nya di sini: {link}' },
  { domain: true, teks: 'New domain unlocked: {domain} ✨\n\nDev Indonesia yang belum punya domain sendiri, ini kesempatan: {link}' },
  { teks: 'Nemu katalog free tier, kredit, sama tools gratis buat developer yang batasnya dicek dari halaman resmi. Semuanya open source.\n\n{repo}' },
  { teks: 'Buat yang lagi bangun side project tapi budget tipis: OpenIndo ngumpulin free tier dan kredit startup yang masih berlaku, plus ada Starter Pack dari produk lokal.\n\n{link}' },
  { teks: 'Ada peta developer Indonesia di OpenIndo. Tiap orang nyalain titik kotanya lewat pull request 👀\n\nKota kamu udah nyala belum? {repo}' },
  { teks: 'Open source dari dev Indonesia buat dev Indonesia: katalog free tier, Starter Pack, sama Dinding developer.\n\nMampir: {link}\nKontribusi: {repo}' },
  { teks: 'PR pertama tahun ini: masukin nama gue ke Dinding Developer Indonesia. Cuma satu file YAML.\n\n{repo}' },
  { teks: 'Kalau kamu developer di Indonesia, cek OpenIndo. Isinya hal gratis yang beneran kepake, bukan trial 7 hari doang.\n\n{link}' },
  { teks: 'Thread singkat buat yang baru mulai ngoding:\n1. Hosting gratis\n2. Database gratis\n3. Domain .my.id\nSemuanya kekumpul di satu tempat: {link}' },
  { teks: 'Suka sama proyek komunitas yang rapi kayak gini. Tiap layanan satu file, ada tanggal ceknya, ada validasi otomatis di PR.\n\n{repo}' },
  { teks: 'Baru tahu ternyata banyak produk lokal yang ngasih perk buat developer. OpenIndo ngumpulin semuanya.\n\n{link}' },
  { teks: 'Weekend project: bikin web pribadi pakai domain .my.id dari OpenIndo Starter Pack. Lumayan buat CV.\n\n{link}' },
  { teks: 'Dev Indonesia, yuk ramein Dinding-nya. Biar kelihatan kita ada di mana aja, dari Aceh sampai Papua 🇮🇩\n\n{repo}' },
  { teks: 'Bookmark dulu: daftar free tier yang masih berlaku, dicek dari halaman resmi tiap layanan.\n\n{link}\nRepo: {repo}' },
  { teks: 'Hal kecil yang bikin semangat ngoding lagi: punya domain sendiri. Dapet dari sini: {link}' },
  { teks: 'Saran buat mahasiswa IT: klaim domain .my.id kamu sekarang, pasang portofolio, taruh di CV. Caranya gampang: {link}' },
];

// Acakan stabil per orang: kunci yang sama selalu menghasilkan urutan yang sama.
function acak(kunci) {
  let h = 2166136261;
  for (const c of String(kunci || 'tamu')) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}

/** Urutan template untuk satu orang. Template berdomain didahulukan kalau dia sudah punya domain. */
export function templateUntuk({ kunci, link, domain }) {
  const r = acak(kunci);
  const isi = (t) => t.teks.replaceAll('{link}', link).replaceAll('{repo}', REPO).replaceAll('{domain}', domain || '');
  const kocok = (a) => a.map((x) => [r(), x]).sort((p, q) => p[0] - q[0]).map(([, x]) => x);
  const berdomain = domain ? kocok(TEMPLATE.filter((t) => t.domain)) : [];
  const umum = kocok(TEMPLATE.filter((t) => !t.domain));
  return [...berdomain.slice(0, 3), ...umum].map(isi);
}

/** Tautan bagikan per platform. FB tidak menerima teks isian, jadi teksnya disalin dulu. */
export function tautanBagikan(platform, teks, link) {
  const t = encodeURIComponent(teks);
  if (platform === 'threads') return `https://www.threads.net/intent/post?text=${t}`;
  if (platform === 'x') return `https://x.com/intent/post?text=${t}`;
  if (platform === 'fb') return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent('https://' + link)}`;
  return `https://wa.me/?text=${t}`;
}
