import { LogoSymbol } from '@/components/Logo';
import SiteNav, { SiteFooter } from '@/components/SiteNav';
import Wall from '@/components/Wall';
import { loadWall } from '@/lib/wall.mjs';

export const metadata = {
  title: 'Dinding Developer Indonesia · OpenIndo',
  description: 'Tambah namamu lewat pull request pertamamu, dapat domain gratis. Kota mana paling banyak developernya?',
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
            Taruh namamu lewat pull request pertamamu dan dapat satu domain .my.id, .web.id, atau .biz.id gratis. Tiap developer menyalakan titik kotanya di peta
          </p>
        </header>
        <Wall orang={orang} kota={kota} />
      </main>
      <SiteFooter />
    </>
  );
}
