// Koordinat kira-kira (lintang, bujur) kota di Indonesia untuk titik di peta /wall.
// Kota yang tidak ada di sini tetap masuk peringkat, hanya tidak punya titik di peta.
export const KOTA = {
  'Banda Aceh': [5.55, 95.32], Lhokseumawe: [5.18, 97.15], Medan: [3.59, 98.67], 'Pematangsiantar': [2.96, 99.06],
  Padang: [-0.95, 100.35], Bukittinggi: [-0.31, 100.37], Pekanbaru: [0.51, 101.45], Batam: [1.13, 104.05],
  'Tanjung Pinang': [0.92, 104.45], Jambi: [-1.61, 103.61], Palembang: [-2.98, 104.75], Bengkulu: [-3.8, 102.27],
  'Pangkal Pinang': [-2.13, 106.11], 'Bandar Lampung': [-5.43, 105.26], Metro: [-5.11, 105.31],
  Jakarta: [-6.2, 106.85], Bogor: [-6.6, 106.8], Depok: [-6.4, 106.82], Tangerang: [-6.18, 106.63],
  'Tangerang Selatan': [-6.29, 106.72], Bekasi: [-6.24, 106.99], Serang: [-6.12, 106.15], Cilegon: [-6.0, 106.05],
  Sukabumi: [-6.92, 106.93], Cianjur: [-6.82, 107.14], Bandung: [-6.91, 107.61], Cimahi: [-6.87, 107.54],
  Karawang: [-6.3, 107.3], Purwakarta: [-6.56, 107.44], Garut: [-7.21, 107.9], Tasikmalaya: [-7.33, 108.22],
  Cirebon: [-6.73, 108.55], Tegal: [-6.87, 109.14], Pekalongan: [-6.89, 109.67], Purwokerto: [-7.42, 109.23],
  Semarang: [-6.97, 110.42], Salatiga: [-7.33, 110.5], Magelang: [-7.47, 110.22], Kudus: [-6.8, 110.84],
  Surakarta: [-7.57, 110.82], Yogyakarta: [-7.8, 110.36], Madiun: [-7.63, 111.52], Kediri: [-7.82, 112.01],
  Blitar: [-8.1, 112.17], Malang: [-7.98, 112.63], Batu: [-7.87, 112.52], Surabaya: [-7.25, 112.75],
  Sidoarjo: [-7.45, 112.72], Gresik: [-7.16, 112.65], Mojokerto: [-7.47, 112.43], Pasuruan: [-7.65, 112.91],
  Probolinggo: [-7.75, 113.22], Jember: [-8.17, 113.7], Banyuwangi: [-8.22, 114.37], Denpasar: [-8.65, 115.22],
  Mataram: [-8.58, 116.12], Bima: [-8.46, 118.73], Kupang: [-10.17, 123.6], Ende: [-8.84, 121.66],
  Pontianak: [-0.03, 109.33], Singkawang: [0.91, 108.98], 'Palangka Raya': [-2.21, 113.92], Banjarmasin: [-3.32, 114.59],
  Banjarbaru: [-3.44, 114.83], Balikpapan: [-1.27, 116.83], Samarinda: [-0.5, 117.15], Bontang: [0.13, 117.5],
  Tarakan: [3.3, 117.63], 'Nusantara': [-0.97, 116.7], Makassar: [-5.14, 119.43], Parepare: [-4.01, 119.62],
  Palopo: [-2.99, 120.2], Kendari: [-3.97, 122.51], Baubau: [-5.47, 122.6], Palu: [-0.9, 119.87],
  Gorontalo: [0.54, 123.06], Manado: [1.47, 124.84], Bitung: [1.44, 125.19], Mamuju: [-2.68, 118.89],
  Ambon: [-3.7, 128.18], Ternate: [0.79, 127.38], Sorong: [-0.88, 131.26], Manokwari: [-0.86, 134.08],
  Jayapura: [-2.53, 140.72], Merauke: [-8.49, 140.4], Timika: [-4.55, 136.89],
};
// Ejaan lain yang sering dipakai orang.
export const ALIAS_KOTA = { solo: 'Surakarta', 'tangsel': 'Tangerang Selatan', 'ikn': 'Nusantara', 'palangkaraya': 'Palangka Raya', 'pangkalpinang': 'Pangkal Pinang', 'tanjungpinang': 'Tanjung Pinang', 'lampung': 'Bandar Lampung', 'bali': 'Denpasar', 'lombok': 'Mataram' };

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

