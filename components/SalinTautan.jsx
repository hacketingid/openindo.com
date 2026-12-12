'use client';
import { useState } from 'react';

export default function SalinTautan({ url }) {
  const [ok, setOk] = useState(false);
  return (
    <button type="button" className="btn btn-outline" onClick={async () => {
      try { await navigator.clipboard.writeText(url); setOk(true); setTimeout(() => setOk(false), 1600); } catch {}
    }}>{ok ? 'Tautan disalin' : 'Salin tautan profil'}</button>
  );
}
