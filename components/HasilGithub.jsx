'use client';
import { useEffect, useState } from 'react';

const PESAN = {
  belum_siap: ['Sambungkan GitHub belum dibuka', 'Fitur ini sedang disiapkan. Coba lagi sebentar lagi'],
  bukan_anggota: ['Klaim Starter Pack dulu', 'Sambungkan GitHub khusus anggota Starter Pack. Klaim dulu, lalu sambungkan lagi'],
  kedaluwarsa: ['Waktunya habis', 'Halaman izin GitHub terlalu lama dibiarkan. Ulangi sekali lagi'],
  sesi_beda: ['Akun berganti di tengah jalan', 'Masuk dengan akun yang sama, lalu ulangi sekali lagi'],
  dibatalkan: ['Dibatalkan', 'Kamu belum memberi izin di GitHub. Profilmu tidak berubah'],
  dipakai_akun_lain: ['GitHub ini sudah dipakai', 'Akun GitHub ini sudah tersambung ke akun OpenIndo lain'],
  gagal: ['GitHub belum bisa disambungkan', 'Ada kendala teknis. Coba lagi sebentar lagi'],
};

const BONUS = {
  syarat: 'Bonus domain khusus akun GitHub berumur lebih dari 30 hari dengan minimal satu repo publik. Profilmu tetap terverifikasi',
  sudah: 'Bonus Dinding sudah pernah kamu terima',
  tutup: 'Masa bonus sudah lewat. Profilmu tetap terverifikasi',
  tidak: '',
};

export default function HasilGithub() {
  const [q, setQ] = useState(null);
  useEffect(() => { setQ(Object.fromEntries(new URLSearchParams(window.location.search))); }, []);
  if (!q) return null;
  if (q.hasil === 'ok' && /^[a-z0-9-]{1,39}$/.test(q.login || '')) {
    const n = Number(q.bonus);
    return (
      <section className="pf-ajak gh-hasil">
        <div>
          <h2>GitHub tersambung, @{q.login}</h2>
          <p>{n > 0 ? `Profilmu sudah terverifikasi dan kamu dapat bonus ${n} domain gratis. Pilih domainnya di Starter Pack` : `Profilmu sudah terverifikasi. ${BONUS[q.bonus] || ''}`}</p>
        </div>
        <div className="gh-aksi">
          <a className="btn btn-primary" href={`/@${q.login}/`}>Lihat profilku</a>
          {n > 0 && <a className="btn btn-outline" href="/">Pilih domain</a>}
        </div>
      </section>
    );
  }
  const [judul, isi] = PESAN[q.hasil] || PESAN.gagal;
  return (
    <section className="pf-ajak gh-hasil">
      <div><h2>{judul}</h2><p>{isi}</p></div>
      <div className="gh-aksi">
        {q.hasil === 'bukan_anggota' ? <a className="btn btn-primary" href="/">Buka Starter Pack</a>
          : <a className="btn btn-primary" href="/api/openindo/github/start">Ulangi</a>}
        <a className="btn btn-outline" href="/wall/">Buka Dinding</a>
      </div>
    </section>
  );
}
