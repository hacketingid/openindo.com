'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, AUTH } from '@/lib/api';
import { REPO } from '@/lib/site';
import { KOTA } from '@/lib/kota.mjs';
import PETA from '@/lib/peta-titik.json';
import { IkonSosmed } from './IkonSosmed';
import { LOGO } from '@/lib/logo-path';
import { notif } from '@/lib/notif';
import Notif from './Notif';

// Kartu anggota OpenIndo: kartu 3D yang ikut miring mengikuti kursor/jari, logo koin berputar,
// nomor join urut, peta titik dengan kota sendiri menyala. Bisa diunduh jadi gambar 1080x1350 untuk sosmed.
const MERAH = '#ef3340';
const nomor6 = (n) => String(n || 0).padStart(6, '0');
const tanggal = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });
const KOTA_URUT = Object.keys(KOTA).sort((a, b) => a.localeCompare(b, 'id'));
const kxy = (nama) => { const ll = KOTA[nama]; return ll ? [(ll[1] - PETA.lon0) / PETA.step, (PETA.lat1 - ll[0]) / PETA.step] : null; };
const TITIK = PETA.titik.map(([k, r]) => `M${k} ${r}h0`).join('');
const urlMasuk = () => `${AUTH}/login/google?${new URLSearchParams({ next: '/card/' })}`;

function Koin({ ukuran = 56 }) {
  // Logo "O" OpenIndo sebagai koin tebal yang berputar: 10 lapis untuk tepinya, muka depan dan belakang.
  const lapis = Array.from({ length: 10 }, (_, i) => i);
  const svg = (warna, titik) => (
    <svg viewBox="0 -1510 1530 1530" width={ukuran} height={ukuran} aria-hidden="true">
      <g transform="scale(1 -1)"><path d={LOGO.cincin} fill={warna} />{titik && <circle cx={LOGO.titik[0]} cy={LOGO.titik[1]} r={LOGO.titik[2]} fill={MERAH} />}</g>
    </svg>
  );
  return (
    <span className="koin" style={{ width: ukuran, height: ukuran }} aria-hidden="true">
      <span className="koin-putar">
        {lapis.map((i) => <span key={i} className="koin-lapis" style={{ transform: `translateZ(${(i - 4.5) * 0.9}px)` }}>{svg(i === 9 ? '#fafafa' : i === 0 ? '#d4d4d8' : '#71717a', i === 9 || i === 0)}</span>)}
      </span>
    </span>
  );
}

function Wordmark({ tinggi = 22 }) {
  return (
    <svg viewBox="0 -1510 9572 2001" height={tinggi} aria-label="OpenIndo" role="img">
      <g transform="scale(1 -1)" fill="currentColor">
        <path d={LOGO.cincin} />
        <circle cx={LOGO.titik[0]} cy={LOGO.titik[1]} r={LOGO.titik[2]} fill={MERAH} />
        {LOGO.huruf.map(([t, d]) => <path key={t} transform={`translate(${t} 0)`} d={d} />)}
      </g>
    </svg>
  );
}

