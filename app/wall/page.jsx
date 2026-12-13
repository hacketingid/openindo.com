import { LogoSymbol } from '@/components/Logo';
import SiteNav, { SiteFooter } from '@/components/SiteNav';
import Wall from '@/components/Wall';
import AjakGulir from '@/components/AjakGulir';
import { loadWall } from '@/lib/wall.mjs';

export const metadata = {
  title: 'Dinding Developer Indonesia · OpenIndo',
  description: 'Tambah namamu lewat pull request pertamamu, dapat perk dari OpenIndo. Kota mana paling banyak developernya?',
  alternates: { canonical: '/wall/' },
};

export default function Halaman() {
  const { orang, kota } = loadWall();
  return (
    <>
      <LogoSymbol />
      <SiteNav aktif="wall" />
      <main className="kat">
        <header className="kat-hero">
          <h1>Dinding Developer Indonesia</h1>
          <p className="kat-lead">
            Semua anggota Starter Pack otomatis punya petak di sini. Makin banyak yang tampil, makin terang peta developer Indonesia
          </p>
        </header>
        <ol className="dw-cara" aria-label="Cara tampil di Dinding">
          <li><b>Klaim Starter Pack</b><span>Petakmu langsung muncul sebagai inisial berwarna, tanpa perlu apa-apa lagi</span><a href="/">Buka Starter Pack</a></li>
          <li><b>Tampilkan nama dan kota</b><span>Ganti inisial jadi namamu, titik kotamu ikut menyala di peta. Bisa disembunyikan kapan saja</span><a href="/wall/?tampil=1">Tampilkan namaku</a></li>
          <li><b>Sambungkan GitHub</b><span>Satu klik, petakmu langsung pakai foto GitHub dan profilmu jadi openindo.com/@username. Akun GitHub berumur lebih dari 30 hari dengan repo publik dapat bonus domain</span><a href="/api/openindo/github/start">Sambungkan GitHub</a></li>
        </ol>
        <Wall orang={orang} kota={kota} />
      </main>
      <AjakGulir />
      <SiteFooter />
    </>
  );
}
