import { LogoSymbol } from '@/components/Logo';
import SiteNav, { SiteFooter } from '@/components/SiteNav';
import DomainPremium from '@/components/DomainPremium';

export const metadata = {
  title: 'Domain premium khusus anggota · OpenIndo',
  description: 'Nama pendek .my.id, .web.id, dan .biz.id dari koleksi pulaudomain. Anggota OpenIndo cukup bayar Rp15.000 per nama.',
  alternates: { canonical: '/premium/' },
};

export default function Halaman() {
  return (
    <>
      <LogoSymbol />
      <SiteNav aktif="premium" />
      <main className="kat">
        <DomainPremium />
      </main>
      <SiteFooter />
    </>
  );
}
