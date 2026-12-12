import PETA from '@/lib/peta-titik.json';

// Posisi lintang/bujur ke koordinat grid peta (satu satuan = satu titik).
const xy = ([lat, lon]) => [(lon - PETA.lon0) / PETA.step, (PETA.lat1 - lat) / PETA.step];
const TITIK = PETA.titik.map(([k, r]) => `M${k} ${r}h0`).join('');

// Label untuk kota terbesar saja, dan dilewati kalau menabrak label yang sudah dipasang.
function label(diPeta) {
  const pasang = [];
  for (const k of diPeta) {
    if (pasang.length === 6) break;
    const [x, y] = xy(k.ll);
    const lebar = 2.2 + k.nama.length * 0.78;
    if (pasang.every((p) => x + lebar < p.x - 1 || x > p.x + p.lebar + 1 || Math.abs(y - p.y) > 2.6)) pasang.push({ k, x, y, lebar });
  }
  return pasang;
}

// Peta titik Indonesia. sorot = nama kota yang ditonjolkan (kota lain diredupkan kalau mode 'satu').
export default function PetaTitik({ kota, sorot = null, onPilih, satu = false, label: pakaiLabel = true }) {
  const diPeta = kota.filter((k) => k.ll);
  const maks = diPeta[0]?.n || 1;
  return (
    <svg className="dw-peta" viewBox={`-1 -1 ${PETA.cols + 1} ${PETA.rows + 1}`} role="img" aria-label="Peta sebaran developer di Indonesia">
      <path d={TITIK} className="dw-darat" />
      {[...diPeta].reverse().map((k) => {
        const [x, y] = xy(k.ll);
        const r = 0.45 + 1.1 * Math.sqrt(k.n / maks);
        const aktif = sorot === k.nama;
        return (
          <g key={k.nama} className={`dw-kota${aktif ? ' aktif' : ''}${satu && !aktif ? ' redup' : ''}`} onClick={onPilih ? () => onPilih(k.nama) : undefined}>
            <title>{`${k.nama}: ${k.n} developer`}</title>
            <circle cx={x} cy={y} r={r + 0.9} className="dw-cincin" />
            <circle cx={x} cy={y} r={r} className="dw-titik" />
          </g>
        );
      })}
      {pakaiLabel && (satu ? label(diPeta.filter((k) => k.nama === sorot)) : label(diPeta)).map(({ k, x, y }) => <text key={k.nama} x={x + 2.2} y={y + 0.5} className="dw-label">{k.nama}</text>)}
    </svg>
  );
}

