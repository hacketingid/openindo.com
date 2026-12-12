import { loadCatalog } from '@/lib/catalog.mjs';
import { loadWall } from '@/lib/wall.mjs';

export const dynamic = 'force-static';

export default function sitemap() {
  const { categories, items } = loadCatalog();
  const base = 'https://openindo.com';
  const kat = categories.filter((c) => items.some((i) => i.category === c.slug));
  return [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/free/`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/wall/`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${base}/open-source/`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${base}/card/`, changeFrequency: 'weekly', priority: 0.6 },
    ...loadWall().orang.map((o) => ({ url: `${base}/@${o.user}`, changeFrequency: 'monthly', priority: 0.5 })),
    ...kat.map((c) => ({ url: `${base}/free/${c.slug}/`, changeFrequency: 'weekly', priority: 0.7 })),
  ];
}
