'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Logo } from './Logo';
import { IkonGoogle, IkonKeluar, IkonPlus } from './Ikon';
import TombolTema from './TombolTema';
import { NavLinks } from './SiteNav';
import Overlay from './Overlay';
import DialogDomain from './DialogDomain';
import TrackerPerk from './TrackerPerk';
import Notif from './Notif';
import { notif } from '@/lib/notif';
import KartuBagikan from './KartuBagikan';
import KartuAnggota from './KartuAnggota';
import AjakGulir from './AjakGulir';
import Salin from './Salin';
import { PACK, api, simpanRef, urlMasukGoogle, urlMasukIndo } from '@/lib/api';
import { utm } from '@/lib/site';

const TUTUP_AWAL = Date.parse('2026-12-13T22:45:00+07:00');
const masuk = () => { location.href = urlMasukGoogle(); };

function TombolMasuk({ besar }) {
  return (
    <button className={`btn btn-primary ${besar ? 'btn-lg' : 'btn-nav'} perluMasuk`} type="button" onClick={masuk}>
      <IkonGoogle size={besar ? 16 : 14} />
      Masuk dengan Google
    </button>
  );
}

function MasukAkunLama() {
  return <a className="masuk-lama" href={urlMasukIndo()}>Punya akun indo.domains? Masuk di sini</a>;
}

// Slot untuk produk lain yang mau menaruh perk. Ketentuannya dibicarakan lewat email, tidak ditulis di halaman.
const SUBJEK_PARTNER = encodeURIComponent('Slot partner Starter Pack OpenIndo');
function KartuPartner() {
  return (
    <div className="card kartu-partner">
      <div className="kepala">
        <div className="logo"><IkonPlus /></div>
        <div className="judul"><h3>Slot partner</h3></div>
        <a className="btn btn-outline btn-sm" href={`mailto:halo@openindo.com?subject=${SUBJEK_PARTNER}`}>Ajukan</a>
      </div>
      <p className="desc">Punya produk buat developer dan pembuat di Indonesia? Taruh kredit, masa gratis, atau potongan harga di Starter Pack.</p>
      <div className="strip redup">Slot tersedia</div>
    </div>
  );
}
// Jumlah slot partner supaya baris kartu selalu penuh (minimal 2).
const slotPartner = (n) => [...Array(n % 2 ? 1 : 2)].map((_, i) => <KartuPartner key={`partner-${i}`} />);

// Cara kontribusi + bonusnya hari ini. Bonus diberikan saat PR diterima (kode ajakan di berkasnya).
function KartuGithub() {
  return (
    <div className="kartu-github">
      <p className="label">Bangun bareng di GitHub</p>
      <p className="sub">Semua isi OpenIndo dirawat terbuka. Kontribusi yang diterima ikut menambah jatah domain kamu.</p>
      <ul>
        <li><a href="/wall/">Masuk Dinding Developer</a><b>+5</b></li>
        <li><a href="/free/">Tambah layanan ke katalog</a><b>+2</b></li>
        <li><a href="/open-source/">Tambah repo open source Indonesia</a><b>+1</b></li>
      </ul>
      <a className="btn btn-primary btn-sm" href="https://github.com/openindo/openindo.com" target="_blank" rel="noopener">Buka repo di GitHub</a>
    </div>
  );
}

// Hitung mundur ke jam tutup, diperbarui tiap menit.
function useSisaWaktu(sampai) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);
  const ms = Math.max(0, sampai - now); const j = Math.floor(ms / 3600000); const m = Math.floor((ms % 3600000) / 60000);
  return ms <= 0 ? 'sudah tutup' : j ? `${j} jam ${m} menit lagi` : `${m} menit lagi`;
}

