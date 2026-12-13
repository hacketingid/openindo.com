// Profil developer di Dinding. Dibangun di /u/<user>/, disajikan nginx di openindo.com/@<user>.
import { notFound } from 'next/navigation';
import { LogoSymbol } from '@/components/Logo';
import SiteNav, { SiteFooter } from '@/components/SiteNav';
import PetaTitik from '@/components/PetaTitik';
import SalinTautan from '@/components/SalinTautan';
import KlaimProfil from '@/components/KlaimProfil';
import VerifikasiDev from '@/components/VerifikasiDev';
import { loadWall } from '@/lib/wall.mjs';

const tanggal = (iso) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
const awal = (s) => s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export function generateStaticParams() {
  return loadWall().orang.map((o) => ({ user: o.user }));
}

export function generateMetadata({ params }) {
  const o = loadWall().orang.find((x) => x.user === params.user);
  if (!o) return {};
  const judul = `${o.nama} (@${o.user}) · Dinding Developer Indonesia`;
  const desk = `${o.nama}, developer dari ${o.kota}, ada di Dinding Developer Indonesia OpenIndo.`;
  return {
    title: judul,
    description: desk,
    alternates: { canonical: `/@${o.user}` },
    openGraph: { title: judul, description: desk, url: `/@${o.user}`, type: 'profile', images: [o.foto ? `/avatars/${o.user}.png` : 'https://openindo.com/aset/og.png'] },
    twitter: { card: 'summary' },
  };
}

function Foto({ o, besar }) {
  return (
    <span className={besar ? 'pf-foto' : 'pf-kecil'}>
      {o.foto ? <img src={`/avatars/${o.user}.png`} alt="" /> : <span>{awal(o.nama)}</span>}
    </span>
  );
}

export default function Profil({ params }) {
  const { orang, kota } = loadWall();
  const o = orang.find((x) => x.user === params.user);
  if (!o) notFound();
  const k = kota.find((x) => x.nama === o.kota);
  const sekota = orang.filter((x) => x.kota === o.kota && x.user !== o.user);
  const peringkat = kota.findIndex((x) => x.nama === o.kota) + 1;
  return (
    <>
      <LogoSymbol />
      <SiteNav aktif="wall" />
      <main className="kat pf">
        <section className="pf-atas">
          <div className="pf-orang">
            <Foto o={o} besar />
            <h1>{o.nama}</h1>
            <p className="pf-sub mono">@{o.user} · {o.kota}</p>
            {o.sejak && <p className="pf-sejak">Gabung Dinding {tanggal(o.sejak)}</p>}
            <VerifikasiDev kode={o.kode} />
            <div className="pf-aksi">
              <a className="btn btn-primary" href={`https://github.com/${o.user}`} target="_blank" rel="noopener nofollow">Lihat di GitHub</a>
              <SalinTautan url={`https://openindo.com/@${o.user}`} />
            </div>
          </div>
          <figure className="pf-peta">
            <PetaTitik kota={kota} sorot={o.kota} satu />
            <figcaption>
              {k?.ll ? <span className="dw-tanda" /> : <span className="dw-tanda luar" />}
              {k?.n === 1 ? `Developer pertama dari ${o.kota} di Dinding` : `Satu dari ${k?.n} developer dari ${o.kota} di Dinding`}
              {kota.length > 1 && <span className="pf-rank mono">{o.kota} urutan {peringkat} dari {kota.length} kota</span>}
            </figcaption>
          </figure>
        </section>

        <KlaimProfil kode={o.kode} nama={o.nama.split(/\s+/)[0]} />

        <section className="pf-sekota">
          <h2>Developer lain dari {o.kota}</h2>
          {sekota.length ? (
            <ul>
              {sekota.slice(0, 24).map((x) => (
                <li key={x.user}><a href={`/@${x.user}`}><Foto o={x} /><span>{x.nama}</span></a></li>
              ))}
            </ul>
          ) : <p className="pf-kosong">Belum ada. Ajak teman developer dari {o.kota} supaya titiknya makin besar</p>}
        </section>

        <section className="pf-ajak">
          <div>
            <h2>Taruh namamu juga</h2>
            <p>Lewat pull request pertamamu, dapat satu domain .my.id, .web.id, atau .biz.id gratis</p>
          </div>
          <a className="btn btn-outline" href="/wall/">Buka Dinding</a>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
