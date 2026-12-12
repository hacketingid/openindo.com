'use client';
import { useMemo, useState } from 'react';
import { REPO } from '@/lib/site';

const USER = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/;
const awal = (s) => s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

function Foto({ user, nama, foto, segera }) {
  const [gagal, setGagal] = useState(!foto);
  return (
    <span className="dd-foto">
      {!gagal && <img src={`/avatars/${user}.png`} alt="" loading={segera ? 'eager' : 'lazy'} onError={() => setGagal(true)} />}
      {gagal && <span>{awal(nama)}</span>}
    </span>
  );
}

function Form() {
  const [f, setF] = useState({ user: '', nama: '', kota: '', kode: '' });
  const ubah = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const user = f.user.trim().replace(/^@/, '').toLowerCase();
  const siap = USER.test(user) && f.nama.trim() && f.kota.trim();
  const isi = `name: ${JSON.stringify(f.nama.trim())}\ncity: ${JSON.stringify(f.kota.trim())}\n${f.kode.trim() ? `code: ${f.kode.trim().toUpperCase()}\n` : ''}`;
  const url = `${REPO}/new/main/wall?filename=${encodeURIComponent(user)}.yml&value=${encodeURIComponent(isi)}`;
  return (
    <form className="dd-form" onSubmit={(e) => { e.preventDefault(); if (siap) window.open(url, '_blank', 'noopener'); }}>
      <h2>Tambah namamu</h2>
      <label>Username GitHub<input value={f.user} onChange={ubah('user')} placeholder="budi-santoso" autoComplete="off" spellCheck="false" /></label>
      <label>Nama<input value={f.nama} onChange={ubah('nama')} placeholder="Budi Santoso" maxLength={40} /></label>
      <label>Kota<input value={f.kota} onChange={ubah('kota')} placeholder="Bandung" maxLength={40} /></label>
      <label>Kode ajakan <span className="opsi">opsional, untuk bonus domain</span><input value={f.kode} onChange={ubah('kode')} placeholder="ABC123" maxLength={20} autoComplete="off" /></label>
      <button className="btn btn-primary" type="submit" disabled={!siap}>Lanjut ke GitHub</button>
      <ol className="dd-langkah">
        <li>GitHub membuka berkas yang sudah terisi. Klik <b>Commit changes</b>, lalu <b>Create pull request</b>.</li>
        <li>Setelah digabung, foto dan kotamu muncul di sini.</li>
        <li>Kode ajakan ada di <a href="/">Starter Pack</a> sesudah masuk dengan Google dan klaim domain.</li>
      </ol>
    </form>
  );
}

export default function Wall({ orang, kota }) {
  const [pilih, setPilih] = useState(null);
  const maks = kota[0]?.n || 1;
  const tampil = useMemo(() => (pilih ? orang.filter((o) => o.kota === pilih) : orang), [orang, pilih]);
  return (
    <>
      <div className="dd-atas">
        <Form />
        <section className="dd-kota" aria-label="Peringkat kota">
          <h2>Peringkat kota</h2>
          {kota.length ? (
            <ol>
              {kota.slice(0, 10).map((k, i) => (
                <li key={k.nama} className={i === 0 ? 'satu' : undefined}>
                  <button type="button" onClick={() => setPilih(pilih === k.nama ? null : k.nama)} aria-pressed={pilih === k.nama}>
                    <span className="dd-no mono">{i + 1}</span>
                    <span className="dd-nm">{k.nama}</span>
                    <span className="dd-n mono">{k.n}</span>
                    <span className="dd-bar"><span style={{ width: `${(k.n / maks) * 100}%` }} /></span>
                  </button>
                </li>
              ))}
            </ol>
          ) : <p className="dd-kosong">Belum ada kota. Jadi yang pertama, kotamu langsung di puncak.</p>}
        </section>
      </div>
      <section className="dd-dinding" aria-label="Developer di dinding">
        <div className="dd-judul">
          <h2>{pilih ? `Developer dari ${pilih}` : 'Semua developer'}</h2>
          {pilih && <button type="button" className="dd-reset" onClick={() => setPilih(null)}>Tampilkan semua</button>}
        </div>
        {tampil.length ? (
          <ul>
            {tampil.map((o, i) => (
              <li key={o.user}>
                <a href={`https://github.com/${o.user}`} target="_blank" rel="noopener nofollow" title={`${o.nama}, ${o.kota}`}>
                  <Foto user={o.user} nama={o.nama} foto={o.foto} segera={i < 48} />
                  <span className="dd-org">{o.nama}</span>
                  <span className="dd-kt">{o.kota}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : <p className="dd-kosong">Dinding masih kosong. Namamu bisa jadi yang pertama.</p>}
      </section>
    </>
  );
}