// ── Gambar untuk sosmed (kanvas, 1080x1350) ─────────────────────────────────
function logoKanvas(c, x, y, h, warna, cuma) {
  const k = h / 2001;
  c.save(); c.translate(x, y + 1510 * k); c.scale(k, -k); c.fillStyle = warna;
  c.fill(new Path2D(LOGO.cincin));
  if (!cuma) for (const [t, d] of LOGO.huruf) { c.save(); c.translate(t, 0); c.fill(new Path2D(d)); c.restore(); }
  c.fillStyle = MERAH; c.beginPath(); c.arc(LOGO.titik[0], LOGO.titik[1], LOGO.titik[2], 0, Math.PI * 2); c.fill();
  c.restore();
}
function kotak(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

async function buatGambar({ nama, nomorStr, kota, sejak, foto, link, font }) {
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  // Judul atas
  c.fillStyle = 'rgba(255,255,255,.62)'; c.font = `600 26px ${font}`; c.letterSpacing = '8px'; c.textAlign = 'center';
  c.fillText('KARTU ANGGOTA', W / 2, 150);
  c.letterSpacing = '-1px'; c.fillStyle = '#fafafa'; c.font = `700 64px ${font}`;
  c.fillText(`OpenIndo #${nomorStr}`, W / 2, 232);
  // Kartu, sedikit miring
  const KW = 920, KH = Math.round(KW / 1.586);
  c.save(); c.translate(W / 2, 700); c.rotate(-0.045);
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 80; c.shadowOffsetY = 40;
  kotak(c, -KW / 2, -KH / 2, KW, KH, 36); c.fillStyle = '#08080a'; c.fill();
  c.shadowColor = 'transparent';
  c.save(); kotak(c, -KW / 2, -KH / 2, KW, KH, 36); c.clip();
  // peta titik
  const s = KW * 0.62 / PETA.cols, ox = -KW / 2 + KW * 0.34, oy = -KH / 2 + KH * 0.2;
  c.fillStyle = 'rgba(255,255,255,.13)';
  for (const [k, r] of PETA.titik) { c.beginPath(); c.arc(ox + k * s, oy + r * s, s * 0.32, 0, 7); c.fill(); }
  const p = kxy(kota);
  if (p) {
    const g = c.createRadialGradient(ox + p[0] * s, oy + p[1] * s, 0, ox + p[0] * s, oy + p[1] * s, 40);
    g.addColorStop(0, 'rgba(239,51,64,.55)'); g.addColorStop(1, 'rgba(239,51,64,0)');
    c.fillStyle = g; c.fillRect(ox + p[0] * s - 40, oy + p[1] * s - 40, 80, 80);
    c.fillStyle = MERAH; c.beginPath(); c.arc(ox + p[0] * s, oy + p[1] * s, 7, 0, 7); c.fill();
  }
  c.restore();
  kotak(c, -KW / 2 + .5, -KH / 2 + .5, KW - 1, KH - 1, 36); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1.5; c.stroke();
  const L = -KW / 2 + 56, T = -KH / 2 + 56, B = KH / 2 - 56;
  logoKanvas(c, L, T, 40, '#fafafa');
  logoKanvas(c, KW / 2 - 56 - 56, T - 8, 56, '#e4e4e7', true);
  c.textAlign = 'right'; c.fillStyle = 'rgba(255,255,255,.62)'; c.font = `600 18px ${font}`; c.letterSpacing = '5px';
  c.fillText('ANGGOTA', KW / 2 - 56 - 76, T + 30);
  c.textAlign = 'left'; c.letterSpacing = '0px';
  let nx = L;
  if (foto) {
    c.save(); kotak(c, L, B - 132, 132, 132, 24); c.clip(); c.drawImage(foto, L, B - 132, 132, 132); c.restore();
    kotak(c, L, B - 132, 132, 132, 24); c.strokeStyle = 'rgba(255,255,255,.14)'; c.stroke();
    nx = L + 160;
  }
  const muat = KW / 2 - 56 - 300 - nx; // ruang sampai kolom nomor
  const pas = (t) => { let x = t; while (c.measureText(x).width > muat && x.length > 4) x = x.slice(0, -2) + '…'; return x; };
  c.fillStyle = '#fafafa'; c.font = `700 50px ${font}`; c.letterSpacing = '-1px';
  c.fillText(pas(nama || 'Anggota OpenIndo'), nx, B - 76);
  c.fillStyle = 'rgba(255,255,255,.6)'; c.font = `400 24px ${font}`; c.letterSpacing = '0px';
  c.fillText(pas(kota || 'Developer Indonesia'), nx, B - 40);
  c.fillText(pas(`Bergabung ${tanggal(sejak)}`), nx, B - 8);
  c.textAlign = 'right'; c.fillStyle = 'rgba(255,255,255,.5)'; c.font = `600 18px ${font}`; c.letterSpacing = '5px';
  c.fillText('NO.', KW / 2 - 56, B - 96);
  const gr = c.createLinearGradient(0, B - 90, 0, B - 10); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.5, '#d4d4d8'); gr.addColorStop(1, '#71717a');
  c.fillStyle = gr; c.font = `600 76px ui-monospace, SFMono-Regular, Menlo, monospace`; c.letterSpacing = '-2px';
  c.fillText(nomorStr, KW / 2 - 56, B - 14);
  c.restore();
  // Bawah
  c.textAlign = 'center'; c.letterSpacing = '0px'; c.fillStyle = 'rgba(255,255,255,.6)'; c.font = `400 30px ${font}`;
  c.fillText('Komunitas terbuka untuk developer Indonesia', W / 2, 1150);
  c.fillStyle = '#fafafa'; c.font = `500 34px ${font}`;
  c.fillText(link, W / 2, 1210);
  return new Promise((ok) => cv.toBlob(ok, 'image/png'));
}

