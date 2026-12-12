'use client';
import { useEffect, useRef, useState } from 'react';
import Overlay, { NamaDomain } from './Overlay';
import Salin from './Salin';
import { TLD, api, urlMasukGoogle } from '@/lib/api';
import { utm } from '@/lib/site';

const AGEN = {
  'claude-code': ['Claude Code', 'claude mcp add --transport http indo-domains https://mcp.indo.domains/mcp'],
  codex: ['Codex', 'codex mcp add indo-domains --url https://mcp.indo.domains/mcp && codex mcp login indo-domains'],
  cursor: ['Cursor', 'Settings > MCP > Add new server > URL: https://mcp.indo.domains/mcp'],
};

const bisaDiambil = (r) => r.available === true && !r.premium && r.harga_tersedia !== false && !r.minimal_huruf;
function statusBaris(r) {
  if (r.premium) return 'Nama premium';
  if (r.minimal_huruf) return `Minimal ${r.minimal_huruf} huruf`;
  if (r.available === null) return 'Gagal dicek';
  return r.available ? 'Gratis' : 'Sudah diambil';
}
function sisaWaktu(tutupAt) {
  const m = Math.max(0, Math.floor((tutupAt - Date.now()) / 60000));
  return m ? `${Math.floor(m / 60)} jam ${m % 60} menit lagi` : 'sudah tutup';
}

