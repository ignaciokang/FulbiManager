import { useId } from 'react';
import type { NombreStat } from '../../engine/tipos';

// Gráfico de telaraña del jugador: cada eje junta varias stats, para ver de un vistazo si es ofensivo, defensivo, veloz, etc.
interface Eje { nombre: string; perfil: string; stats: NombreStat[] }

const EJES_CAMPO: Eje[] = [
  { nombre: 'Ritmo', perfil: 'Veloz', stats: ['velocidad', 'agilidad'] },
  { nombre: 'Físico', perfil: 'Fuerte', stats: ['fuerza', 'resistencia', 'garra'] },
  { nombre: 'Defensa', perfil: 'Defensivo', stats: ['marcaje', 'barrida', 'anticipacion'] },
  { nombre: 'Creación', perfil: 'Creativo', stats: ['paseCorto', 'paseLargo', 'inteligencia'] },
  { nombre: 'Técnica', perfil: 'Técnico', stats: ['gambeta', 'control', 'tecnica'] },
  { nombre: 'Remate', perfil: 'Ofensivo', stats: ['remate', 'tiroLargo', 'posicionamiento'] },
  { nombre: 'Aéreo', perfil: 'Aéreo', stats: ['cabezazo', 'salto'] },
];
const EJES_ARQUERO: Eje[] = [
  { nombre: 'Reflejos', perfil: 'Reflejos', stats: ['reflejos'] },
  { nombre: 'Atajada', perfil: 'Seguro', stats: ['atajada'] },
  { nombre: 'Centros', perfil: 'Dominante', stats: ['corteCentros', 'comando'] },
  { nombre: 'Achique', perfil: 'Achicador', stats: ['achique'] },
  { nombre: 'Penales', perfil: 'Atajapenales', stats: ['atajapenales'] },
  { nombre: 'Pies', perfil: 'Con los pies', stats: ['juegoConPies'] },
  { nombre: 'Físico', perfil: 'Físico', stats: ['fuerza', 'agilidad', 'salto'] },
];

interface Props {
  valor: (s: NombreStat) => number; // valor efectivo de cada stat (con badges)
  arquero?: boolean;
  tam?: number;
  color?: string;
}

export function RadarJugador({ valor, arquero = false, tam = 190, color = '#3ddc84' }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const ejes = arquero ? EJES_ARQUERO : EJES_CAMPO;
  const n = ejes.length;
  const R = tam / 2 - 30; // radio del anillo exterior (deja lugar a las etiquetas)
  const c = tam / 2;
  const punto = (i: number, r: number): [number, number] => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [c + r * Math.cos(a), c + r * Math.sin(a)];
  };
  const prom = ejes.map((e) => e.stats.reduce((t, s) => t + valor(s), 0) / e.stats.length);
  // la escala va de 20 (centro) a 100 (borde): así las diferencias se notan
  const MIN = 20, MAX = 100;
  const largo = (v: number) => (Math.max(MIN, Math.min(MAX, v)) - MIN) / (MAX - MIN);
  const poli = (f: (i: number) => number) => ejes.map((_, i) => punto(i, R * f(i)).map((x) => x.toFixed(1)).join(',')).join(' ');
  // el perfil son los dos ejes más altos, si se destacan del promedio
  const orden = prom.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
  const media = prom.reduce((t, v) => t + v, 0) / n;
  const perfil = orden.slice(0, 2).filter((o, k) => o.v >= media + (k === 0 ? 3 : 5)).map((o) => ejes[o.i].perfil);
  return (
    <div style={{ flex: '0 0 auto', textAlign: 'center' }} title="Promedio de las stats de cada grupo (el centro es 20 y el borde 100)">
      <svg width={tam + 56} height={tam} viewBox={`-28 0 ${tam + 56} ${tam}`} role="img" aria-label="Perfil del jugador">
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <polygon key={f} points={poli(() => f)} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={f === 1 ? 1.2 : 0.8} />
        ))}
        {ejes.map((_, i) => {
          const [x, y] = punto(i, R);
          return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="rgba(255,255,255,0.18)" />;
        })}
        <polygon points={poli((i) => largo(prom[i]))} fill={color} fillOpacity={0.3} stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
        {ejes.map((e, i) => {
          const [x, y] = punto(i, R * largo(prom[i]));
          return <circle key={`p${i}`} cx={x} cy={y} r={2.4} fill={color} />;
        })}
        {ejes.map((e, i) => {
          const [x, y] = punto(i, R + 14);
          const ancla = Math.abs(x - c) < 4 ? 'middle' : x < c ? 'end' : 'start';
          return (
            <text key={`t${i}`} x={x} y={y} textAnchor={ancla} dominantBaseline="middle" fontSize={10} fill="var(--suave, #9ca3af)">
              {e.nombre}
              <title>{`${e.nombre}: ${Math.round(prom[i])}`}</title>
            </text>
          );
        })}
      </svg>
      <div style={{ fontSize: 11, color: 'var(--suave)', marginTop: -4 }} id={`${id}perfil`}>
        {perfil.length ? <>Perfil: <b style={{ color: 'var(--texto)' }}>{perfil.join(' · ')}</b></> : <>Perfil: <b style={{ color: 'var(--texto)' }}>Equilibrado</b></>}
      </div>
    </div>
  );
}
