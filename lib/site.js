// Repo publik katalog. Tautan GitHub baru tampil kalau NEXT_PUBLIC_REPO_PUBLIC=1 saat build.
export const REPO = 'https://github.com/openindo/openindo.com';
export const REPO_PUBLIC = process.env.NEXT_PUBLIC_REPO_PUBLIC === '1';

/** Tautan keluar dari openindo.com membawa utm_source=openindo (kecuali sudah ada). */
export function utm(u) {
  try { const x = new URL(u); if (!x.searchParams.has('utm_source')) x.searchParams.set('utm_source', 'openindo'); return x.toString(); } catch { return u; }
}
