import type { ReactElement } from 'react';
import { PARAMS_CAPA, type CapaEscudo, type FiguraCapa } from '../club';

const rad = (g: number) => (g * Math.PI) / 180;
const val = (v: number | undefined, def: number) => (typeof v === 'number' ? v : def);

function figura(f: FiguraCapa, x: number, y: number, p: number, color: string, i: number, j: number): ReactElement | null {
  const k = `${i}_${j}`;
  switch (f) {
    case 'circulos': return <circle key={k} cx={x} cy={y} r={p * 0.24} fill="none" stroke={color} strokeWidth={Math.max(1.2, p * 0.07)} />;
    case 'puntos': return <circle key={k} cx={x} cy={y} r={p * 0.15} fill={color} />;
    case 'rombos': { const r = p * 0.34; return <polygon key={k} points={`${x},${y - r} ${x + r * 0.78},${y} ${x},${y + r} ${x - r * 0.78},${y}`} fill={color} />; }
    case 'estrellas': return <polygon key={k} points="0,-8 2.4,-2.6 8,-2.5 3.6,1 5,6.6 0,3.4 -5,6.6 -3.6,1 -8,-2.5 -2.4,-2.6" transform={`translate(${x} ${y}) scale(${p / 24})`} fill={color} />;
    case 'cruces': { const r = p * 0.26, t = p * 0.09; return <path key={k} d={`M${x - r} ${y} H${x + r} M${x} ${y - r} V${y + r}`} stroke={color} strokeWidth={t * 2} fill="none" />; }
    case 'ajedrez': return (i + j) % 2 === 0 ? <rect key={k} x={x - p / 2} y={y - p / 2} width={p} height={p} fill={color} /> : null;
    case 'panal': { const r = p * 0.36; const pts = Array.from({ length: 6 }, (_, n) => `${x + r * Math.cos(rad(60 * n + 30))},${y + r * Math.sin(rad(60 * n + 30))}`).join(' '); return <polygon key={k} points={pts} fill="none" stroke={color} strokeWidth={Math.max(1.2, p * 0.08)} />; }
    case 'escamas': return <path key={k} d={`M${x - p / 2} ${y} a${p / 2} ${p / 2} 0 0 0 ${p} 0`} fill="none" stroke={color} strokeWidth={Math.max(1.2, p * 0.1)} />;
    default: return null;
  }
}

export function CapaDiseno({ capa, forma }: { capa: CapaEscudo; forma: string }): ReactElement | null {
  const m = PARAMS_CAPA[capa.tipo];
  if (!m) return null;
  const { color } = capa;
  const n = Math.round(val(capa.cantidad, m.cantidad?.[3] ?? 1));
  const g = val(capa.grosor, m.grosor?.[3] ?? 10);
  const a = val(capa.angulo, m.angulo?.[3] ?? 0);
  const pos = val(capa.posicion, 0);
  switch (capa.tipo) {
    case 'rayas': {
      const paso = 100 / n;
      const w = Math.min(g, paso);
      const ini = -Math.ceil(60 / paso);
      return (
        <g fill={color} transform={`rotate(${a} 50 60) translate(${pos} 0)`}>
          {Array.from({ length: n + 2 * Math.ceil(60 / paso) }, (_, i) => <rect key={i} x={(ini + i + 0.5) * paso - w / 2} y={-100} width={w} height={300} />)}
        </g>
      );
    }
    case 'mitad':
      return <g transform={`rotate(${a} 50 60)`}><rect x={50 + pos} y={-100} width={220} height={300} fill={color} /></g>;
    case 'cuarteles':
      return <g fill={color} transform={`rotate(${a} 50 60)`}><rect x={-100} y={-100} width={150} height={160} /><rect x={50} y={60} width={150} height={160} /></g>;
    case 'cruz':
      return (
        <g fill={color} transform={`rotate(${a} 50 60)`}>
          <rect x={50 + pos - g / 2} y={-100} width={g} height={300} />
          <rect x={-100} y={60 - g / 2} width={300} height={g} />
        </g>
      );
    case 'chevron':
      return (
        <g fill={color}>
          {Array.from({ length: n }, (_, i) => {
            const y0 = 46 + pos + i * g * 1.5;
            return <polygon key={i} points={`-5,${y0} 50,${y0 + 34} 105,${y0} 105,${y0 + g} 50,${y0 + 34 + g} -5,${y0 + g}`} />;
          })}
        </g>
      );
    case 'jefe':
      return <rect x={-5} y={-10} width={110} height={g + 10} fill={color} />;
    case 'pila':
      return <polygon points={`-5,-5 105,-5 50,${g * 2.4}`} fill={color} />;
    case 'bordura':
      return <path d={forma} fill="none" stroke={color} strokeWidth={g * 2} />;
    case 'figuras': {
      const k = val(capa.escala, 1);
      const p = 26 * k;
      const f = capa.figura ?? 'rombos';
      const cols = Math.ceil(170 / p), filas = Math.ceil(190 / p);
      const out: (ReactElement | null)[] = [];
      for (let j = 0; j < filas; j++) {
        for (let i = 0; i < cols; i++) {
          const desfase = f === 'ajedrez' ? 0 : (j % 2) * (p / 2);
          out.push(figura(f, -35 + i * p + desfase, -30 + j * (f === 'panal' ? p * 0.86 : p), p, color, i, j));
        }
      }
      return <g transform={`rotate(${a} 50 60)`}>{out}</g>;
    }
    case 'concentricos':
      return (
        <g fill="none" stroke={color} strokeWidth={g}>
          {Array.from({ length: n }, (_, i) => <circle key={i} cx={50 + pos} cy={60} r={Math.max(g, 50 - (i * 48) / Math.max(n, 1) - 4)} />)}
          <circle cx={50 + pos} cy={60} r={Math.max(2, 50 - (n * 48) / Math.max(n, 1) + 4)} fill={color} stroke="none" />
        </g>
      );
    case 'rayos': {
      const total = Math.max(4, n);
      return (
        <g fill={color}>
          {Array.from({ length: total }, (_, i) => {
            const a1 = rad(a + (i * 360) / total);
            const a2 = rad(a + (i * 360) / total + 180 / total);
            return <polygon key={i} points={`50,60 ${50 + 160 * Math.cos(a1)},${60 + 160 * Math.sin(a1)} ${50 + 160 * Math.cos(a2)},${60 + 160 * Math.sin(a2)}`} />;
          })}
        </g>
      );
    }
    case 'olas':
      return (
        <g fill="none" stroke={color} strokeWidth={g}>
          {Array.from({ length: n }, (_, i) => {
            const y = 60 + pos + (i - (n - 1) / 2) * g * 1.9;
            return <path key={i} d={`M-12.5 ${y} Q0 ${y - 10} 12.5 ${y} T37.5 ${y} T62.5 ${y} T87.5 ${y} T112.5 ${y}`} />;
          })}
        </g>
      );
    case 'sierra': {
      const alto = g;
      const pts = [`-5,-10`, `-5,${alto * 0.6}`];
      for (let i = 0; i < n; i++) pts.push(`${(i + 0.5) * (100 / n)},${alto * 1.7}`, `${(i + 1) * (100 / n)},${alto * 0.6}`);
      pts.push('105,-10');
      return <polygon points={pts.join(' ')} fill={color} />;
    }
    case 'degradado':
      return (
        <g fill={color} transform={`rotate(${a - 90} 50 60)`}>
          {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-60} y={-40 + i * 13} width={220} height={13.6} opacity={(i + 1) / 16} />)}
        </g>
      );
    default:
      return null;
  }
}
