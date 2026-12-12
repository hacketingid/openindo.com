import { loadCatalog } from '@/lib/catalog.mjs';

export const dynamic = 'force-static';

export default function sitemap() {
  const { categories, items } = loadCatalog();
  const base = 'https://openindo.com';
  const kat = categories.filter((c) => items.some((i) => i.category === c.slug));
  return [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/free/`, changeFrequency: 'weekly', priority: 0.9 },
    ...kat.map((c) => ({ url: `${base}/free/${c.slug}/`, changeFrequency: 'weekly', priority: 0.7 })),
  ];
}
