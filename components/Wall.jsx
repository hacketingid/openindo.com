'use client';
import { useEffect, useMemo, useState } from 'react';
import { REPO } from '@/lib/site';
import Overlay from './Overlay';
import PETA from '@/lib/peta-titik.json';

const USER = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/;
const awal = (s) => s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
// Posisi lintang/bujur ke koordinat grid peta (satu satuan = satu titik).
const xy = ([lat, lon]) => [(lon - PETA.lon0) / PETA.step, (PETA.lat1 - lat) / PETA.step];
const TITIK = PETA.titik.map(([k, r]) => `M${k} ${r}h0`).join('');

// Label untuk kota terbesar saja, dan dilewati kalau menabrak label yang sudah dipasang.
function label(diPeta) {
  const pasang = [];
  for (const k of diPeta) {
    if (pasang.length === 6) break;
    const [x, y] = xy(k.ll);
    const lebar = 2.2 + k.nama.length * 0.78;
    if (pasang.every((p) => x + lebar < p.x - 1 || x > p.x + p.lebar + 1 || Math.abs(y - p.y) > 2.6)) pasang.push({ k, x, y, lebar });
  }
  return pasang;
}

function Peta({ kota, pilih, setPilih }) {
  const diPeta = kota.filter((k) => k.ll);
  const maks = diPeta[0]?.n || 1;
  return (
    <svg className="dw-peta" viewBox={`-1 -1 ${PETA.cols + 1} ${PETA.rows + 1}`} role="img" aria-label="Peta sebaran developer di Indonesia">
      <path d={TITIK} className="dw-darat" />
      {[...diPeta].reverse().map((k) => {
        const [x, y] = xy(k.ll);
        const r = 0.45 + 1.1 * Math.sqrt(k.n / maks);
        const aktif = pilih === k.nama;
        return (
          <g key={k.nama} className={`dw-kota${aktif ? ' aktif' : ''}`} onClick={() => setPilih(aktif ? null : k.nama)}>
            <title>{`${k.nama}: ${k.n} developer`}</title>
            <circle cx={x} cy={y} r={r + 0.9} className="dw-cincin" />
            <circle cx={x} cy={y} r={r} className="dw-titik" />
          </g>
        );
      })}
      {label(diPeta).map(({ k, x, y }) => <text key={k.nama} x={x + 2.2} y={y + 0.5} className="dw-label">{k.nama}</text>)}
    </svg>
  );
}

function Form({ buka, onTutup }) {
  const [f, setF] = useState({ user: '', nama: '', kota: '', kode: '' });
  const ubah = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const user = f.user.trim().replace(/^@/, '').toLowerCase();
  const siap = USER.test(user) && f.nama.trim() && f.kota.trim();
  const isi = `name: ${JSON.stringify(f.nama.trim())}\ncity: ${JSON.stringify(f.kota.trim())}\n${f.kode.trim() ? `code: ${f.kode.trim().toUpperCase()}\n` : ''}`;
  const url = `${REPO}/new/main/wall?filename=${encodeURIComponent(user)}.yml&value=${encodeURIComponent(isi)}`;
  return (
    <Overlay buka={buka} onTutup={onTutup} labelId="dwJudul">
      <form className="dw-form" onSubmit={(e) => { e.preventDefault(); if (siap) window.open(url, '_blank', 'noopener'); }}>
        <h2 id="dwJudul">Tambah namamu</h2>
        <p className="sub">GitHub membuka berkas yang sudah terisi. Klik Commit changes, lalu Create pull request</p>
        <div className="dw-baris">
          <label>Username GitHub<input value={f.user} onChange={ubah('user')} placeholder="budi-santoso" autoComplete="off" spellCheck="false" /></label>
          <label>Kota<input value={f.kota} onChange={ubah('kota')} placeholder="Bandung" maxLength={40} /></label>
        </div>
        <label>Nama<input value={f.nama} onChange={ubah('nama')} placeholder="Budi Santoso" maxLength={40} /></label>
        <label>Kode ajakan<input value={f.kode} onChange={ubah('kode')} placeholder="Opsional" maxLength={20} autoComplete="off" />
          <span className="dw-ket">Ada di <a href="/">Starter Pack</a>. Isi supaya dapat bonus satu domain</span>
        </label>
        <button className="btn btn-primary" type="submit" disabled={!siap}>Lanjut ke GitHub</button>
      </form>
    </Overlay>
  );
}

function Foto({ o, segera }) {
  const [gagal, setGagal] = useState(!o.foto);
  return gagal ? <span className="dw-inisial">{awal(o.nama)}</span>
    : <img src={`/avatars/${o.user}.png`} alt="" loading={segera ? 'eager' : 'lazy'} onError={() => setGagal(true)} />;
}

export default function Wall({ orang, kota }) {
  const [pilih, setPilih] = useState(null);
  const [buka, setBuka] = useState(false);
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') setBuka(false); };
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, []);
  const tampil = useMemo(() => (pilih ? orang.filter((o) => o.kota === pilih) : orang), [orang, pilih]);
  // Dinding selalu terasa penuh: sisa petak kosong sampai kelipatan baris, minimal 3 baris.
  const kosong = Math.max(36 - tampil.length, (12 - (tampil.length % 12)) % 12);
  return (
    <>
      <div className="dw-aksi">
        <button className="btn btn-primary" type="button" onClick={() => setBuka(true)}>Tambah namamu</button>
        <p className="dw-meta mono">{orang.length} developer · {kota.length} kota · bonus domain sampai 13 Des 23.00 WIB</p>
      </div>

      <section className="dw-sebaran" aria-label="Sebaran developer">
        <Peta kota={kota} pilih={pilih} setPilih={setPilih} />
        <div className="dw-peringkat">
          <h2>Kota teratas</h2>
          <ol>
            {kota.slice(0, 10).map((k) => (
              <li key={k.nama}>
                <button type="button" onClick={() => setPilih(pilih === k.nama ? null : k.nama)} aria-pressed={pilih === k.nama}>
                  <span className={k.ll ? 'dw-tanda' : 'dw-tanda luar'} />
                  <span className="dw-nm">{k.nama}</span>
                  <span className="dw-n">{k.n}</span>
                </button>
              </li>
            ))}
          </ol>
          {kota.length < 10 && <p className="dw-ajak">Kotamu belum ada? Tambah namamu, titiknya langsung menyala</p>}
        </div>
      </section>

      <section className="dw-dinding" aria-label="Developer di dinding">
        <div className="dw-judul">
          <h2>{pilih ? `Developer dari ${pilih}` : 'Dinding'}</h2>
          {pilih && <button type="button" className="dw-reset" onClick={() => setPilih(null)}>Tampilkan semua</button>}
        </div>
        <ul className="dw-mosaik">
          {tampil.map((o, i) => (
            <li key={o.user}>
              <a href={`https://github.com/${o.user}`} target="_blank" rel="noopener nofollow" aria-label={`${o.nama}, ${o.kota}`}>
                <Foto o={o} segera={i < 48} />
                <span className="dw-cap"><b>{o.nama}</b>{o.kota}</span>
              </a>
            </li>
          ))}
          <li><button type="button" className="dw-tempat" onClick={() => setBuka(true)} aria-label="Tambah namamu">+</button></li>
          {Array.from({ length: Math.max(0, kosong - 1) }, (_, i) => <li key={`k${i}`} className="dw-kosong" aria-hidden="true" />)}
        </ul>
      </section>

      <Form buka={buka} onTutup={() => setBuka(false)} />
    </>
  );
}
