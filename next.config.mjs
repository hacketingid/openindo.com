// Situs statis: `next build` menghasilkan out/.
// Jalur /api/* dilayani backend terpisah di domain yang sama.
export default {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
};
