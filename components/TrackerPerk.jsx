'use client';
import { useEffect, useState } from 'react';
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

export default function TrackerPerk() {
  const [d, setD] = useState(null);
  const [gagal, setGagal] = useState(false);
  useEffect(() => {
    api('/api/openindo/social/tracker').then((r) => (r.ok ? setD(r) : setGagal(true)));
  }, []);

  if (gagal) return <section className="tracker"><p className="tracker-kosong">Rincian jatah belum bisa dimuat. Muat ulang halaman sebentar lagi.</p></section>;
  if (!d) return <section className="tracker" aria-busy="true"><div className="tracker-muat" /></section>;

  return (
    <section className="tracker" aria-label="Rincian jatah domain">
      <header className="tracker-kepala">
        <div>
          <p className="label">Jatah domain kamu</p>
          <p className="sub">Berlaku sampai {jam(d.sampai)} WIB hari ini. Yang belum dipakai hangus.</p>
        </div>
        <dl className="tracker-angka mono">
          <div><dt>Diperoleh</dt><dd>{d.diperoleh}</dd></div>
          <div><dt>Terpakai</dt><dd>{d.terpakai}</dd></div>
          <div className="utama"><dt>Sisa</dt><dd>{d.sisa}</dd></div>
        </dl>
      </header>
      <table className="tracker-tabel">
        <thead><tr><th>Cara</th><th>Status</th><th className="kanan">Jatah</th><th aria-label="Aksi" /></tr></thead>
        <tbody>
          {d.item.map((i) => {
            const st = status(i); const ok = i.dapat > 0; const penuh = i.maks != null && i.dapat >= i.maks;
            const angka = ok ? `+${i.dapat}` : `+${i.per || i.maks}`;
            const ket = i.kunci === 'kontrib:os' ? 'tiap repo' : i.per && i.maks && i.maks > i.per ? `maks ${i.maks}` : null;
            return (
              <tr key={i.kunci} className={ok ? 'ok' : ''}>
                <td>{i.judul}</td>
                <td className={ok ? 'st-ok' : st === 'Ditolak' ? 'st-tolak' : 'st-belum'}>{st}</td>
                <td className="kanan mono">{angka}{ket && <span className="potensi">{ket}</span>}</td>
                <td className="kanan">{!penuh && (i.kunci === 'pack' ? <a href="#">Klaim</a> : <a href={i.url}>{i.github ? 'Kontribusi' : 'Kerjakan'}</a>)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="tracker-catatan">Bonus kontribusi GitHub masuk setelah pull request diterima, biasanya dalam beberapa jam. Tulis kode ajakanmu di berkas atau deskripsi PR.</p>
    </section>
  );
}
