import { LogoSymbol } from '@/components/Logo';
import SiteNav, { SiteFooter } from '@/components/SiteNav';
import OpenSource from '@/components/OpenSource';
import { loadOpenSource, TOPIK } from '@/lib/open-source.mjs';

export const metadata = {
  title: 'Open source buatan developer Indonesia · OpenIndo',
  description: 'Library, alat, dan data terbuka buatan developer Indonesia. Tambah repo lewat pull request, dapat domain gratis.',
  alternates: { canonical: '/open-source/' },
};

export default function Halaman() {
  const { proyek } = loadOpenSource();
  return (
    <>
      <LogoSymbol />
      <SiteNav aktif="os" />
      <main className="kat">
        <header className="kat-hero">
          <h1>Open source buatan developer Indonesia</h1>
          <p className="kat-lead">
            Library, alat, dan data terbuka yang dibuat dan dirawat orang Indonesia. Tambah repo lewat pull request, yang diterima dapat satu domain .my.id, .web.id, atau .biz.id
          </p>
        </header>
        <p className="os-masuk">Belum punya akun? <a href="/">Masuk di Starter Pack</a> untuk dapat kode ajakan, tulis kodenya di kontribusimu supaya tercatat dan dapat perk.</p>
        <OpenSource proyek={proyek} topik={TOPIK} />
      </main>
      <SiteFooter />
    </>
  );
}
