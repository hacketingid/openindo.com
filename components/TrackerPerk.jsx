'use client';
import { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';

// Rincian jatah domain: dari mana saja datangnya, apa yang belum diambil. Data dari /api/openindo/social/tracker.
const jam = (t) => new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).replace(':', '.');

function status(i) {
  if (i.kunci === 'ajak') return i.teman ? `${i.teman} teman` : 'Belum ada';
  if (i.kunci === 'kontrib:os') return i.dapat ? `${i.dapat} repo diterima` : 'Belum';
  if (i.kunci === 'kontrib:katalog') return i.dapat ? `${i.dapat / (i.per || 1)} layanan diterima` : 'Belum';
  if (i.status === 'rejected') return 'Ditolak';
  return i.dapat ? 'Selesai' : 'Belum';
}

// Angka yang berubah dihitung naik pelan, tanpa loncat. Kalau pengguna minta gerak dikurangi, langsung ganti.
function useHitung(nilai) {
  const [tampil, setTampil] = useState(nilai);
  const dari = useRef(nilai);
  useEffect(() => {
    if (nilai == null) return;
    const awal = dari.current ?? nilai; dari.current = nilai;
    if (awal === nilai || matchMedia('(prefers-reduced-motion: reduce)').matches) { setTampil(nilai); return; }
    let f; const t0 = performance.now();
    const jalan = (t) => { const k = Math.min(1, (t - t0) / 700); const e = 1 - Math.pow(1 - k, 3); setTampil(Math.round(awal + (nilai - awal) * e)); if (k < 1) f = requestAnimationFrame(jalan); };
    f = requestAnimationFrame(jalan);
    return () => cancelAnimationFrame(f);
  }, [nilai]);
  return tampil;
}

export default function TrackerPerk({ versi }) {
  const [d, setD] = useState(null);
  const [gagal, setGagal] = useState(false);
  const [naik, setNaik] = useState({});
  const lama = useRef(null);
  useEffect(() => {
    api('/api/openindo/social/tracker').then((r) => {
      if (!r.ok) { if (!lama.current) setGagal(true); return; }
      if (lama.current) {
        const beda = {};
        for (const i of r.item) { const s = lama.current.item.find((x) => x.kunci === i.kunci); if (s && i.dapat > s.dapat) beda[i.kunci] = true; }
        if (Object.keys(beda).length) { setNaik(beda); setTimeout(() => setNaik({}), 1800); }
      }
      lama.current = r; setD(r);
    });
  }, [versi]);
  const sisa = useHitung(d?.sisa); const diperoleh = useHitung(d?.diperoleh);

  if (gagal) return <section className="tracker"><p className="tracker-kosong">Rincian jatah belum bisa dimuat. Muat ulang halaman sebentar lagi.</p></section>;
  if (!d) return <section className="tracker" aria-busy="true"><div className="tracker-muat" /></section>;

  const tersisa = d.item.filter((i) => i.maks == null || i.dapat < i.maks).length;
  return (
    <section className="tracker" aria-label="Rincian jatah domain">
      <header className="tracker-kepala">
        <div className="tracker-sisa">
          <p className="tracker-eyebrow">Jatah domain kamu</p>
          <p className={`tracker-besar mono${Object.keys(naik).length ? ' naik' : ''}`}>{sisa}<span>sisa</span></p>
          <p className="tracker-sub">Berlaku sampai {jam(d.sampai)} WIB hari ini. Yang belum dipakai hangus.</p>
        </div>
        <dl className="tracker-angka">
          <div><dt>Diperoleh</dt><dd className="mono">{diperoleh}</dd></div>
          <div><dt>Terpakai</dt><dd className="mono">{d.terpakai}</dd></div>
          <div><dt title="Cara yang belum diambil">Belum diambil</dt><dd className="mono">{tersisa}</dd></div>
        </dl>
      </header>
      <ul className="tracker-daftar">
        {d.item.map((i) => {
          const st = status(i); const ok = i.dapat > 0; const penuh = i.maks != null && i.dapat >= i.maks;
          const angka = ok ? `+${i.dapat}` : `+${i.per || i.maks}`;
          const ket = i.kunci === 'kontrib:os' ? 'tiap repo' : i.per && i.maks && i.maks > i.per ? `maks ${i.maks}` : null;
          return (
            <li key={i.kunci} className={`${ok ? 'ok' : ''}${naik[i.kunci] ? ' naik' : ''}`}>
              <span className="tracker-judul">
                <b>{i.judul}</b>
                <span>{penuh ? (ket ? `Sudah penuh · ${ket}` : 'Jatah sudah masuk') : `${st}${ket ? ` · ${ket}` : ''}`}</span>
              </span>
              <span className="tracker-nilai mono">{angka}</span>
              <span className="tracker-aksi">
                {penuh ? <span className="tracker-chip">Selesai</span>
                  : i.kunci === 'pack' ? <a className="tracker-pil" href="#">Klaim</a>
                  : <a className="tracker-pil" href={i.url}>{i.github ? 'Kontribusi' : 'Kerjakan'}</a>}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="tracker-catatan">Bonus kontribusi GitHub masuk setelah pull request diterima, biasanya dalam beberapa jam. Tulis kode ajakanmu di berkas atau deskripsi PR.</p>
    </section>
  );
}
