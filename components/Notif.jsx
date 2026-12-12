'use client';
import { useEffect, useState } from 'react';

// Tumpukan notifikasi, gaya panel gelap yang sama dengan tracker. Hilang sendiri setelah 5 detik.
export default function Notif() {
  const [daftar, setDaftar] = useState([]);
  useEffect(() => {
    const tambah = (e) => {
      const n = e.detail;
      setDaftar((d) => [...d.slice(-2), n]);
      setTimeout(() => setDaftar((d) => d.map((x) => (x.id === n.id ? { ...x, keluar: true } : x))), 4600);
      setTimeout(() => setDaftar((d) => d.filter((x) => x.id !== n.id)), 5000);
    };
    window.addEventListener('oi-notif', tambah);
    return () => window.removeEventListener('oi-notif', tambah);
  }, []);
  return (
    <div className="notif-wadah" aria-live="polite" aria-atomic="false">
      {daftar.map((n) => (
        <div key={n.id} className={`notif notif-${n.jenis}${n.keluar ? ' keluar' : ''}`} role="status">
          <span className="notif-titik" aria-hidden="true" />
          <span className="notif-isi">
            <b>{n.judul}</b>
            {n.isi && <span>{n.isi}</span>}
          </span>
          {n.angka && <span className="notif-angka mono">{n.angka}</span>}
          <button type="button" className="notif-tutup" aria-label="Tutup" onClick={() => setDaftar((d) => d.filter((x) => x.id !== n.id))}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
      ))}
    </div>
  );
}
