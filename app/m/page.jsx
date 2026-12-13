// Profil anggota Starter Pack (13 Des 2026). Satu halaman statis; nginx menyajikannya di openindo.com/m/<id>/.
// Id acak 10 huruf, dipakai sampai anggota mengklaim username lewat GitHub (profil /@username).
import { LogoSymbol } from '@/components/Logo';
import SiteNav, { SiteFooter } from '@/components/SiteNav';
import ProfilAnggota from '@/components/ProfilAnggota';

export const metadata = {
  title: 'Anggota Starter Pack · Dinding Developer Indonesia · OpenIndo',
  description: 'Profil anggota OpenIndo Starter Pack di Dinding Developer Indonesia.',
  robots: { index: false },
};

export default function Halaman() {
  return (
    <>
      <LogoSymbol />
      <SiteNav aktif="wall" />
      <main className="kat pf">
        <ProfilAnggota />
      </main>
      <SiteFooter />
    </>
  );
}
