'use client';
import { useEffect, useState } from 'react';

const tgl = (ms) => new Date(ms).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });

// Perk Starter Pack yang sudah diklaim pemilik kode ajakan. Data langsung dari API, jadi tidak perlu build ulang.
export default function KlaimProfil({ kode, nama }) {
  const [st, setSt] = useState(kode ? { muat: true } : { klaim: [] });
  useEffect(() => {
    if (!kode) return;
    fetch(`/api/pack/vol-1/profile/${encodeURIComponent(kode)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => setSt({ klaim: d.klaim || [], ada: d.ada, google: d.google }))
      .catch(() => setSt({ gagal: true }));
  }, [kode]);
  return (
    <section className="pf-klaim" aria-label="Klaim di OpenIndo">
      <h2>Klaim di OpenIndo</h2>
      {st.muat && <ul aria-busy="true">{[0, 1].map((i) => <li key={i} className="pf-klaim-muat" />)}</ul>}
      {st.gagal && <p className="pf-kosong">Daftar klaim belum bisa dimuat. Coba muat ulang halaman</p>}
      {!kode && <p className="pf-kosong">{nama} belum menyambungkan akun OpenIndo ke Dinding</p>}
      {kode && st.klaim && (st.klaim.length ? (
        <ul>
          {st.klaim.map((k) => (
            <li key={k.slug}>
              <span className="pf-logo">{k.logo ? <img src={k.logo} alt="" /> : null}</span>
              <span className="pf-perk">{k.nama}</span>
              <span className="pf-tgl mono">{tgl(k.at)}</span>
            </li>
          ))}
        </ul>
      ) : <p className="pf-kosong">Belum ada perk yang diklaim. <a href="/">Lihat Starter Pack</a></p>)}
    </section>
  );
}
