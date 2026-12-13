import { Logo } from './Logo';
import TombolTema from './TombolTema';
import { REPO, REPO_PUBLIC, utm } from '@/lib/site';

/** Nav untuk halaman tanpa sesi (katalog). Starter Pack punya nav sendiri dengan akun. */
export default function SiteNav({ aktif }) {
  return (
    <nav className="top">
      <div className="kiri-nav">
        <a className="merk" href="/" aria-label="OpenIndo"><Logo className="logo-svg" label="" /></a>
        <NavLinks aktif={aktif} />
      </div>
      <div className="kanan">
        {REPO_PUBLIC && <a className="btn btn-outline btn-sm" href={REPO} target="_blank" rel="noopener">GitHub</a>}
        <TombolTema />
      </div>
    </nav>
  );
}

export function NavLinks({ aktif }) {
  return (
    <div className="nav-link">
      <a href="/free/" aria-current={aktif === 'free' ? 'page' : undefined}>Katalog</a>
      <a href="/" aria-current={aktif === 'pack' ? 'page' : undefined}>Starter Pack</a>
      <a href="/wall/" aria-current={aktif === 'wall' ? 'page' : undefined}>Dinding</a>
      <a href="/open-source/" aria-current={aktif === 'os' ? 'page' : undefined}>Open Source</a>
      <a href="/premium/" aria-current={aktif === 'premium' ? 'page' : undefined}>Premium</a>
      <a href="/card/" aria-current={aktif === 'card' ? 'page' : undefined}>Kartu</a>
    </div>
  );
}

export function SiteFooter() {
  return (
    <>
      <footer>
        <span>OpenIndo · Sumber daya untuk developer di Indonesia</span>
        <nav>
          <a href="/free/">Katalog</a>
          {REPO_PUBLIC && <a href={REPO} target="_blank" rel="noopener">GitHub</a>}
          <a href={utm('https://indo.domains/terms/')}>Ketentuan</a>
          <a href={utm('https://indo.domains/privacy/')}>Privasi</a>
        </nav>
      </footer>
      <div className="raksasa" aria-hidden="true"><Logo label="" /></div>
    </>
  );
}
