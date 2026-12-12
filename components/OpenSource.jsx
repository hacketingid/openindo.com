'use client';
import { useMemo, useState } from 'react';
import { REPO } from '@/lib/site';
import Overlay from './Overlay';

const angka = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.', ',')}k` : String(n));

function Form({ buka, onTutup, topik }) {
  const [f, setF] = useState({ repo: '', summary: '', topic: 'backend', kode: '' });
  const ubah = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const repo = f.repo.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/$/, '');
  const [owner, nama] = repo.split('/');
  const siap = owner && nama && !repo.split('/')[2] && f.summary.trim().length >= 10;
  const isi = `repo: ${repo}\nsummary: ${JSON.stringify(f.summary.trim())}\ntopic: ${f.topic}\n${f.kode.trim() ? `code: ${f.kode.trim().toUpperCase()}\n` : ''}`;
  const berkas = `${(owner || '').toLowerCase()}--${(nama || '').toLowerCase()}.yml`;
  const url = `${REPO}/new/main/open-source?filename=${encodeURIComponent(berkas)}&value=${encodeURIComponent(isi)}`;
  return (
    <Overlay buka={buka} onTutup={onTutup} labelId="osJudul">
      <form className="dw-form" onSubmit={(e) => { e.preventDefault(); if (siap) window.open(url, '_blank', 'noopener'); }}>
        <h2 id="osJudul">Tambah repo</h2>
        <p className="sub">GitHub membuka berkas yang sudah terisi. Klik Commit changes, lalu Create pull request</p>
        <label>Repo GitHub<input value={f.repo} onChange={ubah('repo')} placeholder="owner/nama-repo" autoComplete="off" spellCheck="false" /></label>
        <label>Ringkasan<input value={f.summary} onChange={ubah('summary')} placeholder="Apa gunanya, satu kalimat" maxLength={140} /></label>
        <div className="dw-baris">
          <label>Topik<select value={f.topic} onChange={ubah('topic')}>{Object.entries(topik).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label>Kode ajakan<input value={f.kode} onChange={ubah('kode')} placeholder="Opsional" maxLength={20} autoComplete="off" /></label>
        </div>
        <span className="dw-ket">Kode ajakan ada di <a href="/">Starter Pack</a>. Isi supaya dapat bonus satu domain</span>
        <button className="btn btn-primary" type="submit" disabled={!siap}>Lanjut ke GitHub</button>
      </form>
    </Overlay>
  );
}

export default function OpenSource({ proyek, topik }) {
  const [pilih, setPilih] = useState('');
  const [cari, setCari] = useState('');
  const [buka, setBuka] = useState(false);
  const ada = Object.keys(topik).filter((k) => proyek.some((p) => p.topic === k));
  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return proyek.filter((p) => (!pilih || p.topic === pilih) && (!q || `${p.repo} ${p.summary} ${p.bahasa || ''}`.toLowerCase().includes(q)));
  }, [proyek, pilih, cari]);
  return (
    <>
      <div className="dw-aksi">
        <button className="btn btn-primary" type="button" onClick={() => setBuka(true)}>Tambah repo</button>
        <p className="dw-meta mono">{proyek.length} repo · +1 domain untuk repo yang diterima</p>
      </div>
      <div className="os-saring">
        <input className="input" value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari, misalnya wilayah" aria-label="Cari repo" />
        <div className="os-topik" role="tablist">
          <button type="button" role="tab" aria-selected={!pilih} onClick={() => setPilih('')}>Semua</button>
          {ada.map((k) => <button key={k} type="button" role="tab" aria-selected={pilih === k} onClick={() => setPilih(k)}>{topik[k]}</button>)}
        </div>
      </div>
      <ul className="os-daftar">
        {tampil.map((p) => (
          <li key={p.repo}>
            <a href={`https://github.com/${p.repo}`} target="_blank" rel="noopener">
              {p.foto ? <img src={`/avatars/${p.owner.toLowerCase()}.png`} alt="" loading="lazy" /> : <span className="os-inisial">{p.owner[0].toUpperCase()}</span>}
              <span className="os-isi">
                <span className="os-nama"><span className="os-owner">{p.owner}/</span>{p.nama}</span>
                <span className="os-ringkas">{p.summary}</span>
              </span>
              <span className="os-meta mono">
                {p.stars != null && <span>★ {angka(p.stars)}</span>}
                <span>{p.bahasa || topik[p.topic]}</span>
              </span>
            </a>
          </li>
        ))}
        {!tampil.length && <li className="os-kosong">Belum ada repo yang cocok. <button type="button" onClick={() => setBuka(true)}>Tambahkan</button></li>}
      </ul>
      <Form buka={buka} onTutup={() => setBuka(false)} topik={topik} />
    </>
  );
}
