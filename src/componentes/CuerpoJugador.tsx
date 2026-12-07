import { useId } from 'react';
import type { ConfigCamiseta, ConfigEscudo } from '../club';
import { configDeSemilla, corteLocalPelo, srcCara } from '../caras';
import { Jersey, type FormaTorso } from './Camiseta';
import { EscudoContenido, siglasDe } from './Escudo';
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
  pose?: NombrePose;
  angulos?: { izq: [number, number]; der: [number, number] }; // para animar: pisa a la pose
  mediasLargas?: boolean;
  guantes?: ConfigGuantes; // si viene, el jugador lleva guantes (arqueros)
  botin?: { modelo: ModeloBotin; colores: string[] };
  alto?: number; // en píxeles; el ancho sale de la proporción
  perfil?: PerfilCuerpo; // proporciones del cuerpo
}

// Jugador de cuerpo completo: cara, camiseta del club, pantalón, medias y botines.
const LARGO_PIERNAS = 1; // largo del pantalón (1 = original)
const ALTO_LIENZO = 432;

// Proporciones del cuerpo (para comparar distintos modelos)
export interface PerfilCuerpo {
  cabeza: number; // escala de la cabeza
  cuello: number; // ancho del cuello en unidades del lienzo (0 = el que trae la cara)
  torso: number; // ancho de camiseta y brazos (1 = normal)
  brazoAncho: number;
  brazoLargo: number; // 1 = normal
  medias: number; // largo de medias y botín (1 = normal)
  short: number; // ancho del pantalón (1 = ancho original)
  torsoForma?: FormaTorso; // silueta de la camiseta
}
export const PERFIL_ACTUAL: PerfilCuerpo = { cabeza: 0.84, cuello: 24, torso: 0.99, brazoAncho: 18, brazoLargo: 1.09, medias: 1.18, short: 0.84, torsoForma: 'recto' };

// Poses: ángulos (en grados, desde "colgando" hacia afuera) del brazo y del antebrazo de cada lado
export type NombrePose = 'relajado' | 'cruzados' | 'jarra' | 'juntas' | 'saludo' | 'cielo';
export const POSES: Record<NombrePose, { nombre: string; izq: [number, number]; der: [number, number] }> = {
  relajado: { nombre: 'Relajado', izq: [0, 0], der: [0, 0] },
  cruzados: { nombre: 'Brazos cruzados', izq: [-20, -108], der: [-20, -108] },
  jarra: { nombre: 'Manos en la cintura', izq: [42, -52], der: [42, -52] },
  juntas: { nombre: 'Manos juntas', izq: [0, -65], der: [0, -65] },
  saludo: { nombre: 'Saludo', izq: [0, 0], der: [35, 170] },
  cielo: { nombre: 'Apuntando al cielo', izq: [150, 175], der: [150, 175] },
};

