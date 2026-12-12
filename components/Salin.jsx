'use client';
import { useState } from 'react';

export default function Salin({ teks, style }) {
  const [tersalin, setTersalin] = useState(false);
  async function salin() {
    try { await navigator.clipboard.writeText(teks); } catch {
      const a = document.createElement('textarea'); a.value = teks; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove();
    }
    setTersalin(true); setTimeout(() => setTersalin(false), 1500);
  }
  return <button className="btn btn-outline btn-sm" style={{ margin: 0, ...style }} type="button" onClick={salin}>{tersalin ? 'Tersalin' : 'Salin'}</button>;
}
