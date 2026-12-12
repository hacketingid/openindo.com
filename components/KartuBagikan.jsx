'use client';
import { useMemo, useState } from 'react';
import Salin from './Salin';
import { IkonSosmed } from './IkonSosmed';
import { api } from '@/lib/api';
import { notif } from '@/lib/notif';
import { templateUntuk, tautanBagikan } from '@/lib/template-posting';

const PLATFORM = [
  ['threads', 'Threads', 'threads'],
  ['x', 'X', 'x'],
  ['fb', 'Facebook', 'facebook'],
  ['wa', 'WhatsApp', 'whatsapp'],
];
// Tautan postingan yang diterima untuk bonus (WhatsApp tidak punya tautan postingan publik).
const POLA = {
  threads: /^https?:\/\/(www\.)?threads\.(net|com)\/@[^/\s]+\/post\/[^\s]+$/i,
  x: /^https?:\/\/(www\.)?(x|twitter)\.com\/[^/\s]+\/status\/\d+/i,
  fb: /^https?:\/\/(www\.|m\.|web\.)?facebook\.com\/[^\s]+$/i,
};
const platformDari = (u) => Object.keys(POLA).find((k) => POLA[k].test(u.trim()));

/** Link yang dibagikan. Sementara memakai kode ajakan; nanti diganti openindo.com/@handle. */
export const linkSaya = (me) => (me?.handle ? `openindo.com/@${me.handle}` : me?.ref ? `openindo.com/?ref=${me.ref}` : 'openindo.com');

export default function KartuBagikan({ me, domain, onBonus }) {
  const link = linkSaya(me);
  const daftar = useMemo(() => templateUntuk({ kunci: me?.ref || me?.email, link, domain }), [me?.ref, me?.email, link, domain]);
  const [i, setI] = useState(0);
  const [teks, setTeks] = useState(null);
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState({ jenis: '', teks: '' });
  const [kirim, setKirim] = useState(false);
  const isi = teks ?? daftar[i % daftar.length];

  function lain() { setI((x) => x + 1); setTeks(null); }
  async function bagikan(p) {
    // FB tidak menerima teks isian: salin dulu supaya tinggal ditempel.
    if (p === 'fb') try { await navigator.clipboard.writeText(isi); } catch {}
    window.open(tautanBagikan(p, isi, link), '_blank', 'noopener');
  }
  async function kirimTautan(e) {
    e.preventDefault();
    const p = platformDari(url);
    if (!p) { setStatus({ jenis: 'galat', teks: 'Tempel tautan postingan Threads, X, atau Facebook.' }); return; }
    setKirim(true);
    const r = await api('/api/openindo/social', { method: 'POST', body: JSON.stringify({ url: url.trim() }) });
    setKirim(false);
    if (!r.ok) { setStatus({ jenis: 'galat', teks: r.message || 'Gagal mengirim. Coba lagi.' }); return; }
    setUrl('');
    setStatus({ jenis: 'ok', teks: r.slot ? `Jatah kamu nambah ${r.slot}.` : 'Tautan diterima.' });
    const label = { threads: 'Threads', x: 'X', fb: 'Facebook' }[r.platform] || 'postingan';
    notif(r.slot ? { judul: `Bonus dari ${label} masuk`, isi: 'Terima kasih sudah bagikan OpenIndo', angka: `+${r.slot}` } : { judul: 'Tautan diterima', isi: `Bonus ${label} sudah pernah kamu ambil` });
    onBonus?.(r);
  }

  return (
    <div className="bagikan">
      <div className="bagikan-kepala">
        <p className="label" style={{ margin: 0 }}>Bagikan, jatah domain kamu nambah</p>
        <button className="btn btn-outline btn-sm" type="button" onClick={lain}>Tulisan lain</button>
      </div>
      <textarea className="bagikan-teks" value={isi} onChange={(e) => setTeks(e.target.value)} rows={6} aria-label="Teks postingan" />
      <div className="bagikan-aksi">
        <Salin teks={isi} />
        {PLATFORM.map(([k, label, ikon]) => (
          <button key={k} className="btn btn-outline btn-sm tombol-sosmed" type="button" onClick={() => bagikan(k)}><IkonSosmed nama={ikon} ukuran={18} />{label}</button>
        ))}
      </div>
      <p className="bagikan-catatan">Teks bisa kamu ubah sesukamu. Tiap orang dapat pilihan tulisan yang berbeda.</p>
      <form className="bagikan-form" onSubmit={kirimTautan}>
        <input className="input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Sudah posting? Tempel tautan postinganmu" inputMode="url" />
        <button className="btn btn-primary btn-sm" type="submit" disabled={kirim || !url.trim()}>{kirim ? 'Mengirim…' : 'Kirim'}</button>
      </form>
      {status.teks && <p className={`bagikan-status ${status.jenis}`} aria-live="polite">{status.teks}</p>}
      <p className="bagikan-catatan">+1 domain per platform (Threads, X, Facebook), sekali per platform.</p>
    </div>
  );
}
