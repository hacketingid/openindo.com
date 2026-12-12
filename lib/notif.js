// Notifikasi kecil di pojok layar. Panggil notif({ judul, isi, jenis: 'ok' | 'gagal' }) dari komponen mana pun.
export function notif(n) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('oi-notif', { detail: { id: Date.now() + Math.random(), jenis: 'ok', ...n } }));
}
