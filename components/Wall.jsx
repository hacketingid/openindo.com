'use client';
import { useEffect, useMemo, useState } from 'react';
import { REPO } from '@/lib/site';
import Overlay from './Overlay';
import PetaTitik from './PetaTitik';

const USER = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/;
const awal = (s) => s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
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
  // Anggota Starter Pack (masuk lewat Google): inisial + nomor anggota saja, tanpa nama lengkap.
  const [anggota, setAnggota] = useState([]);
  useEffect(() => {
    let hidup = true;
    fetch('/api/openindo/dinding').then((r) => (r.ok ? r.json() : null)).then((j) => { if (hidup && Array.isArray(j?.anggota)) setAnggota(j.anggota); }).catch(() => {});
    return () => { hidup = false; };
  }, []);
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') setBuka(false); };
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, []);
  const tampil = useMemo(() => (pilih ? orang.filter((o) => o.kota === pilih) : orang), [orang, pilih]);
  // Dinding selalu terasa penuh: sisa petak kosong sampai kelipatan baris, minimal 3 baris.
  const petakAnggota = pilih ? [] : anggota;
  const terisi = tampil.length + petakAnggota.length;
  const kosong = Math.max(36 - terisi, (12 - (terisi % 12)) % 12);
  return (
    <>
      <div className="dw-aksi">
        <button className="btn btn-primary" type="button" onClick={() => setBuka(true)}>Tambah namamu</button>
        <p className="dw-meta mono">{orang.length} developer · {anggota.length} anggota Starter Pack · {kota.length} kota · bonus domain sampai 13 Des 22.45 WIB</p>
      </div>

      <section className="dw-sebaran" aria-label="Sebaran developer">
        <PetaTitik kota={kota} sorot={pilih} onPilih={(n) => setPilih(pilih === n ? null : n)} />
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
              <a href={`/@${o.user}`} aria-label={`${o.nama}, ${o.kota}`}>
                <Foto o={o} segera={i < 48} />
                <span className="dw-cap"><b>{o.nama}</b>{o.kota}</span>
              </a>
            </li>
          ))}
          {petakAnggota.map((a) => (
            <li key={`a${a.nomor}`} className="dw-anggota">
              <span className="dw-petak" tabIndex={0} aria-label={`Anggota nomor ${a.nomor}`}>
                <span className="dw-inisial">{a.inisial}</span>
                <span className="dw-cap"><b>Anggota #{a.nomor}</b>Starter Pack</span>
              </span>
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
