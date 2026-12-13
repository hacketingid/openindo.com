// Hasil Sambungkan GitHub (13 Des 2026). API mengarahkan ke sini dengan ?hasil=...&login=...&bonus=...
import { LogoSymbol } from '@/components/Logo';
import SiteNav, { SiteFooter } from '@/components/SiteNav';
import HasilGithub from '@/components/HasilGithub';

export const metadata = { title: 'Sambungkan GitHub · OpenIndo', robots: { index: false } };

export default function Halaman() {
  return (
    <>
      <LogoSymbol />
      <SiteNav aktif="wall" />
      <main className="kat pf">
        <HasilGithub />
      </main>
      <SiteFooter />
    </>
  );
}
