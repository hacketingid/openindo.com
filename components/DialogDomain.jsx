'use client';
import { useEffect, useRef, useState } from 'react';
import Overlay, { NamaDomain } from './Overlay';
import Salin from './Salin';
import { notif } from '@/lib/notif';
import KartuBagikan from './KartuBagikan';
import { TLD, api, urlMasukGoogle } from '@/lib/api';
import { utm } from '@/lib/site';

const AGEN = {
  'claude-code': ['Claude Code', 'claude mcp add --transport http indo-domains https://mcp.indo.domains/mcp'],
  codex: ['Codex', 'codex mcp add indo-domains --url https://mcp.indo.domains/mcp && codex mcp login indo-domains'],
  cursor: ['Cursor', 'Settings > MCP > Add new server > URL: https://mcp.indo.domains/mcp'],
};

const MAKS_CEK = 10;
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

export default function DialogDomain({ buka, onTutup, me, tutupAt, muatUlang, aturan }) {
  const [nama, setNama] = useState('');
  const [hasil, setHasil] = useState([]);
  const [info, setInfo] = useState({ jenis: 'saran' });
  const [pilihan, setPilihan] = useState([]);
  const [kontak, setKontak] = useState(false);
  const [simpan, setSimpan] = useState(false);
  const [mendaftar, setMendaftar] = useState(false);
  // Progres pendaftaran: tiap domain didaftarkan satu per satu (antrean per akun di server), ±3 detik per domain.
  const [proses, setProses] = useState(null); // { total, ke, selesai: [] }
  const [berhasil, setBerhasil] = useState([]);
  const [agen, setAgen] = useState('claude-code');
  const [waktu, setWaktu] = useState('–');
  const tunda = useRef(null);
  const nomor = useRef(0);
  const inputKontak = useRef(null);

  const jatah = me?.domain?.sisa_slot || 0;
  const selesai = berhasil.length > 0;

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

  // Cek banyak nama sekaligus (13 Des 2026): pisahkan dengan spasi, koma, atau baris baru. Maks 10 nama,
  // dicek paralel 4 sekaligus (batas burst nginx 25).
  async function cek(isi) {
    const semua = [...new Set(String(isi).toLowerCase().split(/[\s,;]+/).map((x) => x.trim().replace(/\.(my|web|biz)\.id$/, '')).filter(Boolean))];
    if (!semua.length) { setHasil([]); setInfo({ jenis: 'saran' }); return; }
    const salah = semua.filter((v) => !/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(v) || v.length > 63);
    const sah = semua.filter((v) => !salah.includes(v)).slice(0, MAKS_CEK);
    if (!sah.length) {
      setHasil([]); setInfo({ jenis: 'galat', teks: 'Pakai huruf, angka, dan tanda minus. Tidak boleh diawali atau diakhiri minus.' }); return;
    }
    const n = ++nomor.current;
    setInfo({ jenis: 'teks', teks: sah.length > 1 ? `Mengecek ${sah.length} nama…` : 'Mengecek…' });
    const keluar = new Array(sah.length);
    let gagal = 0, i = 0;
    const kerja = async () => {
      while (i < sah.length) {
        const k = i++;
        const r = await api(`/api/domains/search?${new URLSearchParams({ q: sah[k], tlds: TLD.join(',') })}`);
        if (!r.ok) { gagal++; keluar[k] = []; continue; }
        keluar[k] = (r.results || []).filter((x) => TLD.includes(x.tld));
        if (n === nomor.current) setHasil(keluar.filter(Boolean).flat());
      }
    };
    await Promise.all(Array.from({ length: Math.min(4, sah.length) }, kerja));
    if (n !== nomor.current) return;
    setHasil(keluar.flat());
    const catatan = [];
    if (salah.length) catatan.push(`Dilewati karena format salah: ${salah.slice(0, 3).join(', ')}${salah.length > 3 ? '…' : ''}`);
    if (semua.length - salah.length > MAKS_CEK) catatan.push(`Yang dicek ${MAKS_CEK} nama pertama.`);
    if (gagal) catatan.push(`${gagal} nama gagal dicek, coba lagi.`);
    setInfo(catatan.length ? { jenis: gagal ? 'galat' : 'teks', teks: catatan.join(' ') } : { jenis: 'teks', teks: '' });
  }
  function ketik(v) {
    setNama(v);
    clearTimeout(tunda.current);
    tunda.current = setTimeout(() => cek(v), /[\s,;]/.test(v.trim()) ? 700 : 400);
  }
  function pilih(d) {
    setPilihan((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d]));
  }
  // Pilih semua yang gratis dari hasil cek, sampai sisa jatah.
  const bisaSemua = hasil.filter(bisaDiambil).map((r) => r.domain);
  function pilihSemua() {
    setPilihan((p) => { const out = [...p]; for (const d of bisaSemua) { if (out.length >= jatah) break; if (!out.includes(d)) out.push(d); } return out; });
  }

  async function daftarkan(daftar = pilihan) {
    setMendaftar(true);
    const ok = [];
    let sisa = [...daftar];
    setProses({ total: daftar.length, ke: 1, selesai: [] });
    for (const [i, d] of daftar.entries()) {
      setProses({ total: daftar.length, ke: i + 1, sedang: d, selesai: [...ok] });
      const r = await api('/api/domains/register', { method: 'POST', body: JSON.stringify({ domain_name: d }) });
      if (r.ok) { ok.push(d); sisa = sisa.filter((x) => x !== d); setProses({ total: daftar.length, ke: i + 1, sedang: d, selesai: [...ok] }); continue; }
      setMendaftar(false); setProses(null); setPilihan(sisa);
      if (r.status === 401) { location.href = urlMasukGoogle(); return; }
      if (r.error === 'missing_contact') { setKontak(true); setInfo({ jenis: 'teks', teks: '' }); return; }
      setInfo({ jenis: 'galat', teks: `${d}: ${r.message || 'gagal didaftarkan.'}` });
      await muatUlang();
      if (ok.length) setBerhasil(ok);
      return;
    }
    setMendaftar(false); setProses(null); setPilihan([]);
    notif({ judul: ok.length > 1 ? `${ok.length} domain terdaftar` : `${ok[0]} terdaftar`, isi: 'Aktif dalam hitungan menit. Atur DNS di indo.domains', angka: `−${ok.length}` });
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


  return (
    <Overlay buka={buka} onTutup={onTutup} labelId="domJudul" dialogClass={selesai ? 'selesai' : ''}>
      <div className="alur">
        <h2 id="domJudul">Klaim domain gratis</h2>
        <p className="sub">
          Sisa jatah kamu <b style={{ color: 'var(--fg)', fontWeight: 500 }}>{jatah}</b> domain. Tiap teman yang ikut lewat link kamu menambah {aturan?.per_ajakan || 5}, sampai {aturan?.maks || 100}. Tutup <span className="mono">{waktu}</span>.
        </p>
        <div className="isi">
          <form className="input-baris" autoComplete="off" onSubmit={(e) => { e.preventDefault(); clearTimeout(tunda.current); cek(nama); }}>
            <input className="input" value={nama} onChange={(e) => ketik(e.target.value)} placeholder="namakamu, tokokamu, brandkamu" spellCheck={false} maxLength={700} aria-label="Nama yang mau dicek, bisa beberapa sekaligus" />
            <button className="btn btn-outline" style={{ height: 36, padding: '0 16px', fontSize: 14, fontWeight: 500 }} type="submit">Cek</button>
          </form>
          <p className="petunjuk">Bisa cek beberapa nama sekaligus, pisahkan dengan koma atau spasi.</p>
          {bisaSemua.length > 1 && !mendaftar && (
            <div className="pilih-semua">
              <span>{bisaSemua.length} nama bisa diambil</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={pilihSemua} disabled={pilihan.length >= jatah}>
                Pilih semua{bisaSemua.length > jatah ? ` (maks ${jatah})` : ''}
              </button>
            </div>
          )}
          <div className="hasil gulir" aria-live="polite">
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
              {mendaftar ? (proses ? `Mendaftarkan ${proses.ke} dari ${proses.total}…` : 'Mendaftarkan…') : 'Klaim gratis'}
            </button>
          </div>
          {proses && (
            <div className="hasil" aria-live="polite">
              {pilihan.map((d) => {
                const sudah = proses.selesai.includes(d); const sedang = !sudah && proses.sedang === d;
                return (
                  <div className="baris" key={`p-${d}`}>
                    <NamaDomain d={d} />
                    <span className={`st${sudah ? ' ok' : ''}`}>{sudah ? 'Terdaftar' : sedang ? 'Mendaftarkan…' : 'Menunggu'}</span>
                  </div>
                );
              })}
            </div>
          )}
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
        <KartuBagikan me={me} domain={berhasil[0]} onBonus={muatUlang} />
      </div>
    </Overlay>
  );
}
