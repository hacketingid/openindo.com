'use client';
import { useEffect, useState } from 'react';

// Penanda "masih ada di bawah" (13 Des 2026): si O kecil yang melirik ke bawah dan melompat pelan.
// Muncul selama halaman masih bisa digulir dan pengunjung belum menggulir; hilang begitu mulai turun.
export default function AjakGulir() {
  const [tampil, setTampil] = useState(false);
  useEffect(() => {
    const cek = () => {
      const sisa = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
      setTampil(window.scrollY < 120 && sisa > 240);
    };
    const t = setTimeout(cek, 900);
    window.addEventListener('scroll', cek, { passive: true });
    window.addEventListener('resize', cek);
    return () => { clearTimeout(t); window.removeEventListener('scroll', cek); window.removeEventListener('resize', cek); };
  }, []);
  const turun = () => window.scrollBy({ top: window.innerHeight * 0.75, behavior: 'smooth' });
  return (
    <button type="button" className={`ag${tampil ? ' ag-tampil' : ''}`} onClick={turun} aria-label="Gulir ke bawah, masih ada lagi" tabIndex={tampil ? 0 : -1}>
      <span className="ag-pet" aria-hidden="true">
        <svg viewBox="0 0 48 48" width="40" height="40">
          <circle cx="24" cy="24" r="17" fill="none" stroke="currentColor" strokeWidth="7" />
          <circle cx="36" cy="10" r="5" fill="#ef3340" />
          <circle className="ag-mata" cx="19" cy="27" r="2.4" fill="currentColor" />
          <circle className="ag-mata" cx="29" cy="27" r="2.4" fill="currentColor" />
        </svg>
      </span>
      <span className="ag-teks">Masih ada di bawah</span>
      <svg className="ag-panah" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