export function CuerpoJugador({ seed, camiseta, escudo, nombre, dorsal, botin, tatuajes, guantes, mediasLargas = true, alto = 300, perfil: p = PERFIL_ACTUAL, pose = 'relajado', angulos }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const piel = `#${configDeSemilla(seed).piel}`;
  const sombra = 'rgba(0,0,0,0.18)';
  const contorno = 'rgba(0,0,0,0.35)';
  const inicial = nombre.trim().charAt(0).toUpperCase() || '?';
  const clipCuerpo = `cc${id}`;
  const clipCara = `cr${id}`;
  const clipPelo = `cp${id}`;
  const hw = p.brazoAncho / 2;
  const xBrazo = 49 * p.torso; // distancia del brazo al centro
  const anchoTorso = `translate(100 0) scale(${p.torso} 1) translate(-100 0)`;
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
  const rad = (g: number) => (g * Math.PI) / 180;
  // brazo articulado: hombro (xc,122) → codo → muñeca; la manga gira con el brazo
  const brazoPose = (lado: 'izq' | 'der', xc: number, parte: 'brazo' | 'antebrazo') => {
    const sg = lado === 'izq' ? -1 : 1;
    const [a1, a2] = (angulos ?? POSES[pose])[lado];
    const U = 60 * (p.brazoLargo / 1.09), F = 58 * (p.brazoLargo / 1.09);
    // el hombro es el centro de la parte alta de la manga (misma posición que en la camiseta)
    const px = lado === 'izq' ? 100 + (10 + 0.9 * 44 - 100) * p.torso : 100 - (10 + 0.9 * 44 - 100) * p.torso;
    const py = 118;
    const d1x = sg * Math.sin(rad(a1)), d1y = Math.cos(rad(a1));
    const ex = px + d1x * U, ey = py + d1y * U;
    const wx = ex + sg * Math.sin(rad(a2)) * F, wy = ey + Math.cos(rad(a2)) * F;
    const tat = tatuajes?.[lado];
    const tinta = tatuajes?.color ?? '#1f2233';
    const e0 = py + U; // altura del codo con el brazo colgando
    const escalaBrazo = `translate(0 128) scale(1 ${p.brazoLargo}) translate(0 -128)`;
    if (parte === 'brazo') {
      return (
        <g key={`b${lado}`}>
          <line x1={px + d1x * 10} y1={py + d1y * 10} x2={ex} y2={ey} stroke={piel} strokeWidth={p.brazoAncho} strokeLinecap="round" />
          {tat && (
            <g transform={`translate(${px} ${py}) rotate(${-sg * a1}) translate(${-xc} ${-py})`}>
              <clipPath id={`tu${id}${lado}`}><rect x={0} y={0} width={200} height={e0} /></clipPath>
              <g clipPath={`url(#tu${id}${lado})`}><g transform={escalaBrazo}><Tatuaje modelo={tat} xc={xc} tinta={tinta} uid={`${id}u`} numero={tatuajes?.numero ?? dorsal} /></g></g>
            </g>
          )}
          <g transform={`rotate(${-sg * a1} ${px} ${py})`}>
            <g transform={`${anchoTorso} translate(10 92) scale(0.9 0.78)`}>
              <Jersey camiseta={camiseta} escudo={escudo} nombre={nombre} clip={`${clipCuerpo}${lado}`} piel={piel} forma="jugador" torso={p.torsoForma ?? 'recto'} mangas={lado} sueltaT={Math.min(1, Math.abs(a1) / 25)} />
            </g>
          </g>
        </g>
      );
    }
    return (
      <g key={`f${lado}`}>
        <line x1={ex} y1={ey} x2={wx} y2={wy} stroke={piel} strokeWidth={p.brazoAncho} strokeLinecap="round" />
        <circle cx={ex} cy={ey} r={hw} fill={piel} />
        {tat && (
          <g transform={`translate(${ex} ${ey}) rotate(${-sg * a2}) translate(${-xc} ${-e0})`}>
            <clipPath id={`tl${id}${lado}`}><rect x={0} y={e0} width={200} height={300} /></clipPath>
            <g clipPath={`url(#tl${id}${lado})`}><g transform={escalaBrazo}><Tatuaje modelo={tat} xc={xc} tinta={tinta} uid={`${id}l`} numero={tatuajes?.numero ?? dorsal} /></g></g>
          </g>
        )}
        <g transform={`translate(${wx} ${wy}) rotate(${-sg * a2})`}>
          {guantes ? <g transform={`translate(${-xc} -236)`}>{guante(xc)}</g> : null}
        </g>
      </g>
    );
  };
  const pierna = (x: number) => (
    <g>
      <g transform={`translate(0 322) scale(1 ${p.medias}) translate(0 -322)`}>
        <rect x={x + 1} y={310} width={24} height={60} rx={10} fill={piel} />
        <Media camiseta={camiseta} x={x} uid={id} larga={mediasLargas} />
      </g>
      <Botin modelo={botin?.modelo ?? 'clasico'} colores={botin?.colores ?? []} x={x} y={322 + 64 * p.medias} lado={x < 100 ? -1 : 1} uid={id} />
    </g>
  );


  return (
    <svg overflow="visible" viewBox={`0 0 200 ${ALTO_LIENZO}`} height={alto} width={(alto * 200) / ALTO_LIENZO} role="img" aria-label={`${nombre} con la camiseta del club`}>
      <defs>
        <radialGradient id={`sc${id}`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.38" />
          <stop offset="0.6" stopColor="#000" stopOpacity="0.18" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <clipPath id={clipPelo}>
          <rect x="0" y={corteLocalPelo(seed) - 2} width="200" height="62" />
        </clipPath>
        <clipPath id={`${clipCara}n`}>
          <rect x="44" y="0" width="112" height="150" />
        </clipPath>
        <clipPath id={clipCara}>
          <rect x="44" y="0" width="112" height="112" rx="30" />
        </clipPath>
      </defs>
      <ellipse cx="100" cy="422" rx="66" ry="6" fill="rgba(0,0,0,0.25)" />
      {/* las piernas se acortan (desde la cintura) para que no queden largas respecto del torso */}
      <g>{pierna(60)}{pierna(114)}</g>
      {/* pelo largo que cae por debajo del mentón: va detrás del cuello y de la camiseta */}
      <g transform={`translate(100 115) scale(${p.cabeza}) translate(-100 -112)`} clipPath={`url(#${clipPelo})`}>
        <image href={srcCara(seed, camiseta.colorPrincipal, 'atras')} x={30} y={2} width={140} height={140} preserveAspectRatio="xMidYMid slice" />
      </g>
      {/* cuello y pecho: vienen con la cabeza y quedan debajo de la camiseta */}
      <g transform={`translate(100 115) scale(${p.cabeza}) translate(-100 -112)`} clipPath={`url(#${clipCara}n)`}>
        <image href={srcCara(seed, camiseta.colorPrincipal, 'cuello')} x={30} y={2} width={140} height={140} preserveAspectRatio="xMidYMid slice" />
      </g>
      {/* cuello propio (más ancho que el de la cara), debajo de la camiseta y de la cabeza */}
      {p.cuello > 0 && <path d={`M${100 - p.cuello / 2} 96 L${100 + p.cuello / 2} 96 L${100 + p.cuello * 0.66} 122 L${100 - p.cuello * 0.66} 122 Z`} fill={piel} />}
      {/* sombra sutil de la cara sobre el cuello */}
      <ellipse cx={100} cy={101} rx={Math.max(p.cuello, 20) * 0.55} ry={8} fill={`url(#sc${id})`} />
      {/* pantalón */}
      {/* el pantalón se angosta para quedar a la medida de la camiseta */}
      <g transform={`translate(0 224) scale(1 ${LARGO_PIERNAS}) translate(0 -224) translate(100 0) scale(${p.short} 1) translate(-100 0)`}><Pantalon camiseta={camiseta} uid={id} contorno={contorno} /></g>
      {dorsal !== undefined && (
        <text x={100 + 28 * p.short} y={224 + 60 * LARGO_PIERNAS} textAnchor="middle" fontSize={17} fontWeight={800} fill={colorDorsal(camiseta)} fontFamily="system-ui, sans-serif">
          {dorsal}
        </text>
      )}
      {/* escudo en la pierna izquierda del pantalón (el número va en la derecha) */}
      {camiseta.mostrarEscudo && (
        <g transform={`translate(${92 - 28 * p.short} ${224 + 42 * LARGO_PIERNAS}) scale(0.16)`}>
          <EscudoContenido escudo={escudo} inicial={inicial} siglas={siglasDe(escudo, nombre)} />
        </g>
      )}
      {/* camiseta */}
      <g transform={`${anchoTorso} translate(10 92) scale(0.9 0.78)`}>
        <Jersey camiseta={camiseta} escudo={escudo} nombre={nombre} clip={clipCuerpo} piel={piel} forma="jugador" torso={p.torsoForma ?? 'recto'} mangas="ninguna" />
      </g>
      {/* brazos en pose: por encima de la camiseta, debajo de la cabeza */}
      {(
        <g>
          {brazoPose('izq', 100 - xBrazo, 'brazo')}
          {brazoPose('der', 100 + xBrazo, 'brazo')}
          {brazoPose('izq', 100 - xBrazo, 'antebrazo')}
          {brazoPose('der', 100 + xBrazo, 'antebrazo')}
        </g>
      )}
      {/* cabeza */}
      <g transform={`translate(100 115) scale(${p.cabeza}) translate(-100 -112)`}><g clipPath={`url(#${clipCara})`}>
        <image href={srcCara(seed, camiseta.colorPrincipal, 'cabeza')} x={30} y={2} width={140} height={140} preserveAspectRatio="xMidYMid slice" />
      </g></g>
    </svg>
  );
}
