'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Overlay, { NamaDomain } from './Overlay';
import { IkonGoogle } from './Ikon';
import { AUTH, api } from '@/lib/api';
import { utm } from '@/lib/site';

const rp = (n) => `Rp${Number(n || 0).toLocaleString('id-ID')}`;
const TLD = [['', 'Semua'], ['my.id', '.my.id'], ['web.id', '.web.id'], ['biz.id', '.biz.id']];
const masuk = () => { location.href = `${AUTH}/login/google?${new URLSearchParams({ next: '/premium/' })}`; };
const PESAN_UMUM = 'Pembelian gagal. Coba lagi sebentar lagi.';

// Dialog beli: konfirmasi, lalu langsung jadi (saldo cukup) atau QRIS untuk kekurangannya.
function DialogBeli({ domain, harga, saldo, onTutup, onSelesai }) {
  const [setuju, setSetuju] = useState(false);
  const [tahap, setTahap] = useState('konfirmasi'); // konfirmasi | bayar | selesai | gagal
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState('');
  const [bayar, setBayar] = useState(null);
  const pantau = useRef(null);

  useEffect(() => () => clearInterval(pantau.current), []);
  const cukup = saldo >= harga;

  async function beli() {
    setSibuk(true); setGalat('');
    const r = await api('/api/openindo/premium/buy', { method: 'POST', body: JSON.stringify({ domain, setuju_syarat: setuju }) });
    setSibuk(false);
    if (!r.ok) { setGalat(r.message || PESAN_UMUM); return; }
    if (r.selesai) { setTahap('selesai'); onSelesai(); return; }
    setBayar(r); setTahap('bayar');
    pantau.current = setInterval(async () => {
      const s = await api(`/api/openindo/premium/buy/${r.order_id}`);
      if (s.status === 'selesai') { clearInterval(pantau.current); setTahap('selesai'); onSelesai(); }
      else if (s.status === 'gagal') { clearInterval(pantau.current); setTahap('gagal'); onSelesai(); }
    }, 4000);
  }

  return (
    <Overlay buka onTutup={onTutup} labelId="judul-beli" dialogClass="dialog-beli">
      {tahap === 'konfirmasi' && (
        <>
          <h2 id="judul-beli"><NamaDomain d={domain} /></h2>
          <p className="sub">Nama ini pindah ke akun indo.domains kamu, lengkap dengan sisa masa aktifnya. DNS dan nameserver bisa langsung kamu atur.</p>
          <dl className="beli-rinci">
            <div><dt>Harga anggota</dt><dd className="mono">{rp(harga)}</dd></div>
            <div><dt>Saldo indo.domains</dt><dd className="mono">{rp(saldo)}</dd></div>
            <div><dt>{cukup ? 'Dipotong dari saldo' : 'Dibayar lewat QRIS'}</dt><dd className="mono">{rp(cukup ? harga : harga - saldo)}</dd></div>
          </dl>
          <label className="beli-setuju">
            <input type="checkbox" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} />
            <span>Saya setuju dengan <a href={utm('https://indo.domains/terms/')} target="_blank" rel="noopener">Ketentuan Layanan</a> dan <a href={utm('https://indo.domains/refund/')} target="_blank" rel="noopener">Kebijakan Tanpa Refund</a></span>
          </label>
          {galat && <p className="beli-galat" role="alert">{galat}</p>}
          <button className="btn btn-primary btn-lg" type="button" onClick={beli} disabled={!setuju || sibuk}>
            {sibuk ? 'Sebentar…' : cukup ? `Beli ${rp(harga)} dari saldo` : `Bayar ${rp(harga - saldo)} pakai QRIS`}
          </button>
        </>
      )}
      {tahap === 'bayar' && bayar && (
        <>
          <h2 id="judul-beli">Scan untuk bayar</h2>
          <p className="sub">Bayar pakai aplikasi bank atau dompet digital apa pun. Halaman ini otomatis lanjut begitu pembayaran masuk.</p>
          <div className="beli-qr"><img src={`/api/openindo/premium/buy/${bayar.order_id}/qr.png`} alt={`QRIS ${rp(bayar.total_payment)}`} width="232" height="232" /></div>
          <dl className="beli-rinci">
            <div><dt>Domain</dt><dd><NamaDomain d={domain} /></dd></div>
            <div><dt>Total bayar</dt><dd className="mono">{rp(bayar.total_payment)}</dd></div>
            {bayar.ke_saldo > 0 && <div><dt>Sisa masuk saldo</dt><dd className="mono">{rp(bayar.ke_saldo)}</dd></div>}
          </dl>
          <small>Menunggu pembayaran…</small>
        </>
      )}
      {tahap === 'selesai' && (
        <>
          <h2 id="judul-beli"><NamaDomain d={domain} /> sudah jadi milikmu</h2>
          <p className="sub">Domainnya sudah ada di akun indo.domains kamu. Atur DNS atau ganti nameserver kapan pun kamu siap.</p>
          <a className="btn btn-primary btn-lg beli-aksi" href={`https://app.indo.domains/domains/manage?name=${encodeURIComponent(domain)}`} target="_blank" rel="noopener">Kelola domain</a>
        </>
      )}
      {tahap === 'gagal' && (
        <>
          <h2 id="judul-beli">Namanya keburu diambil orang</h2>
          <p className="sub">Pembayaranmu sudah masuk dan aman sebagai saldo indo.domains. Pilih nama lain, saldonya langsung terpakai.</p>
          <button className="btn btn-primary btn-lg beli-aksi" type="button" onClick={onTutup}>Pilih nama lain</button>
        </>
      )}
    </Overlay>
  );
}

