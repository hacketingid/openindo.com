'use client';
import { useMemo, useState } from 'react';
import { utm } from '@/lib/site';

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const tgl = (s) => { const [y, m, d] = s.split('-').map(Number); return `${d} ${BULAN[m - 1]} ${y}`; };
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };

function Baris({ i, types }) {
  return (
    <li className="kr">
      <details>
        <summary>
          {i.logo ? <img className="kr-logo" src={i.logo} alt="" width="28" height="28" loading="lazy" /> : <span className="kr-logo kr-huruf" aria-hidden="true">{i.name[0]}</span>}
          <span className="kr-teks">
            <span className="kr-nama">{i.name}{i.local && <span className="kr-lokal">Lokal</span>}</span>
            <span className="kr-ringkas">{i.summary}</span>
          </span>
          <span className="kr-angka">
            <span className="mono">{i.highlight}</span>
            <span className="kr-jenis">{types[i.type]}</span>
          </span>
          <svg className="kr-panah" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </summary>
        <div className="kr-detail">
          <ul className="kr-batas">{i.limits.map((l) => <li key={l}>{l}</li>)}</ul>
          {i.requires && <p className="kr-syarat">{i.requires}</p>}
          <p className="kr-kaki">
            <a className="kr-buka" href={utm(i.url)} target="_blank" rel="noopener nofollow">Buka {host(i.url)}</a>
            <a className={i.stale ? 'kr-cek kr-basi' : 'kr-cek'} href={utm(i.source)} target="_blank" rel="noopener nofollow">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              {i.stale ? 'Perlu dicek ulang, terakhir' : 'Dicek'} {tgl(i.checked)} di {host(i.source)}
            </a>
          </p>
        </div>
      </details>
    </li>
  );
}

/** Daftar padat per kategori + pencarian + filter jenis. Data dari build (catalog/), tanpa panggilan API. */
export default function Katalog({ items, types, kategori }) {
  const [q, setQ] = useState('');
  const [jenis, setJenis] = useState('');
  const tampil = useMemo(() => {
    const k = q.trim().toLowerCase();
    return items.filter((i) => (!jenis || i.type === jenis) && (!k || [i.name, i.summary, i.highlight || '', ...i.tags, ...i.limits].join(' ').toLowerCase().includes(k)));
  }, [items, q, jenis]);
  const ada = Object.keys(types).filter((t) => items.some((i) => i.type === t));
  const grup = kategori
    ? kategori.map((c) => ({ ...c, isi: tampil.filter((i) => i.category === c.slug) })).filter((g) => g.isi.length)
    : [{ slug: '', label: '', isi: tampil }];

  return (
    <>
      <div className="kat-alat">
        <input className="input kat-cari" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari, misalnya postgres" aria-label="Cari layanan" />
        <div className="kat-jenis" role="group" aria-label="Jenis">
          <button type="button" aria-pressed={!jenis} onClick={() => setJenis('')}>Semua</button>
          {ada.map((t) => <button key={t} type="button" aria-pressed={jenis === t} onClick={() => setJenis(jenis === t ? '' : t)}>{types[t]}</button>)}
        </div>
      </div>
      {grup.length ? grup.map((g) => (
        <div key={g.slug || 'semua'} className="kat-grup">
          {g.label && <h2><a href={`/free/${g.slug}/`}>{g.label}</a></h2>}
          <ul className="kat-daftar">{g.isi.map((i) => <Baris key={`${i.category}/${i.id}`} i={i} types={types} />)}</ul>
        </div>
      )) : (
        <div className="kosong">Tidak ada yang cocok. Coba kata lain atau hapus filter.</div>
      )}
    </>
  );
}
