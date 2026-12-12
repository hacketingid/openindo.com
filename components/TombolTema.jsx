'use client';
import { IkonBulan, IkonMatahari } from './Ikon';

// Ganti tema gelap/terang. Cookie oi_tema berlaku di .openindo.com supaya auth.openindo.com ikut.
export default function TombolTema() {
  function ganti() {
    const t = document.documentElement.dataset.tema === 'terang' ? 'gelap' : 'terang';
    document.documentElement.dataset.tema = t;
    const domain = location.hostname.endsWith('openindo.com') ? ';domain=.openindo.com' : '';
    const aman = location.protocol === 'https:' ? ';secure' : '';
    document.cookie = `oi_tema=${t};path=/;max-age=31536000;samesite=lax${domain}${aman}`;
    try { localStorage.removeItem('oi-tema'); } catch {}
  }
  return (
    <button className="btn-tema" type="button" onClick={ganti} aria-label="Ganti tema terang atau gelap" title="Ganti tema">
      <IkonMatahari className="ikon-matahari" />
      <IkonBulan className="ikon-bulan" />
    </button>
  );
}
