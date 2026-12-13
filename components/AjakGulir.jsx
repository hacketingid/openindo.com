'use client';
import { useEffect, useState } from 'react';

// Penanda "masih ada di bawah" (13 Des 2026): si O kecil yang melirik ke bawah dan melompat pelan.
// Ikut terus selama halaman masih menyimpan isi di bawah layar, dan baru hilang saat isinya benar-benar habis.
// Diklik: lompat ke bagian berikutnya (judul atau section yang belum terlihat), bukan sekadar satu layar.
const SISA_MIN = 160;

function bagianBerikut() {
  const batas = window.innerHeight * 0.85;
  const calon = document.querySelectorAll('main h2, main section, main .grid, main .tambah-blok, main .faq, footer');
  for (const el of calon) {
    const top = el.getBoundingClientRect().top;
    if (top > batas) return window.scrollY + top - 80;
  }
  return null;
}

export default function AjakGulir() {
  const [sisa, setSisa] = useState(0);
  const [layar, setLayar] = useState(0);
  useEffect(() => {
    const cek = () => { setSisa(document.documentElement.scrollHeight - (window.scrollY + window.innerHeight)); setLayar(window.innerHeight); };
    const t = setTimeout(cek, 900);
    // Isi halaman bisa bertambah sesudah data dimuat, jadi tinggi halaman diperiksa ulang.
    const ro = new ResizeObserver(cek);
    ro.observe(document.body);
    window.addEventListener('scroll', cek, { passive: true });
    window.addEventListener('resize', cek);
    return () => { clearTimeout(t); ro.disconnect(); window.removeEventListener('scroll', cek); window.removeEventListener('resize', cek); };
  }, []);
  const tampil = sisa > SISA_MIN;
  const hampir = layar > 0 && sisa < layar * 0.8;
  const turun = () => {
    const ke = bagianBerikut();
    const maks = window.scrollY + window.innerHeight * 0.85;
    window.scrollTo({ top: ke != null ? Math.min(ke, maks) : maks, behavior: 'smooth' });
  };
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
      <span className="ag-teks">{hampir ? 'Sedikit lagi' : 'Masih ada di bawah'}</span>
      <svg className="ag-panah" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
