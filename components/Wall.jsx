'use client';
import { useEffect, useMemo, useState } from 'react';
import { REPO } from '@/lib/site';
import { api, urlMasukGoogle } from '@/lib/api';
import Overlay from './Overlay';
import PetaTitik from './PetaTitik';
import { KOTA, rapikanKota } from '@/lib/kota.mjs';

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

// Anggota Starter Pack memilih tampil dengan nama + kota, tanpa pull request.
function FormTampil({ buka, onTutup, onBerubah }) {
  const [st, setSt] = useState({ muat: true });
  const [f, setF] = useState({ nama: '', kota: '' });
  const [pesan, setPesan] = useState('');
  const [kirim, setKirim] = useState(false);
  useEffect(() => {
    if (!buka) return;
    setPesan(''); setSt({ muat: true });
    api('/api/openindo/dinding/saya').then((r) => {
      if (r.status === 401) return setSt({ tamu: true });
      if (!r.ok) return setSt({ galat: true });
      setSt({ anggota: r.anggota, nomor: r.nomor, tampil: r.tampil });
      setF({ nama: r.nama || '', kota: r.kota || '' });
    });
  }, [buka]);
  const simpan = async (e) => {
    e.preventDefault(); setKirim(true); setPesan('');
    const r = await api('/api/openindo/dinding/saya', { method: 'POST', body: JSON.stringify({ nama: f.nama, kota: f.kota }) });
    setKirim(false);
    if (!r.ok) return setPesan(r.message || 'Gagal menyimpan. Coba lagi');
    setSt((x) => ({ ...x, tampil: true })); setPesan('Namamu sudah tampil di Dinding'); onBerubah();
  };
  const sembunyikan = async () => {
    setKirim(true);
    const r = await api('/api/openindo/dinding/saya', { method: 'DELETE' });
    setKirim(false);
    if (r.ok) { setSt((x) => ({ ...x, tampil: false })); setPesan('Namamu disembunyikan, kembali tampil sebagai inisial'); onBerubah(); }
  };
  const siap = f.nama.trim().length >= 2 && f.kota.trim().length >= 2;
  return (
    <Overlay buka={buka} onTutup={onTutup} labelId="dwTampilJudul">
      <form className="dw-form" onSubmit={simpan}>
        <h2 id="dwTampilJudul">Tampilkan namaku</h2>
        {st.muat && <p className="sub">Memeriksa akunmu</p>}
        {st.galat && <p className="sub">Tidak bisa memeriksa akunmu sekarang. Coba lagi sebentar</p>}
        {st.tamu && (<>
          <p className="sub">Masuk dengan akun Google yang kamu pakai untuk Starter Pack</p>
          <a className="btn btn-primary" href={urlMasukGoogle('/wall/?tampil=1')}>Masuk dengan Google</a>
        </>)}
        {st.anggota === false && (<>
          <p className="sub">Dinding ini untuk anggota Starter Pack. Klaim satu perk dulu, lalu kembali ke sini</p>
          <a className="btn btn-primary" href="/">Buka Starter Pack</a>
        </>)}
        {st.anggota && (<>
          <p className="sub">Nama dan kota ini tampil publik di Dinding, bisa disembunyikan kapan saja</p>
          <label>Nama<input value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} maxLength={40} placeholder="Budi Santoso" /></label>
          <label>Kota<input value={f.kota} onChange={(e) => setF({ ...f, kota: e.target.value })} maxLength={40} placeholder="Bandung" /></label>
          {pesan && <p className="dw-ket" role="status">{pesan}</p>}
          <button className="btn btn-primary" type="submit" disabled={!siap || kirim}>{st.tampil ? 'Simpan perubahan' : 'Tampilkan di Dinding'}</button>
          {st.tampil && <button className="dw-reset dw-sembunyi" type="button" onClick={sembunyikan} disabled={kirim}>Sembunyikan namaku</button>}
        </>)}
      </form>
    </Overlay>
  );
}

function Foto({ o, segera }) {
  const [gagal, setGagal] = useState(!o.foto);
  return gagal ? <span className="dw-inisial">{awal(o.nama)}</span>
    : <img src={`/avatars/${o.user}.png`} alt="" loading={segera ? 'eager' : 'lazy'} onError={() => setGagal(true)} />;
}

// Jumlah kolom petak di layar lebar; kotak kosong mengisi baris terakhir sampai penuh.
const KOLOM = 20;