export default function DomainPremium() {
  const [q, setQ] = useState('');
  const [tld, setTld] = useState('');
  const [data, setData] = useState(null); // { total, harga_idr, items, saldo_idr }
  const [items, setItems] = useState([]);
  const [muat, setMuat] = useState(true);
  const [galat, setGalat] = useState(false);
  const [pilih, setPilih] = useState(null);
  const [milik, setMilik] = useState([]);
  const tunda = useRef(null);
  const nomor = useRef(0);

  const ambil = useCallback(async (offset = 0) => {
    const n = ++nomor.current;
    setMuat(true); setGalat(false);
    const r = await api(`/api/openindo/premium/domains?${new URLSearchParams({ q, tld, offset: String(offset) })}`);
    if (n !== nomor.current) return;
    setMuat(false);
    if (!r.ok) { setGalat(true); return; }
    setData(r);
    setItems((lama) => (offset ? [...lama, ...r.items] : r.items));
  }, [q, tld]);

  useEffect(() => {
    clearTimeout(tunda.current);
    tunda.current = setTimeout(() => ambil(0), q ? 250 : 0);
    return () => clearTimeout(tunda.current);
  }, [q, tld, ambil]);

  const muatMilik = useCallback(() => { api('/api/openindo/premium/mine').then((r) => { if (r.ok) setMilik(r.items || []); }); }, []);
  const masukSudah = data && data.saldo_idr !== null && data.saldo_idr !== undefined;
  useEffect(() => { if (masukSudah) muatMilik(); }, [masukSudah, muatMilik]);

  const harga = data?.harga_idr || 15000;

  return (
    <>
      <header className="kat-hero">
        <h1>Domain premium khusus anggota</h1>
        <p className="kat-lead">Nama pendek .my.id, .web.id, dan .biz.id dari koleksi pulaudomain. Anggota OpenIndo cukup bayar <b>{rp(harga)}</b> per nama, sudah termasuk sisa masa aktifnya.</p>
        <div className="kat-meta">
          <span>{data ? `${data.total.toLocaleString('id-ID')} nama tersedia` : 'Memuat nama…'}</span>
          <span>Tanpa batas jumlah</span>
          {masukSudah && <span>Saldo indo.domains {rp(data.saldo_idr)}</span>}
        </div>
        {!masukSudah && data && (
          <button className="btn btn-primary btn-lg prem-masuk" type="button" onClick={masuk}><IkonGoogle size={16} />Masuk untuk membeli</button>
        )}
      </header>

      {milik.length > 0 && (
        <section className="prem-milik" aria-label="Domain yang sudah kamu beli">
          <h2>Sudah kamu beli</h2>
          <ul>{milik.map((m) => (
            <li key={m.domain}><NamaDomain d={m.domain} /><a href={`https://app.indo.domains/domains/manage?name=${encodeURIComponent(m.domain)}`} target="_blank" rel="noopener">Kelola</a></li>
          ))}</ul>
        </section>
      )}

      <div className="kat-alat">
        <input className="input kat-cari" type="search" placeholder="Cari nama" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari nama domain" />
        <div className="kat-jenis" role="group" aria-label="Ekstensi">
          {TLD.map(([v, l]) => <button key={v || 'semua'} type="button" aria-pressed={tld === v} onClick={() => setTld(v)}>{l}</button>)}
        </div>
      </div>

      {galat ? (
        <div className="prem-kosong"><p>Daftar nama sedang tidak bisa dimuat.</p><button className="btn btn-outline btn-sm" type="button" onClick={() => ambil(0)}>Coba lagi</button></div>
      ) : !muat && items.length === 0 ? (
        <div className="prem-kosong"><p>{q ? `Tidak ada nama yang mengandung "${q}".` : 'Belum ada nama yang tersedia.'}</p></div>
      ) : (
        <ul className={`prem-daftar${muat && !items.length ? ' skeleton' : ''}`}>
          {(items.length ? items : Array.from({ length: 12 }, (_, i) => ({ domain: `memuat-${i}.my.id`, kosong: true }))).map((d) => (
            <li key={d.domain}>
              <span className="prem-nama">{d.kosong ? <span className="tulang" /> : <NamaDomain d={d.domain} />}</span>
              {!d.kosong && (
                <>
                  <span className="prem-harga mono">{d.harga_pulaudomain_idr > harga && <s>{rp(d.harga_pulaudomain_idr)}</s>}<b>{rp(harga)}</b></span>
                  <button className="btn btn-outline btn-sm" type="button" onClick={() => (masukSudah ? setPilih(d.domain) : masuk())}>Beli</button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      {data && items.length < data.total && !galat && (
        <div className="prem-lagi"><button className="btn btn-outline" type="button" onClick={() => ambil(items.length)} disabled={muat}>{muat ? 'Memuat…' : 'Tampilkan lebih banyak'}</button></div>
      )}

      <p className="prem-catatan">Harga coret adalah harga nama yang sama di pulaudomain.com. Domain sudah terdaftar dan pindah ke akun indo.domains kamu begitu pembayaran masuk.</p>

      {pilih && (
        <DialogBeli domain={pilih} harga={harga} saldo={data?.saldo_idr || 0} onTutup={() => { setPilih(null); ambil(0); }} onSelesai={() => { muatMilik(); }} />
      )}
    </>
  );
}
