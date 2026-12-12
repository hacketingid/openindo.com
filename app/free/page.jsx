import HalamanKatalog from '@/components/HalamanKatalog';

export const metadata = {
  title: 'Katalog sumber daya developer · OpenIndo',
  description: 'Free tier, kredit, dan alat terbuka untuk developer di Indonesia, dikurasi komunitas dan dicek dari sumber resmi.',
  alternates: { canonical: '/free/' },
};

export default function Halaman() {
  return <HalamanKatalog />;
}