export default function Wall({ orang, kota }) {
  const [pilih, setPilih] = useState(null);
  const [buka, setBuka] = useState(false);
  // Anggota Starter Pack (masuk lewat Google): inisial + nomor anggota saja, tanpa nama lengkap.
  const [anggota, setAnggota] = useState([]);
  const [bukaTampil, setBukaTampil] = useState(false);
  const muatAnggota = () => fetch('/api/openindo/dinding', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (Array.isArray(j?.anggota)) setAnggota(j.anggota); }).catch(() => {});
  useEffect(() => {
    muatAnggota();
    // Balik dari halaman masuk: buka formulir tampil langsung.
    if (new URLSearchParams(location.search).get('tampil') === '1') { setBukaTampil(true); history.replaceState(null, '', '/wall/'); }
    else if (location.hash === '#tambah') { setBuka(true); history.replaceState(null, '', '/wall/'); }
  }, []);
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') { setBuka(false); setBukaTampil(false); } };
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, []);
  const tampil = useMemo(() => (pilih ? orang.filter((o) => o.kota === pilih) : orang), [orang, pilih]);
  // Kota anggota yang memilih tampil ikut peta dan peringkat, dirapikan dengan aturan yang sama dengan Dinding GitHub.
  const anggotaKota = useMemo(() => anggota.map((a) => (a.kota ? { ...a, kotaRapi: rapikanKota(a.kota) } : a)), [anggota]);
  const kotaSemua = useMemo(() => {
    const hit = new Map(kota.map((k) => [k.nama, k.n]));
    for (const a of anggotaKota) if (a.kotaRapi) hit.set(a.kotaRapi, (hit.get(a.kotaRapi) || 0) + 1);
    return [...hit].map(([nama, n]) => ({ nama, n, ll: KOTA[nama] || null })).sort((x, y) => y.n - x.n || x.nama.localeCompare(y.nama, 'id'));
  }, [kota, anggotaKota]);
  // Dinding selalu terasa penuh: sisa petak kosong sampai kelipatan baris, minimal 3 baris.
  // Anggota yang GitHub-nya sudah punya petak dari pull request Dinding tidak dibuat petak kedua.
  const userPR = new Set(orang.map((o) => String(o.user).toLowerCase()));
  const anggotaUnik = anggotaKota.filter((a) => !(a.gh && userPR.has(a.gh)));
  const petakAnggota = pilih ? anggotaUnik.filter((a) => a.kotaRapi === pilih) : anggotaUnik;
  const terisi = tampil.length + petakAnggota.length;
  const kosong = Math.max(36 - terisi, (KOLOM - (terisi % KOLOM)) % KOLOM);
  return (
    <>
      <div className="dw-aksi">
        <button className="btn btn-primary" type="button" onClick={() => setBukaTampil(true)}>Tampilkan namaku</button>
        <a className="btn btn-outline" href="/api/openindo/github/start">Sambungkan GitHub</a>
        <p className="dw-meta mono">{orang.length} developer · {anggotaUnik.length} anggota Starter Pack · {kotaSemua.length} kota · bonus domain sampai 13 Des 22.45 WIB</p>
      </div>

      <section className="dw-sebaran" aria-label="Sebaran developer">
        <PetaTitik kota={kotaSemua} sorot={pilih} onPilih={(n) => setPilih(pilih === n ? null : n)} />
        <div className="dw-peringkat">
          <h2>Kota teratas</h2>
          <ol>
            {kotaSemua.slice(0, 10).map((k) => (
              <li key={k.nama}>
                <button type="button" onClick={() => setPilih(pilih === k.nama ? null : k.nama)} aria-pressed={pilih === k.nama}>
                  <span className={k.ll ? 'dw-tanda' : 'dw-tanda luar'} />
                  <span className="dw-nm">{k.nama}</span>
                  <span className="dw-n">{k.n}</span>
                </button>
              </li>
            ))}
          </ol>
          {kotaSemua.length < 10 && <p className="dw-ajak">Kotamu belum ada? Tambah namamu, titiknya langsung menyala</p>}
        </div>
      </section>

      <section className="dw-dinding" aria-label="Developer di dinding">
        <div className="dw-judul">
          <h2>{pilih ? `Developer dari ${pilih}` : <><span className="dw-jumlah">{orang.length + anggotaUnik.length}</span> developer sudah gabung</>}</h2>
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
            <li key={`a${a.nomor}`} className={a.gh ? 'dw-anggota dw-gh' : `dw-anggota dw-w${a.nomor % 8}`}>
              <a href={a.gh ? `/@${a.gh}/` : a.pid ? `/m/${a.pid}/` : undefined} aria-label={a.nama ? `${a.nama}, ${a.kota}` : (a.panggilan || a.gh || 'Anggota Starter Pack')}>
                {a.gh && a.gh_foto ? <img src={`${a.gh_foto}${a.gh_foto.includes('?') ? '&' : '?'}s=96`} alt="" loading="lazy" /> : <span className="dw-inisial">{a.inisial}</span>}
                <span className="dw-cap"><b>{a.nama || a.panggilan || 'Anggota'}</b>{a.kotaRapi || 'Starter Pack'}</span>
              </a>
            </li>
          ))}
          <li><button type="button" className="dw-tempat" onClick={() => setBuka(true)} aria-label="Tambah namamu">+</button></li>
          {Array.from({ length: Math.max(0, kosong - 1) }, (_, i) => <li key={`k${i}`} className="dw-kosong" aria-hidden="true" />)}
        </ul>
      </section>

      <Form buka={buka} onTutup={() => setBuka(false)} />
      <FormTampil buka={bukaTampil} onTutup={() => setBukaTampil(false)} onBerubah={muatAnggota} />
    </>
  );
}
