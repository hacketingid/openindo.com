import './globals.css';

export const metadata = {
  metadataBase: new URL('https://openindo.com'),
  title: 'OpenIndo Starter Pack · Alat dan layanan buat pembuat di Indonesia',
  description: 'OpenIndo Starter Pack Vol. 1: perk gratis dan potongan harga dari produk lokal buat pembuat di Indonesia.',
  icons: { icon: { url: '/aset/openindo-favicon.svg', type: 'image/svg+xml' } },
  openGraph: { siteName: 'OpenIndo', locale: 'id_ID', type: 'website' },
};

export const viewport = { width: 'device-width', initialScale: 1 };

// Tema dipasang sebelum halaman tampil (tanpa kedip). Pilihan disimpan di cookie oi_tema
// berdomain .openindo.com, jadi sama dengan halaman masuk auth.openindo.com.
const SKRIP_TEMA = `(function(){try{var m=document.cookie.match(/(?:^|; )oi_tema=(terang|gelap)/);var t=m?m[1]:localStorage.getItem('oi-tema');if(t!=='terang'&&t!=='gelap')t=matchMedia('(prefers-color-scheme: light)').matches?'terang':'gelap';document.documentElement.dataset.tema=t}catch(e){}})()`;

export default function RootLayout({ children }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SKRIP_TEMA }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