// Dashboard user yang sudah masuk: tiga langkah berurutan, langkah yang sedang berjalan ditonjolkan.
function PanelLangkah({ me, perkDomain, buka, tutupAt, jamTutup, onKlaim, onPilih, sibuk }) {
  const sisaWaktu = useSisaWaktu(tutupAt);
  const diklaim = !!perkDomain?.diklaim;
  const sisa = me?.domain?.sisa_slot ?? 0;
  const terpakai = me?.domain?.terpakai ?? 0;
  const selesai2 = diklaim && sisa === 0 && terpakai > 0;
  const aktif = !diklaim ? 1 : sisa > 0 ? 2 : 3;
  const langkah = [
    {
      no: 1, judul: 'Klaim jatah domain', ok: diklaim,
      isi: diklaim ? `${perkDomain.slot || 3} domain gratis masuk ke akunmu` : `${perkDomain?.slot || 3} domain .my.id, .web.id, atau .biz.id gratis untuk akunmu sendiri, tahun pertama`,
      aksi: diklaim ? null : <button className="btn btn-primary btn-sm" type="button" onClick={onKlaim} disabled={!buka || sibuk}>{sibuk ? 'Sebentar…' : 'Klaim sekarang'}</button>,
    },
    {
      no: 2, judul: 'Pilih nama domain', ok: selesai2,
      isi: !diklaim ? 'Terbuka setelah jatah diklaim' : sisa > 0 ? `Masih ada ${sisa} domain yang bisa kamu daftarkan` : terpakai ? `${terpakai} domain sudah terdaftar atas namamu` : 'Jatah sudah habis',
      aksi: diklaim && sisa > 0 ? <button className="btn btn-primary btn-sm" type="button" onClick={onPilih} disabled={!buka}>Pilih domain</button>
        : terpakai ? <a className="btn btn-outline btn-sm" href="https://app.indo.domains/domains/" target="_blank" rel="noopener">Kelola domain</a> : null,
    },
    {
      no: 3, judul: 'Tambah jatah', ok: false,
      isi: 'Bagikan di sosmed, ajak teman, atau kontribusi di GitHub',
      aksi: <a className={`btn btn-sm ${aktif === 3 ? 'btn-primary' : 'btn-outline'}`} href="#tambah">Lihat caranya</a>,
    },
  ];
  return (
    <section className="langkah" aria-label="Langkah Starter Pack">
      <header className="langkah-kepala">
        <div>
          <h1>Starter Pack kamu</h1>
          <p>{buka ? <>Tutup {jamTutup()} WIB, <b>{sisaWaktu}</b>. Domain yang belum dipilih hangus.</> : 'Vol. 2 sudah ditutup. Domain yang sudah terdaftar tetap milikmu.'}</p>
        </div>
        <div className="langkah-sisa"><b className="mono">{sisa}</b><span>domain siap dipilih</span></div>
      </header>
      <ol className="langkah-daftar">
        {langkah.map((l) => (
          <li key={l.no} className={`${l.ok ? 'ok' : ''}${aktif === l.no && buka ? ' aktif' : ''}`}>
            <span className="langkah-no mono" aria-hidden="true">{l.ok ? '✓' : l.no}</span>
            <span className="langkah-teks"><b>{l.judul}</b><span>{l.isi}</span></span>
            <span className="langkah-aksi">{l.ok ? <span className="langkah-selesai">Selesai</span> : l.aksi}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Seluruh bagian halaman yang bergantung pada sesi dan data pack. `children` = konten statis di bawah kartu (FAQ). */
// Pilihan volume Starter Pack. Vol. 1 = domain gratis indo.domains (Oktober 2026), Vol. 2 = Starter Pack OpenIndo.
const VOLUME = [{ id: '2', nama: 'Vol. 2', bulan: 'Desember 2026' }, { id: '1', nama: 'Vol. 1', bulan: 'Oktober 2026' }];
function PilihVol({ vol, onPilih }) {
  const tombol = useRef([]);
  const geser = (e, i) => {
    const arah = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!arah) return;
    e.preventDefault();
    const j = (i + arah + VOLUME.length) % VOLUME.length;
    onPilih(VOLUME[j].id); tombol.current[j]?.focus();
  };
  return (
    <div className="vol-pilih" role="tablist" aria-label="Volume Starter Pack">
      {VOLUME.map((v, i) => (
        <button key={v.id} ref={(el) => { tombol.current[i] = el; }} type="button" role="tab" aria-selected={vol === v.id}
          tabIndex={vol === v.id ? 0 : -1} onClick={() => onPilih(v.id)} onKeyDown={(e) => geser(e, i)}>
          {v.nama}<span>{v.bulan}</span>
        </button>
      ))}
    </div>
  );
}

function ArsipVol1({ me, onKembali }) {
  return (
    <>
      <div className="hero">
        <div className="lockup">
          <Logo className="logo-hero" />
          <h1>Starter Pack</h1>
          <span className="vol">Vol. 1 · Oktober 2026</span>
        </div>
        <p className="lead">Domain gratis dari indo.domains. Vol. 1 sudah selesai, domain yang terdaftar tetap milik pemiliknya.</p>
        <div className="aksi">
          <button className="btn btn-outline btn-lg" type="button" onClick={onKembali}>Lihat Vol. 2 yang sedang berjalan</button>
        </div>
      </div>
      <div className="grid">
        <div className="card">
          <div className="kepala">
            <div className="logo"><img src="/aset/indo-domains-ikon.svg" alt="" /></div>
            <div className="judul"><h3>indo.domains</h3></div>
            {me && <a className="btn btn-outline btn-sm" href={utm('https://app.indo.domains/domains/')} target="_blank" rel="noopener">Lihat domain</a>}
          </div>
          <p className="desc">Registrar domain Indonesia yang bisa dipakai lewat AI agent.</p>
          <div className="strip redup">Domain .my.id, .web.id, .biz.id gratis tahun pertama · Selesai</div>
        </div>
      </div>
    </>
  );
}

export default function StarterPack({ children }) {
  const [data, setData] = useState(null);
  const [gagal, setGagal] = useState(false);
  const [dialog, setDialog] = useState(null); // 'why' | 'domain' | 'kode'
  const [perkKode, setPerkKode] = useState(null);
  const [menu, setMenu] = useState(false);
  const [sibuk, setSibuk] = useState(null);
  const [kilau, setKilau] = useState(null);
  const [vol, setVol] = useState('2'); // pilihan volume, tanpa mengubah alamat (13 Des 2026)
  const akunRef = useRef(null);

  const me = data?.me || null;
  const buka = data?.pack?.status === 'buka';
  const tutupAt = data?.pack?.tutup_at || TUTUP_AWAL;
  const perkDomain = data?.perks?.find((p) => p.jenis === 'domain') || null;

  const muat = useCallback(async () => {
    const r = await api(`/api/pack/${PACK}`);
    if (!r.ok || !r.perks) { setGagal(true); return null; }
    setGagal(false); setData(r);
    return r;
  }, []);

  useEffect(() => { simpanRef(); muat(); }, [muat]);

  useEffect(() => { document.body.classList.toggle('masuk', !!me); }, [me]);

  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') { setDialog(null); setMenu(false); } };
    const luar = (e) => { if (akunRef.current && !akunRef.current.contains(e.target)) setMenu(false); };
    document.addEventListener('keydown', esc);
    document.addEventListener('click', luar);
    return () => { document.removeEventListener('keydown', esc); document.removeEventListener('click', luar); };
  }, []);

  async function keluar() {
    await api('/api/openindo/logout', { method: 'POST' });
    location.reload();
  }

  const jamTutup = () => new Date(tutupAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).replace(':', '.');
  function tampilKode(p) { setPerkKode(p); setDialog('kode'); }

  async function klaim(p) {
    setSibuk(p.slug);
    const r = await api(`/api/pack/${PACK}/perks/${encodeURIComponent(p.slug)}/claim`, { method: 'POST' });
    setSibuk(null);
    if (r.status === 401 || r.error === 'wajib_google') { masuk(); return; }
    if (!r.ok) { notif({ jenis: 'gagal', judul: 'Klaim belum berhasil', isi: r.message || 'Coba lagi sebentar.' }); await muat(); return; }
    const baru = { ...p, ...r.perk };
    setKilau(p.slug); setTimeout(() => setKilau(null), 1400);
    if (baru.jenis === 'domain') {
      const slot = r.domain?.sisa_slot ?? baru.slot;
      notif({ judul: r.sudah ? 'Sudah kamu klaim' : 'Jatah domain masuk', isi: `Pilih nama sekarang, berlaku sampai ${jamTutup()} WIB`, angka: !r.sudah && slot ? `+${slot}` : null });
    } else if (baru.jenis === 'code') notif({ judul: `Kode ${p.brand || p.nama} siap`, isi: 'Salin dan pakai di situs mereka' });
    else notif({ judul: `Perk ${p.brand || p.nama} diambil`, isi: 'Katalognya terbuka di tab baru. Tombol Buka tetap ada di kartunya.' });
    setData((d) => ({
      ...d,
      perks: d.perks.map((x) => (x.slug === p.slug ? baru : x)),
      me: r.domain && d.me ? { ...d.me, domain: r.domain } : d.me,
    }));
    if (baru.jenis === 'domain') setDialog('domain');
    else if (baru.jenis === 'code') tampilKode(baru);
    else if (baru.jenis === 'link' && baru.url) window.open(baru.url, '_blank', 'noopener');
  }

  function tombolPerk(p) {
    const mati = !me || !buka;
    const label = sibuk === p.slug ? 'Sebentar…' : null;
    const tombol = (teks, onClick, disabled) => (
      <button className="btn btn-outline btn-sm" type="button" onClick={onClick} disabled={disabled || sibuk === p.slug}>{label || teks}</button>
    );
    if (p.jenis === 'soon') return tombol('Klaim', null, true);
    if (p.jenis === 'code') {
      if (p.diklaim) return tombol('Lihat kode', () => tampilKode(p));
      if (p.habis) return tombol('Klaim', null, true);
      return tombol('Lihat kode', () => klaim(p), mati);
    }
    // Perk tautan = penawaran publik partner: langsung dibuka, tanpa klaim (13 Des 2026).
    if (p.jenis === 'link') {
      if (p.url) return <a className="btn btn-outline btn-sm" href={utm(p.url)} target="_blank" rel="noopener">Lihat domain</a>;
      return tombol('Segera', null, true);
    }
    if (p.jenis === 'domain') {
      if (p.diklaim) {
        return me?.domain?.sisa_slot > 0 && buka
          ? tombol('Pilih domain', () => setDialog('domain'))
          : <a className="btn btn-outline btn-sm" href={utm('https://app.indo.domains/domains/')} target="_blank" rel="noopener">Lihat domain</a>;
      }
      if (me && me.google === false) return tombol('Sambungkan Google', masuk, !buka);
      return tombol('Klaim', () => klaim(p), mati);
    }
    return null;
  }

  function kartu(p) {
    const strip = p.jenis === 'domain' && p.diklaim && me?.domain
      ? `Sisa ${me.domain.sisa_slot} domain gratis${me.domain.sisa_slot ? ', sampai 13 Des 22.45 WIB' : ''}`
      : p.strip;
    return (
      <div className={`card${kilau === p.slug ? ' kilau' : ''}`} key={p.slug}>
        <div className="kepala">
          <div className="logo">{p.logo ? <img src={p.logo} alt="" /> : <span style={{ fontWeight: 600 }}>{(p.brand || '?')[0]}</span>}</div>
          <div className="judul">
            <h3>{p.nama}</h3>
            {p.jenis === 'code' && p.habis && !p.diklaim && <p className="habis">Jatah sudah habis</p>}
          </div>
          {tombolPerk(p)}
        </div>
        <p className="desc">{p.deskripsi || ''}</p>
        <div className={`strip${p.jenis === 'soon' ? ' redup' : ''}`}>{strip || ''}</div>
      </div>
    );
  }

  const namaAkun = me ? me.nama || me.email : '';
  const huruf = (namaAkun.trim()[0] || '?').toUpperCase();

  return (
    <>
      <nav className="top">
        <div className="kiri-nav">
          <a className="merk" href="/" aria-label="OpenIndo"><Logo className="logo-svg" label="" /></a>
          <NavLinks aktif="pack" />
        </div>
        <div className="kanan">
          <TombolTema />
          {!me && <TombolMasuk />}
          <div className="akun" ref={akunRef}>
            <button className="avatar" type="button" aria-haspopup="menu" aria-expanded={menu} aria-label="Akun" onClick={() => setMenu((m) => !m)}>
              {me?.foto
                ? <img src={me.foto} alt="" referrerPolicy="no-referrer" style={{ width: '100%', height: '100%', borderRadius: 999, objectFit: 'cover' }} />
                : huruf}
            </button>
            <div className={`menu${menu ? ' buka' : ''}`} role="menu">
              <div className="nama"><span className="mini">{huruf}</span><span>{namaAkun}</span></div>
              <hr />
              <button role="menuitem" type="button" onClick={keluar}><IkonKeluar />Keluar</button>
            </div>
          </div>
        </div>
      </nav>

      <main>
        <PilihVol vol={vol} onPilih={setVol} />
        {vol === '1' ? <ArsipVol1 me={me} onKembali={() => setVol('2')} /> : <>
        {me && data && (
          <PanelLangkah me={me} perkDomain={perkDomain} buka={buka} tutupAt={tutupAt} jamTutup={jamTutup}
            onKlaim={() => perkDomain && klaim(perkDomain)} onPilih={() => setDialog('domain')} sibuk={!!perkDomain && sibuk === perkDomain.slug} />
        )}
        {me && (
          <section className="sp-kartu" id="kartu" aria-label="Kartu anggota">
            <h2 className="blok-judul">Kartu anggota kamu</h2>
            <p className="blok-sub">Nomor join dan kotamu di peta. Simpan jadi gambar lalu bagikan ke sosmed, orang yang gabung lewat kamu tercatat di akunmu</p>
            <KartuAnggota />
            <a className="ka-ajak" href="/wall/?tampil=1">
              <span><b>Kamu sudah ada di Dinding Developer Indonesia</b><small>Tampilkan nama dan kotamu, titik kotamu ikut menyala di peta</small></span>
              <span className="tracker-pil">Buka Dinding</span>
            </a>
          </section>
        )}
        {!me && <div className="hero">
          <div className="lockup">
            <Logo className="logo-hero" />
            <h1>Starter Pack</h1>
            <span className="vol">Vol. 2 · Desember 2026</span>
          </div>
          <p className="lead">
            {data?.pack?.status === 'tutup'
              ? 'Vol. 2 sudah ditutup. Terima kasih sudah ikut. Vol. berikutnya diumumkan di sini.'
              : 'Perk dari produk lokal buat pembuat di Indonesia. Tiap akun dapat jatah 10 domain gratis sendiri. Masuk sekali, klaim semuanya.'}
          </p>
          {!me && (
            <>
              <div className="aksi">
                <TombolMasuk besar />
                <button className="why perluMasuk" type="button" onClick={() => setDialog('why')}>Kenapa?</button>
              </div>
              <MasukAkunLama />
            </>
          )}
        </div>}

        {!me && (
          data ? (
          <div className="grid">{data.perks.map(kartu)}{slotPartner(data.perks.length)}</div>
        ) : gagal ? (
          <div className="grid"><div className="kosong">Daftar perk gagal dimuat. Muat ulang halaman sebentar lagi.</div>{slotPartner(1)}</div>
        ) : (
          <div className="grid skeleton" aria-busy="true"><div className="card" /><div className="card" />{slotPartner(2)}</div>
        )
        )}

        {!me && data && (
          <section className="tambah-jatah" aria-label="Masuk dan kontribusi">
            <div className="kartu-tamu">
              <p className="label">Masuk, ikut kontribusi, kumpulkan perk</p>
              <p className="sub">Tiap kontribusi ke OpenIndo dicatat di akunmu. Hari ini hadiahnya domain. Saat Starter Pack dibuka lagi, perknya beda lagi dari produk lokal lain.</p>
              <TombolMasuk besar />
              <MasukAkunLama />
            </div>
            <KartuGithub />
          </section>
        )}

        {me && buka && (
          <div id="tambah" className="tambah-blok">
            <h2 className="blok-judul">Tambah jatah domain</h2>
            <p className="blok-sub">Tiap cara di bawah menambah jatah sampai {jamTutup()} WIB. Angka di kanan menunjukkan berapa domain yang kamu dapat.</p>
            <TrackerPerk versi={`${me.domain?.sisa_slot ?? ''}:${me.domain?.terpakai ?? ''}`} onKlaim={() => perkDomain && klaim(perkDomain)} />
            <section className="tambah-jatah" id="bagikan" aria-label="Bagikan">
              <KartuBagikan me={me} onBonus={muat} />
              <KartuGithub />
            </section>
          </div>
        )}


        {me && data && (
          <>
            <h2 className="blok-judul">Perk dari produk lokal</h2>
            <div className="grid">{data.perks.map(kartu)}{slotPartner(data.perks.length)}</div>
          </>
        )}

        {children}
        </>}
      </main>

      <footer>
        <span>OpenIndo Starter Pack · Vol. 2 · Desember 2026. Vol. 1 · Oktober 2026: <a href={utm('https://indo.domains/')}>domain gratis indo.domains</a></span>
        <nav><a href="/free/">Katalog</a><a href={utm('https://indo.domains/terms/')}>Ketentuan</a><a href={utm('https://indo.domains/privacy/')}>Privasi</a></nav>
      </footer>
      <div className="raksasa" aria-hidden="true"><Logo label="" /></div>

      <Overlay buka={dialog === 'why'} onTutup={() => setDialog(null)} labelId="whyJudul">
        <h2 id="whyJudul">Kenapa harus masuk?</h2>
        <p className="sub">Supaya satu orang satu jatah. Masuk dengan Google, perk masuk ke akun OpenIndo kamu. Sudah punya akun indo.domains? Masuk dengan email dan sandi yang biasa kamu pakai, jatah dan profilmu langsung jadi.</p>
      </Overlay>

      <Notif />
      <AjakGulir />
      <DialogDomain buka={dialog === 'domain'} onTutup={() => setDialog(null)} me={me} tutupAt={tutupAt} muatUlang={muat} aturan={perkDomain?.aturan} />

      <Overlay buka={dialog === 'kode'} onTutup={() => setDialog(null)} labelId="kodeJudul" dialogStyle={{ maxWidth: 440 }}>
        <h2 id="kodeJudul">Kode {perkKode?.brand}</h2>
        <p className="sub">{perkKode?.strip || ''}</p>
        <div className="isi">
          <div className="kode"><code className="kupon">{perkKode?.kode || '–'}</code><Salin teks={perkKode?.kode || ''} style={{ alignSelf: 'center' }} /></div>
          {perkKode?.url && <a className="btn btn-primary btn-lg" href={utm(perkKode.url)} target="_blank" rel="noopener" style={{ marginTop: 16, display: 'flex' }}>Pakai di situsnya</a>}
        </div>
      </Overlay>
    </>
  );
}
