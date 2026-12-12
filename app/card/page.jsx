import { LogoSymbol } from '@/components/Logo';
import SiteNav, { SiteFooter } from '@/components/SiteNav';
import KartuAnggota from '@/components/KartuAnggota';

export const metadata = {
  title: 'Kartu anggota · OpenIndo',
  description: 'Kartu anggota OpenIndo dengan nomor join kamu. Bagikan ke Threads, X, atau Instagram.',
  alternates: { canonical: '/card/' },
};

export default function Halaman() {
  return (
    <>
      <LogoSymbol />
      <SiteNav aktif="card" />
      <main className="kat">
        <header className="kat-hero">
          <h1>Kartu anggota OpenIndo</h1>
          <p className="kat-lead">Nomor join kamu, kotamu di peta, dan logo OpenIndo dalam satu kartu. Simpan jadi gambar lalu bagikan.</p>
        </header>
        <KartuAnggota />
      </main>
      <SiteFooter />
    </>
  );
}