export default function DialogDomain({ buka, onTutup, me, tutupAt, muatUlang }) {
  const [nama, setNama] = useState('');
  const [hasil, setHasil] = useState([]);
  const [info, setInfo] = useState({ jenis: 'saran' });
  const [pilihan, setPilihan] = useState([]);
  const [kontak, setKontak] = useState(false);
  const [simpan, setSimpan] = useState(false);
  const [mendaftar, setMendaftar] = useState(false);
  const [berhasil, setBerhasil] = useState([]);
  const [agen, setAgen] = useState('claude-code');
  const [waktu, setWaktu] = useState('–');
  const tunda = useRef(null);
  const nomor = useRef(0);
  const inputKontak = useRef(null);

  const jatah = me?.domain?.sisa_slot || 0;
  const selesai = berhasil.length > 0;
  const refLink = me?.ref ? `openindo.com/?ref=${me.ref}` : '–';

  useEffect(() => {
    if (!buka) return;
    setNama(''); setHasil([]); setInfo({ jenis: 'saran' }); setPilihan([]); setKontak(false); setBerhasil([]);
  }, [buka]);

  useEffect(() => {
    setWaktu(sisaWaktu(tutupAt));
    const t = setInterval(() => setWaktu(sisaWaktu(tutupAt)), 30000);
    return () => clearInterval(t);
  }, [tutupAt]);

  useEffect(() => { if (kontak) inputKontak.current?.focus(); }, [kontak]);

  async function cek(isi) {
    const v = isi.toLowerCase().trim().replace(/\.(my|web|biz)\.id$/, '');
    if (!v) { setHasil([]); setInfo({ jenis: 'saran' }); return; }
    if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(v)) {
      setHasil([]); setInfo({ jenis: 'galat', teks: 'Pakai huruf, angka, dan tanda minus. Tidak boleh diawali atau diakhiri minus.' }); return;
    }
    const n = ++nomor.current;
    setInfo({ jenis: 'teks', teks: 'Mengecek…' });
    const r = await api(`/api/domains/search?${new URLSearchParams({ q: v, tlds: TLD.join(',') })}`);
    if (n !== nomor.current) return;
    if (!r.ok) { setHasil([]); setInfo({ jenis: 'galat', teks: r.message || 'Gagal mengecek nama. Coba lagi.' }); return; }
    setHasil((r.results || []).filter((x) => TLD.includes(x.tld)));
    setInfo({ jenis: 'teks', teks: '' });
  }
  function ketik(v) {
    setNama(v);
    clearTimeout(tunda.current);
    tunda.current = setTimeout(() => cek(v), 400);
  }
  function pilih(d) {
    setPilihan((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d]));
  }

  async function daftarkan(daftar = pilihan) {
    setMendaftar(true);
    const ok = [];
    let sisa = [...daftar];
    for (const d of daftar) {
      const r = await api('/api/domains/register', { method: 'POST', body: JSON.stringify({ domain_name: d }) });
      if (r.ok) { ok.push(d); sisa = sisa.filter((x) => x !== d); continue; }
      setMendaftar(false); setPilihan(sisa);
      if (r.status === 401) { location.href = urlMasukGoogle(); return; }
      if (r.error === 'missing_contact') { setKontak(true); setInfo({ jenis: 'teks', teks: '' }); return; }
      setInfo({ jenis: 'galat', teks: `${d}: ${r.message || 'gagal didaftarkan.'}` });
      await muatUlang();
      if (ok.length) setBerhasil(ok);
      return;
    }
    setMendaftar(false); setPilihan([]);
    await muatUlang();
    setBerhasil(ok);
  }

  async function kirimKontak(e) {
    e.preventDefault();
    const contact = Object.fromEntries(new FormData(e.currentTarget).entries());
    contact.email = me?.email; contact.country = 'ID';
    setSimpan(true);
    const r = await api('/api/contacts', { method: 'POST', body: JSON.stringify({ contact, is_default: true }) });
    setSimpan(false);
    if (!r.ok) { setInfo({ jenis: 'galat', teks: r.message || 'Data belum lengkap.' }); return; }
    setKontak(false);
    daftarkan();
  }

  const teksBagi = encodeURIComponent(`Aku baru ambil ${berhasil[0] || ''} gratis dari OpenIndo Starter Pack. Kamu juga bisa: https://${refLink}`);

  return (
    <Overlay buka={buka} onTutup={onTutup} labelId="domJudul" dialogClass={selesai ? 'selesai' : ''}>
      <div className="alur">
        <h2 id="domJudul">Klaim domain gratis</h2>
        <p className="sub">
          Sisa jatah kamu <b style={{ color: 'var(--fg)', fontWeight: 500 }}>{jatah}</b> domain. Tiap teman yang ikut lewat link kamu menambah 3, sampai 12. Tutup <span className="mono">{waktu}</span>.
        </p>
        <div className="isi">
          <form className="input-baris" autoComplete="off" onSubmit={(e) => { e.preventDefault(); clearTimeout(tunda.current); cek(nama); }}>
            <input className="input" value={nama} onChange={(e) => ketik(e.target.value)} placeholder="namakamu" spellCheck={false} maxLength={63} aria-label="Nama yang mau dicek" />
            <button className="btn btn-outline" style={{ height: 36, padding: '0 16px', fontSize: 14, fontWeight: 500 }} type="submit">Cek</button>
          </form>
          <div className="hasil" aria-live="polite">
            {hasil.map((r) => {
              const ok = bisaDiambil(r); const on = pilihan.includes(r.domain); const penuh = !on && pilihan.length >= jatah;
              return (
                <div className="baris" key={r.domain}>
                  <NamaDomain d={r.domain} />
                  <span className={`st${ok ? ' ok' : ''}`}>{statusBaris(r)}</span>
                  {ok && (
                    <button className="btn btn-outline btn-sm" style={{ margin: 0, minWidth: 64 }} type="button" aria-pressed={on}
                      disabled={penuh} title={penuh ? 'Jatah sudah penuh' : undefined} onClick={() => pilih(r.domain)}>
                      {on ? 'Dipilih' : 'Pilih'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <div className={`info${info.jenis === 'galat' ? ' galat' : ''}`}>
            {info.jenis === 'saran'
              ? <>Belum ada ide? Coba<button type="button" onClick={() => { setNama('warungkamu'); cek('warungkamu'); }}>warungkamu</button></>
              : info.teks}
          </div>
          <form className={`kontak${kontak ? ' buka' : ''}`} autoComplete="on" onSubmit={kirimKontak}>
            <p>Satu kali saja: data pemilik domain (WHOIS) wajib diisi sebelum domain pertama didaftarkan.</p>
            <input ref={inputKontak} className="input" name="first_name" placeholder="Nama depan" autoComplete="given-name" required />
            <input className="input" name="last_name" placeholder="Nama belakang" autoComplete="family-name" required />
            <input className="input penuh" name="phone" placeholder="Nomor HP, contoh 0812xxxx" autoComplete="tel" inputMode="tel" required />
            <input className="input penuh" name="address1" placeholder="Alamat (jalan dan nomor)" autoComplete="address-line1" maxLength={100} required />
            <input className="input" name="city" placeholder="Kota" autoComplete="address-level2" required />
            <input className="input" name="state" placeholder="Provinsi" autoComplete="address-level1" required />
            <input className="input" name="postal_code" placeholder="Kode pos" autoComplete="postal-code" inputMode="numeric" required />
            <button className="btn btn-primary" style={{ height: 36, fontSize: 14, fontWeight: 500 }} type="submit" disabled={simpan}>
              {simpan ? 'Menyimpan…' : 'Simpan dan lanjut'}
            </button>
          </form>
          <div className="kaki">
            <p><b>{pilihan.length}</b> dari <span>{jatah}</span> dipilih</p>
            <button className="btn btn-primary" style={{ height: 36, padding: '0 16px', fontSize: 14, fontWeight: 500 }} type="button"
              disabled={!pilihan.length || mendaftar} onClick={() => daftarkan()}>
              {mendaftar ? 'Mendaftarkan…' : 'Klaim gratis'}
            </button>
          </div>
          <div className="sep" />
          <p className="label">Atau daftarkan lewat AI agent (pakai jatah yang sama)</p>
          <div className="tabs" role="tablist">
            {Object.entries(AGEN).map(([k, [label]]) => (
              <button key={k} role="tab" aria-selected={agen === k} type="button" onClick={() => setAgen(k)}>{label}</button>
            ))}
          </div>
          <div className="kode"><code>{AGEN[agen][1]}</code><Salin teks={AGEN[agen][1]} /></div>
        </div>
      </div>
      <div className="sukses" aria-live="polite">
        <h2>Domain kamu sudah diklaim</h2>
        <p className="sub">
          Domainnya sudah ada di <a href={utm('https://app.indo.domains/domains/')} target="_blank" rel="noopener" style={{ color: 'var(--fg)' }}>dashboard indo.domains</a>. DNS aktif dalam beberapa menit.
        </p>
        <ul>{berhasil.map((d) => <li key={d}><NamaDomain d={d} /><span>Terdaftar</span></li>)}</ul>
        <p className="label">Ajak teman, jatah kamu nambah 3</p>
        <div className="kode"><code>{refLink}</code><Salin teks={refLink} /></div>
        <div className="bagi">
          <a className="btn btn-outline" href={`https://wa.me/?text=${teksBagi}`} target="_blank" rel="noopener">WhatsApp</a>
          <a className="btn btn-outline" href={`https://x.com/intent/post?text=${teksBagi}`} target="_blank" rel="noopener">X</a>
        </div>
      </div>
    </Overlay>
  );
}
