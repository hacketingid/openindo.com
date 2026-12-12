import { LogoSymbol } from './Logo';
import SiteNav, { SiteFooter } from './SiteNav';
import Katalog from './Katalog';
import { TYPES, loadCatalog } from '@/lib/catalog.mjs';
import { REPO, REPO_PUBLIC } from '@/lib/site';

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const tgl = (s) => { const [y, m, d] = s.split('-').map(Number); return `${d} ${BULAN[m - 1]} ${y}`; };

export default function HalamanKatalog({ category }) {
  const { categories, items } = loadCatalog();
  const isi = categories.filter((c) => items.some((i) => i.category === c.slug));
  const kat = category ? categories.find((c) => c.slug === category) : null;
  const daftar = kat ? items.filter((i) => i.category === kat.slug) : items;
  const terakhir = items.reduce((m, i) => (i.checked > m ? i.checked : m), '');

  return (
    <>
      <LogoSymbol />
      <SiteNav aktif="free" />
      <main className="kat">
        <header className="kat-hero">
          {kat && <a className="kat-balik" href="/free/">Semua kategori</a>}
          <h1>{kat ? kat.label : 'Free tier dan kredit developer yang masih berlaku'}</h1>
          <p className="kat-lead">
            {kat ? kat.desc : 'Batas gratis tiap layanan, disalin dari halaman resminya dan diberi tanggal cek. Dirawat komunitas developer Indonesia.'}
          </p>
          <p className="kat-meta">
            <span>{daftar.length} layanan</span>
            {terakhir && <span>dicek {tgl(terakhir)}</span>}
            {REPO_PUBLIC && <a href={`${REPO}/blob/main/CONTRIBUTING.md`} target="_blank" rel="noopener">Tambah layanan</a>}
          </p>
        </header>
        <div className="kat-tata">
          <nav className="kat-sisi" aria-label="Kategori">
            <a href="/free/" aria-current={!kat ? 'page' : undefined}>Semua</a>
            {isi.map((c) => <a key={c.slug} href={`/free/${c.slug}/`} aria-current={kat?.slug === c.slug ? 'page' : undefined}>{c.label}</a>)}
          </nav>
          <section>
            <Katalog items={daftar} types={TYPES} kategori={kat ? null : isi.map(({ slug, label }) => ({ slug, label }))} />
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
