import { useId } from 'react';
import type { ConfigCamiseta, ConfigEscudo } from '../club';
import { configDeSemilla, srcCara } from '../caras';
import { Jersey } from './Camiseta';
import { Tatuaje, type ConfigTatuajes } from './Tatuajes';
import { Botin, type ModeloBotin } from './Botines';
import { Media, Pantalon, colorDorsal } from './Uniforme';

// Luminosidad aproximada (0-255) de un color #rrggbb
function brillo(hex: string): number {
  const h = hex.replace('#', '');
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

export interface ConfigGuantes { color: string; puno: string }
const PALETAS_GUANTES: ConfigGuantes[] = [
  { color: '#22c55e', puno: '#111827' }, { color: '#f97316', puno: '#ffffff' }, { color: '#facc15', puno: '#111827' },
  { color: '#38bdf8', puno: '#ffffff' }, { color: '#ef4444', puno: '#111827' }, { color: '#e5e7eb', puno: '#2563eb' }, { color: '#a855f7', puno: '#f5d90a' },
];
// Mientras no se guarden por jugador, cada arquero recibe siempre los mismos según su semilla
export function guantesDeSemilla(seed: number): ConfigGuantes {
  return PALETAS_GUANTES[(Math.imul(seed + 3, 2246822519) >>> 0) % PALETAS_GUANTES.length];
}

interface Props {
  seed: number; // misma semilla que la cara
  camiseta: ConfigCamiseta;
  escudo: ConfigEscudo;
  nombre: string;
  dorsal?: number;
  tatuajes?: ConfigTatuajes;
  mediasLargas?: boolean;
  guantes?: ConfigGuantes; // si viene, el jugador lleva guantes (arqueros)
  botin?: { modelo: ModeloBotin; colores: string[] };
  alto?: number; // en píxeles; el ancho sale de la proporción
}

// Jugador de cuerpo completo: cara, camiseta del club, pantalón, medias y botines.
export function CuerpoJugador({ seed, camiseta, escudo, nombre, dorsal, botin, tatuajes, guantes, mediasLargas = true, alto = 300 }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const piel = `#${configDeSemilla(seed).piel}`;
  const sombra = 'rgba(0,0,0,0.18)';
  const contorno = 'rgba(0,0,0,0.35)';
  const inicial = nombre.trim().charAt(0).toUpperCase() || '?';
  const clipCuerpo = `cc${id}`;
  const clipCara = `cr${id}`;
  // El brazo cuelga recto, pegado al torso, debajo de la manga (que cuelga igual)
  const brazo = (xc: number) => (
    <g>
      <path d={`M${xc - 8} 134 Q${xc - 8} 128 ${xc} 128 Q${xc + 8} 128 ${xc + 8} 134 L${xc + 9} 236 Q${xc} 241 ${xc - 9} 236 Z`} fill={piel} />
      <ellipse cx={xc} cy={247} rx={9.5} ry={11} fill={piel} />
      <path d={`M${xc - 9} 212 Q${xc} 216 ${xc + 9} 212 V220 Q${xc} 224 ${xc - 9} 220 Z`} fill="rgba(0,0,0,0.07)" />
    </g>
  );
  // Guante de arquero sobre la mano: muñequera, palma con dedos y pulgar hacia adentro
  const guante = (xc: number) => {
    if (!guantes) return null;
    const dir = xc < 100 ? 1 : -1;
    return (
      <g stroke="rgba(0,0,0,0.35)" strokeWidth={0.8}>
        <ellipse cx={xc + dir * 9} cy={250} rx={3.6} ry={6} fill={guantes.color} transform={`rotate(${dir * -18} ${xc + dir * 9} 250)`} />
        <path d={`M${xc - 10} 244 Q${xc - 12} 263 ${xc - 6} 266 H${xc + 6} Q${xc + 12} 263 ${xc + 10} 244 Z`} fill={guantes.color} />
        <path d={`M${xc - 5.5} 256 V265 M${xc} 255 V266 M${xc + 5.5} 256 V265`} fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth={1} />
        <path d={`M${xc - 10} 248 H${xc + 10}`} fill="none" stroke="rgba(255,255,255,0.35)" />
        <rect x={xc - 10.5} y={234} width={21} height={11} rx={2.5} fill={guantes.puno} />
        <path d={`M${xc - 10} 239.5 H${xc + 10}`} fill="none" stroke="rgba(255,255,255,0.25)" />
      </g>
    );
  };
  const pierna = (x: number) => (
    <g>
      <rect x={x + 1} y={310} width={24} height={60} rx={10} fill={piel} />
      <Media camiseta={camiseta} x={x} uid={id} larga={mediasLargas} />
      <Botin modelo={botin?.modelo ?? 'clasico'} colores={botin?.colores ?? []} x={x} y={386} lado={x < 100 ? -1 : 1} uid={id} />
    </g>
  );
  return (
    <svg overflow="visible" viewBox="0 0 200 420" height={alto} width={(alto * 200) / 420} role="img" aria-label={`${nombre} con la camiseta del club`}>
      <defs>
        <clipPath id={`${clipCara}n`}>
          <rect x="44" y="0" width="112" height="150" />
        </clipPath>
        <clipPath id={clipCara}>
          <rect x="44" y="0" width="112" height="112" rx="30" />
        </clipPath>
      </defs>
      <ellipse cx="100" cy="410" rx="66" ry="6" fill="rgba(0,0,0,0.25)" />
      {pierna(60)}
      {pierna(114)}
      {brazo(46)}
      {tatuajes?.izq && <Tatuaje modelo={tatuajes.izq} xc={46} tinta={tatuajes.color ?? '#1f2233'} uid={id} numero={tatuajes.numero ?? dorsal} />}
      {guante(46)}
      {brazo(154)}
      {tatuajes?.der && <Tatuaje modelo={tatuajes.der} xc={154} tinta={tatuajes.color ?? '#1f2233'} uid={id} numero={tatuajes.numero ?? dorsal} />}
      {guante(154)}
      {/* cuello y pecho: vienen con la cabeza y quedan debajo de la camiseta */}
      <g transform="translate(100 109) scale(0.9) translate(-100 -112)" clipPath={`url(#${clipCara}n)`}>
        <image href={srcCara(seed, camiseta.colorPrincipal, 'cuello')} x={30} y={2} width={140} height={140} preserveAspectRatio="xMidYMid slice" />
      </g>
      {/* pantalón */}
      <Pantalon camiseta={camiseta} uid={id} contorno={contorno} />
      {dorsal !== undefined && (
        <text x={72} y={284} textAnchor="middle" fontSize={17} fontWeight={800} fill={colorDorsal(camiseta)} fontFamily="system-ui, sans-serif">
          {dorsal}
        </text>
      )}
      {/* camiseta */}
      <g transform="translate(10 92) scale(0.9 0.78)">
        <Jersey camiseta={camiseta} escudo={escudo} nombre={nombre} clip={clipCuerpo} piel={piel} forma="jugador" />
      </g>
      {/* cabeza */}
      <g transform="translate(100 109) scale(0.9) translate(-100 -112)"><g clipPath={`url(#${clipCara})`}>
        <image href={srcCara(seed, camiseta.colorPrincipal, 'cabeza')} x={30} y={2} width={140} height={140} preserveAspectRatio="xMidYMid slice" />
      </g></g>
    </svg>
  );
}