export default function KartuAnggota() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('muat');
  const [nama, setNama] = useState('');
  const [kota, setKota] = useState('');
  const [pakaiFoto, setPakaiFoto] = useState(true);
  const [foto, setFoto] = useState(null);
  const [sibuk, setSibuk] = useState(false);
  const kartu = useRef(null);

  useEffect(() => {
    api('/api/openindo/social/card').then((r) => {
      if (r.status === 401) { setStatus('tamu'); return; }
      if (!r.ok) { setStatus('gagal'); return; }
      setData(r); setStatus('siap');
      let simpan = {}; try { simpan = JSON.parse(localStorage.getItem('oi_kartu') || '{}'); } catch {}
      setNama(simpan.nama ?? r.nama ?? ''); setKota(simpan.kota ?? ''); setPakaiFoto(simpan.foto ?? true);
      if (r.foto) fetch('/api/openindo/social/card/photo', { credentials: 'same-origin' }).then((x) => (x.ok ? x.blob() : null)).then((b) => b && createImageBitmap(b)).then((bm) => bm && setFoto({ bm })).catch(() => {});
    });
  }, []);
  useEffect(() => { if (status === 'siap') try { localStorage.setItem('oi_kartu', JSON.stringify({ nama, kota, foto: pakaiFoto })); } catch {} }, [nama, kota, pakaiFoto, status]);

  const fotoUrl = useMemo(() => {
    if (!foto?.bm) return null;
    const cv = document.createElement('canvas'); cv.width = foto.bm.width; cv.height = foto.bm.height; cv.getContext('2d').drawImage(foto.bm, 0, 0);
    return cv.toDataURL('image/png');
  }, [foto]);

  // Kartu berputar sendiri di sumbu Y: pelan saat menghadap depan/belakang, cepat saat menyamping.
  // Saat dipegang (kursor/jari di atasnya) putaran berhenti di muka terdekat dan kartu miring mengikuti kursor.
  // Ketuk = balik 180 derajat. Gerak dikurangi (prefers-reduced-motion) = diam, cuma bisa dibalik.
  const pos = useRef({ sudut: 0, target: null, rx: 0, ry: 0, trx: 0, try: 0, pegang: false });
  useEffect(() => {
    const el = kartu.current; if (!el) return;
    const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let f; let t0 = performance.now();
    const jalan = (t) => {
      const dt = Math.min(64, t - t0) / 1000; t0 = t; const q = pos.current;
      if (q.target != null) {
        q.sudut += (q.target - q.sudut) * Math.min(1, dt * 7);
        if (Math.abs(q.target - q.sudut) < 0.2) { q.sudut = q.target; if (!q.pegang) q.target = null; }
      } else if (!q.pegang && !diam) {
        const r = (q.sudut * Math.PI) / 180;
        q.sudut += dt * (22 + 150 * Math.abs(Math.sin(r))); // derajat per detik
      }
      q.rx += (q.trx - q.rx) * Math.min(1, dt * 8); q.ry += (q.try - q.ry) * Math.min(1, dt * 8);
      el.style.transform = `rotateX(${q.rx.toFixed(2)}deg) rotateY(${(q.sudut + q.ry).toFixed(2)}deg)`;
      f = requestAnimationFrame(jalan);
    };
    f = requestAnimationFrame(jalan);
    return () => cancelAnimationFrame(f);
  }, []);
  const terdekat = (a) => Math.round(a / 180) * 180;
  const gerak = useCallback((e) => {
    const el = kartu.current; if (!el) return; const q = pos.current;
    if (!q.pegang) { q.pegang = true; q.target = terdekat(q.sudut); }
    const b = el.parentElement.getBoundingClientRect(); const x = (e.clientX - b.left) / b.width; const y = (e.clientY - b.top) / b.height;
    q.trx = (0.5 - y) * 18; q.try = (x - 0.5) * 26;
    el.style.setProperty('--mx', `${x * 100}%`); el.style.setProperty('--my', `${y * 100}%`);
  }, []);
  const lepas = useCallback(() => { const q = pos.current; q.pegang = false; q.trx = 0; q.try = 0; q.target = null; }, []);
  const balikKartu = () => { const q = pos.current; q.target = terdekat(q.target ?? q.sudut) + 180; };

  const tamu = status === 'tamu';
  const d = data || { nomor: 0, sejak: Date.now(), ref: null };
  const nomorStr = tamu ? '······' : nomor6(d.nomor);
  const link = d.ref ? `openindo.com/?ref=${d.ref}` : 'openindo.com';
  const teks = `Resmi jadi anggota OpenIndo #${nomorStr}. Komunitas terbuka buat developer Indonesia, kontribusinya di GitHub: ${REPO.replace('https://', '')}\n\nAmbil kartumu: https://${link}`;
  const p = kxy(kota);

  async function gambar() {
    const font = getComputedStyle(document.body).fontFamily;
    await document.fonts?.ready;
    return buatGambar({ nama: nama.trim(), nomorStr, kota, sejak: d.sejak, foto: pakaiFoto ? foto?.bm : null, link, font });
  }
  async function unduh() {
    setSibuk(true);
    try {
      const b = await gambar(); const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = `kartu-openindo-${nomorStr}.png`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      notif({ judul: 'Gambar kartu tersimpan', isi: 'Unggah ke Threads, X, atau Instagram', angka: `#${d.nomor}` });
    } catch { notif({ jenis: 'gagal', judul: 'Gambar gagal dibuat', isi: 'Coba lagi sebentar' }); }
    setSibuk(false);
  }
  async function bagikan() {
    setSibuk(true);
    try {
      const b = await gambar(); const f = new File([b], `kartu-openindo-${nomorStr}.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], text: teks });
      else { await navigator.clipboard?.writeText(teks); await unduh(); notif({ judul: 'Tulisan tersalin', isi: 'Tempel bersama gambar kartumu' }); }
    } catch {}
    setSibuk(false);
  }
  const tautan = {
    Threads: `https://www.threads.net/intent/post?text=${encodeURIComponent(teks)}`,
    X: `https://x.com/intent/post?text=${encodeURIComponent(teks)}`,
    Facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`https://${link}`)}`,
    WhatsApp: `https://wa.me/?text=${encodeURIComponent(teks)}`,
  };

  if (status === 'gagal') return <p className="ka-kosong">Kartu belum bisa dimuat. Muat ulang halaman sebentar lagi.</p>;

  return (
    <div className="ka">
      <div className="ka-panggung" onPointerMove={gerak} onPointerLeave={lepas}>
        <button type="button" ref={kartu} className={`ka-kartu${status === 'muat' ? ' muat' : ''}`} onClick={balikKartu} aria-label="Balik kartu">
          {[...Array(7)].map((_, i) => <span key={i} className="ka-tepi" style={{ transform: `translateZ(${(i - 3) * 0.75}px)` }} aria-hidden="true" />)}
          <span className="ka-muka ka-depan">
            <span className="ka-koin-sudut"><Koin ukuran={40} /></span>
            <svg className="ka-peta" viewBox={`-1 -1 ${PETA.cols + 1} ${PETA.rows + 1}`} aria-hidden="true">
              <path d={TITIK} />
              {p && <><circle cx={p[0]} cy={p[1]} r="2.6" className="ka-pendar" /><circle cx={p[0]} cy={p[1]} r=".9" fill={MERAH} /></>}
            </svg>
            <span className="ka-kilap" aria-hidden="true" />
            <span className="ka-atas">
              <span className="ka-logo"><Wordmark tinggi={22} /></span>
              <span className="ka-eyebrow">Anggota</span>
            </span>
            <span className="ka-bawah">
              <span className="ka-orang">
                {pakaiFoto && fotoUrl && <img src={fotoUrl} alt="" />}
                <span>
                  <b>{tamu ? 'Nama kamu' : nama || 'Anggota OpenIndo'}</b>
                  <small>{[kota, tamu ? null : `Bergabung ${tanggal(d.sejak)}`].filter(Boolean).join(' · ') || 'Developer Indonesia'}</small>
                </span>
              </span>
              <span className="ka-nomor"><small>No.</small><b className="mono">{nomorStr}</b></span>
            </span>
          </span>
          <span className="ka-muka ka-belakang">
            <Koin ukuran={88} />
            <b>Komunitas terbuka untuk developer Indonesia</b>
            <small className="mono">{link}</small>
          </span>
        </button>
      </div>
      <p className="ka-petunjuk">Pegang kartu untuk menghentikan putaran dan memiringkannya, ketuk untuk membalik</p>

      {tamu ? (
        <div className="ka-panel ka-tamu">
          <b>Ambil nomor anggotamu</b>
          <p>Nomor dibagikan urut sesuai waktu bergabung dan tidak pernah berubah. Masuk dengan Google, atau dengan akun indo.domains yang sudah kamu punya.</p>
          <a className="btn btn-primary btn-lg" href={urlMasuk()}>Masuk dengan Google</a>
        </div>
      ) : (
        <div className="ka-panel">
          <div className="ka-isian">
            <label>Nama di kartu<input value={nama} maxLength={40} onChange={(e) => setNama(e.target.value)} placeholder="Nama kamu" /></label>
            <label>Kota<select value={kota} onChange={(e) => setKota(e.target.value)}><option value="">Pilih kota</option>{KOTA_URUT.map((k) => <option key={k}>{k}</option>)}</select></label>
            <label className="ka-cek"><input type="checkbox" checked={pakaiFoto} onChange={(e) => setPakaiFoto(e.target.checked)} disabled={!fotoUrl} />Pakai foto profil</label>
          </div>
          <div className="ka-tombol">
            <button type="button" className="btn btn-primary btn-lg" onClick={bagikan} disabled={sibuk || status !== 'siap'}>{sibuk ? 'Menyiapkan…' : 'Bagikan kartu'}</button>
            <button type="button" className="btn btn-outline btn-lg" onClick={unduh} disabled={sibuk || status !== 'siap'}>Unduh gambar</button>
          </div>
          <div className="ka-sosmed">
            {Object.entries(tautan).map(([k, u]) => <a key={k} className="tombol-sosmed" href={u} target="_blank" rel="noopener" onClick={() => { if (k !== 'Facebook') return; navigator.clipboard?.writeText(teks); }}><IkonSosmed nama={k === 'X' ? 'x' : k.toLowerCase()} ukuran={18} />{k}</a>)}
          </div>
          <p className="ka-catatan">Unggah gambarnya bersama tulisan. Setelah diposting, tempel tautan postinganmu di <a href="/#bagikan">Starter Pack</a> untuk bonus +1 domain per platform sampai 22.45 WIB.</p>
        </div>
      )}
      <Notif />
    </div>
  );
}
