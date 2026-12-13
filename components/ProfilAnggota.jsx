'use client';
import { useEffect, useState } from 'react';
import SalinTautan from './SalinTautan';
import Verifikasi from './Verifikasi';

const tgl = (ms, panjang) => new Date(ms).toLocaleDateString('id-ID', { day: 'numeric', month: panjang ? 'long' : 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });

function ambilPid() {
  const m = window.location.pathname.match(/^\/m\/([a-z0-9]{10})\/?$/);
  if (m) return m[1];
  const q = new URLSearchParams(window.location.search).get('id');
  return q && /^[a-z0-9]{10}$/.test(q) ? q : null;
}

export default function ProfilAnggota({ github = {} }) {
  const [st, setSt] = useState({ muat: true });
  useEffect(() => {
    const pid = ambilPid();
    if (!pid) { setSt({ tidakAda: true }); return; }
    fetch(`/api/openindo/anggota/${pid}`, { credentials: 'include' })
      .then((r) => (r.status === 404 ? { tidakAda: true } : r.ok ? r.json().then((d) => ({ d, pid })) : Promise.reject(r.status)))
      .then(setSt)
      .catch(() => setSt({ gagal: true }));
  }, []);

  if (st.muat) return <section className="pf-atas pm-muat" aria-busy="true"><div className="pf-orang"><span className="pf-foto" /></div></section>;
  if (st.tidakAda || st.gagal) {
    return (
      <section className="pf-ajak pm-hilang">
        <div>
          <h2>{st.gagal ? 'Profil belum bisa dimuat' : 'Profil tidak ditemukan'}</h2>
          <p>{st.gagal ? 'Coba muat ulang halaman sebentar lagi' : 'Alamatnya mungkin salah ketik, atau anggota ini sudah menutup akunnya'}</p>
        </div>
        <a className="btn btn-outline" href="/wall/">Buka Dinding</a>
      </section>
    );
  }
  const { d, pid } = st;
  const judul = d.nama || d.panggilan || 'Anggota Starter Pack';
  const ghUser = d.kode ? github[d.kode] : null;
  return (
    <>
      <section className="pm-atas">
        <span className={`pm-petak dw-w${d.nomor % 8}`}><span className="dw-inisial">{d.inisial}</span></span>
        <div>
          <h1>{judul}</h1>
          <p className="pf-sub mono">{d.kota ? `${d.kota} · ` : ''}Anggota Starter Pack sejak {tgl(d.sejak, true)}</p>
          <Verifikasi google={d.google} github={!!ghUser} githubUser={ghUser} aksiGithub={d.milikmu ? '/wall/#tambah' : null} />
          <div className="pf-aksi">
            <SalinTautan url={`https://openindo.com/m/${pid}/`} />
            {d.milikmu
              ? <a className="btn btn-primary" href="/wall/?tampil=1">{d.nama ? 'Ubah nama dan kota' : 'Tampilkan namaku'}</a>
              : <a className="btn btn-primary" href="/">Gabung Starter Pack</a>}
          </div>
        </div>
      </section>

      {d.milikmu && !ghUser && (
        <section className="pf-ajak pm-klaim">
          <div>
            <h2>Klaim username kamu</h2>
            <p>Sekarang profilmu pakai alamat acak. Tambah namamu lewat pull request pertamamu di GitHub, alamatnya jadi openindo.com/@username dan tampil dengan foto GitHub</p>
          </div>
          <a className="btn btn-outline" href="/wall/#tambah">Klaim lewat GitHub</a>
        </section>
      )}

      <section className="pf-klaim">
        <h2>Perk yang sudah diklaim</h2>
        {d.perk.length ? (
          <ul>
            {d.perk.map((k) => (
              <li key={k.nama + k.at}>
                <span className="pf-logo">{k.logo ? <img src={k.logo} alt="" /> : null}</span>
                <span className="pf-perk">{k.nama}</span>
                <span className="pf-tgl mono">{tgl(k.at)}</span>
              </li>
            ))}
          </ul>
        ) : <p className="pf-kosong">Belum ada perk yang diklaim</p>}
      </section>

      <section className="pf-sekota">
        <a className="pm-balik" href="/wall/">Lihat semua anggota di Dinding</a>
      </section>
    </>
  );
}
