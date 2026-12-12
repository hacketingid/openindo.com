import { notFound } from 'next/navigation';
import HalamanKatalog from '@/components/HalamanKatalog';
import { loadCatalog } from '@/lib/catalog.mjs';

export const dynamicParams = false;

export function generateStaticParams() {
  const { categories, items } = loadCatalog();
  return categories.filter((c) => items.some((i) => i.category === c.slug)).map((c) => ({ category: c.slug }));
}

export function generateMetadata({ params }) {
  const c = loadCatalog().categories.find((x) => x.slug === params.category);
  if (!c) return {};
  return { title: `${c.label} gratis untuk developer · OpenIndo`, description: c.desc, alternates: { canonical: `/free/${c.slug}/` } };
}

export default function Halaman({ params }) {
  if (!loadCatalog().categories.some((c) => c.slug === params.category)) notFound();
  return <HalamanKatalog category={params.category} />;
}
