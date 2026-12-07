import { useId, type ReactElement } from 'react';
import { ICONOS } from './EscudoIconos';
import { FUENTES_TEXTO, type ConfigEscudo, type FormaEscudo, type PatronEscudo, type SimboloEscudo, type TextoEscudo } from '../club';
import { Adorno, AJUSTE_ADORNO } from './EscudoAdornos';
import { ZonasDibujo } from './escudoZonas';
import { CapaDiseno } from './EscudoCapas';
import { SimboloNuevo } from './EscudoSimbolos';

// Todas las formas están dibujadas en un lienzo de 100 x 120.
export const FORMAS: Record<FormaEscudo, string> = {
  clasico: 'M10 8 H90 V60 C90 90 65 108 50 114 C35 108 10 90 10 60 Z',
  moderno: 'M8 10 Q50 24 92 10 V62 C92 92 66 108 50 114 C34 108 8 92 8 62 Z',
  redondeado: 'M14 10 H86 Q92 10 92 16 V62 C92 92 66 108 50 114 C34 108 8 92 8 62 V16 Q8 10 14 10 Z',
  cuadrado: 'M10 10 H90 V102 H10 Z',
  hexagono: 'M50 6 L92 30 V82 L50 114 L8 82 V30 Z',
  circular: 'M2 60 A48 48 0 1 0 98 60 A48 48 0 1 0 2 60 Z',
  punta: 'M10 8 H90 V70 L50 114 L10 70 Z',
  barroco: 'M8 8 Q22 22 36 8 Q50 18 64 8 Q78 22 92 8 V60 C92 90 66 108 50 114 C34 108 8 90 8 60 Z',
  arco: 'M8 114 V48 C8 24 26 6 50 6 C74 6 92 24 92 48 V114 Z',
  pentagono: 'M50 6 L94 38 L78 110 H22 L6 38 Z',
  rombo: 'M50 4 L94 60 L50 116 L6 60 Z',
  ovalo: 'M50 6 C80 6 94 32 94 60 C94 90 76 114 50 114 C24 114 6 90 6 60 C6 32 20 6 50 6 Z',
  gota: 'M50 4 C50 4 90 44 90 74 C90 98 72 114 50 114 C28 114 10 98 10 74 C10 44 50 4 50 4 Z',
  octogono: 'M30 6 H70 L94 30 V84 L70 114 H30 L6 84 V30 Z',
  iberico: 'M8 10 H92 V76 C92 98 70 110 50 114 C30 110 8 98 8 76 Z',
  biselado: 'M22 8 H78 L92 22 V98 L78 112 H22 L8 98 V22 Z',
  estandarte: 'M10 8 H90 V114 L50 92 L10 114 Z',
  ojiva: 'M50 4 C70 20 92 36 92 66 C92 92 70 108 50 116 C30 108 8 92 8 66 C8 36 30 20 50 4 Z',
  cumbre: 'M8 16 Q29 16 50 4 Q71 16 92 16 V62 C92 90 66 108 50 114 C34 108 8 90 8 62 Z',
  marco: 'M10 8 H90 V84 Q90 110 50 114 Q10 110 10 84 Z',
  ingles: 'M10 8 H90 Q97 54 80 84 Q66 104 50 114 Q34 104 20 84 Q3 54 10 8 Z',
  placa: 'M8 8 Q18 8 26 15 Q36 6 50 6 Q64 6 74 15 Q82 8 92 8 C98 40 96 66 84 84 Q74 98 62 106 Q56 112 50 116 Q44 112 38 106 Q26 98 16 84 C4 66 2 40 8 8 Z',
  pancitas: 'M7 6 Q28 32 50 6 Q72 32 93 6 C99 50 92 96 50 116 C8 96 1 50 7 6 Z',
  boca: 'M31 6 Q50 22 69 6 L92 24 V42 C92 76 72 102 50 116 C28 102 8 76 8 42 V24 Z',
  river: 'M12 8 H88 V50 C88 74 70 96 50 116 C30 96 12 74 12 50 Z',
  corazon: 'M50 112 C20 90 6 66 6 42 C6 22 20 10 34 10 C42 10 48 14 50 20 C52 14 58 10 66 10 C80 10 94 22 94 42 C94 66 80 90 50 112 Z',
  concavo: 'M10 8 H90 Q82 40 90 70 Q90 100 50 114 Q10 100 10 70 Q18 40 10 8 Z',
  chaflan: 'M18 8 H82 L92 20 V62 C92 90 68 108 50 114 C32 108 8 90 8 62 V20 Z',
  almenado: 'M8 8 H30 V17 H70 V8 H92 V70 C92 92 68 108 50 114 C32 108 8 92 8 70 Z',
};

function patronPiezas(patron: PatronEscudo, color: string, forma: string): ReactElement | null {
  switch (patron) {
    case 'mitades':
      return <rect x="50" y="0" width="60" height="130" fill={color} />;
    case 'mitadHoriz':
      return <rect x="0" y="0" width="100" height="60" fill={color} />;
    case 'franjas':
      return (
        <g fill={color}>
          <rect x="20" y="0" width="20" height="130" />
          <rect x="60" y="0" width="20" height="130" />
        </g>
      );
    case 'horizontales':
      return (
        <g fill={color}>
          <rect x="0" y="22" width="100" height="16" />
          <rect x="0" y="54" width="100" height="16" />
          <rect x="0" y="86" width="100" height="16" />
        </g>
      );
    case 'faja':
      return <rect x="0" y="44" width="100" height="28" fill={color} />;
    case 'diagonal':
      return <polygon points="0,24 0,54 100,114 100,84" fill={color} />;
    case 'diagonales':
      return (
        <g fill={color} transform="rotate(-35 50 60)">
          <rect x="-40" y="18" width="180" height="14" />
          <rect x="-40" y="46" width="180" height="14" />
          <rect x="-40" y="74" width="180" height="14" />
          <rect x="-40" y="102" width="180" height="14" />
        </g>
      );
    case 'cruz':
      return (
        <g fill={color}>
          <rect x="42" y="0" width="16" height="130" />
          <rect x="0" y="52" width="100" height="16" />
        </g>
      );
    case 'aspa':
      return (
        <g fill={color} transform="rotate(45 50 60)">
          <rect x="42" y="-50" width="16" height="230" />
          <rect x="-50" y="52" width="200" height="16" />
        </g>
      );
    case 'cuarteles':
      return (
        <g fill={color}>
          <rect x="0" y="0" width="50" height="60" />
          <rect x="50" y="60" width="50" height="70" />
        </g>
      );
    case 'chevron':
      return <polygon points="0,50 50,82 100,50 100,72 50,104 0,72" fill={color} />;
    case 'jefe':
      return <rect x="0" y="0" width="100" height="36" fill={color} />;
    case 'pila':
      return <polygon points="0,0 100,0 50,84" fill={color} />;
    case 'bordura':
      return <path d={forma} fill="none" stroke={color} strokeWidth={18} />;
    case 'rombos':
      return (
        <g fill={color}>
          {[[50, 28], [26, 60], [74, 60], [50, 92]].map(([cx, cy]) => (
            <polygon key={`${cx}-${cy}`} points={`${cx},${cy - 17} ${cx + 13},${cy} ${cx},${cy + 17} ${cx - 13},${cy}`} />
          ))}
        </g>
      );
    case 'circulos':
      return (
        <g>
          <circle cx="50" cy="60" r="38" fill="none" stroke={color} strokeWidth={9} />
          <circle cx="50" cy="60" r="16" fill={color} />
        </g>
      );
    case 'rayos':
      return (
        <g fill={color}>
          {Array.from({ length: 6 }, (_, i) => {
            const a1 = (i * 60 * Math.PI) / 180;
            const a2 = ((i * 60 + 30) * Math.PI) / 180;
            return <polygon key={i} points={`50,60 ${50 + 150 * Math.cos(a1)},${60 + 150 * Math.sin(a1)} ${50 + 150 * Math.cos(a2)},${60 + 150 * Math.sin(a2)}`} />;
          })}
        </g>
      );
    case 'olas':
      return <path fill={color} d="M0 48 Q12.5 38 25 48 T50 48 T75 48 T100 48 V64 Q87.5 74 75 64 T50 64 T25 64 T0 64 Z" />;
    case 'puntos':
      return (
        <g fill={color}>
          {[28, 52, 76, 100].flatMap((y, i) => [20, 40, 60, 80].map((x) => <circle key={`${x}-${y}`} cx={x + (i % 2) * 10 - 5} cy={y} r={4.2} />))}
        </g>
      );
    case 'ajedrez':
      return (
        <g fill={color}>
          {Array.from({ length: 5 }, (_, r) => Array.from({ length: 4 }, (_, c) => ((r + c) % 2 ? <rect key={`${r}${c}`} x={c * 25} y={r * 26} width="25" height="26" /> : null)))}
        </g>
      );
    case 'escamas':
      return (
        <g fill="none" stroke={color} strokeWidth={3}>
          {Array.from({ length: 7 }, (_, r) => Array.from({ length: 6 }, (_, c) => <path key={`${r}${c}`} d={`M${c * 20 - 10 + (r % 2) * 10} ${r * 12 + 16} a10 10 0 0 0 20 0`} />))}
        </g>
      );
    case 'estrellado':
      return (
        <g fill={color}>
          {[[26, 28], [74, 28], [50, 52], [26, 76], [74, 76], [50, 100]].map(([x, y]) => (
            <polygon key={`${x}${y}`} points="0,-8 2.4,-2.6 8,-2.5 3.6,1 5,6.6 0,3.4 -5,6.6 -3.6,1 -8,-2.5 -2.4,-2.6" transform={`translate(${x} ${y})`} />
          ))}
        </g>
      );
    case 'panal':
      return (
        <g fill="none" stroke={color} strokeWidth={3}>
          {[[26, 32], [74, 32], [50, 58], [26, 84], [74, 84], [50, 110], [50, 6]].map(([x, y]) => (
            <polygon key={`${x}${y}`} points="0,-15 13,-7.5 13,7.5 0,15 -13,7.5 -13,-7.5" transform={`translate(${x} ${y})`} />
          ))}
        </g>
      );
    case 'sierra':
      return <polygon fill={color} points={`0,40 ${Array.from({ length: 5 }, (_, i) => `${i * 20 + 10},62 ${i * 20 + 20},40`).join(' ')} 100,40 100,0 0,0`} />;
    case 'cruzNordica':
      return (
        <g fill={color}>
          <rect x="26" y="0" width="16" height="130" />
          <rect x="0" y="52" width="100" height="16" />
        </g>
      );
    case 'mitadDiagonal':
      return <polygon points="100,0 100,130 0,130" fill={color} />;
    case 'degradado':
      return (
        <g fill={color}>
          {Array.from({ length: 13 }, (_, i) => <rect key={i} x="0" y={i * 10} width="100" height="10.5" opacity={(i + 1) / 13} />)}
        </g>
      );
    case 'dobleFaja':
      return (
        <g fill={color}>
          <rect x="0" y="34" width="100" height="10" />
          <rect x="0" y="76" width="100" height="10" />
        </g>
      );
    case 'bandaCentral':
      return <rect x="32" y="0" width="36" height="130" fill={color} />;
    case 'concentricos':
      return (
        <g fill="none" stroke={color} strokeWidth={7}>
          <circle cx="50" cy="60" r="42" />
          <circle cx="50" cy="60" r="26" />
          <circle cx="50" cy="60" r="10" fill={color} />
        </g>
      );
    case 'bandaInv':
      return <polygon points="100,24 100,54 0,114 0,84" fill={color} />;
    default:
      return null;
  }
}

const ESTRELLA = '0,-20 4.7,-6.5 19,-6.2 7.6,2.5 11.8,16.2 0,8 -11.8,16.2 -7.6,2.5 -19,-6.2 -4.7,-6.5';

// Los símbolos se dibujan centrados en (0,0), dentro de unos ±22. Usan `currentColor` para el trazo.
export function Simbolo({ simbolo, inicial, siglas, trazo = 0 }: { simbolo: SimboloEscudo; inicial: string; siglas: string; trazo?: number }) {
  const icono = ICONOS[simbolo];
  // el ícono está en un lienzo de 512: el grosor del trazo se compensa por la escala
  if (icono) return <path transform="translate(-23.5 -23.5) scale(0.092)" d={icono} strokeWidth={trazo / 0.092} />;
  switch (simbolo) {
    case 'inicial':
      return (
        <text y="16" textAnchor="middle" fontSize="46" fontWeight="800" fontFamily="system-ui, sans-serif">
          {inicial}
        </text>
      );
    case 'siglas':
      return (
        <text y="10" textAnchor="middle" fontSize={siglas.length > 2 ? 26 : 32} fontWeight="900" fontFamily="system-ui, sans-serif" letterSpacing={-0.5}>
          {siglas}
        </text>
      );
    case 'estrella':
      return <polygon points={ESTRELLA} />;
    case 'rayo':
      return <polygon points="4,-22 -10,2 -1,2 -5,22 11,-4 2,-4" />;
    case 'corona':
      return <polygon points="-18,10 -18,-8 -9,2 0,-12 9,2 18,-8 18,10" />;
    case 'pelota':
      return (
        <>
          <circle r="16" />
          <polygon points="0,-7 6.7,-2.2 4.1,5.7 -4.1,5.7 -6.7,-2.2" fill="rgba(0,0,0,0.75)" />
          <g stroke="rgba(0,0,0,0.75)" strokeWidth="1.5">
            <line x1="0" y1="-7" x2="0" y2="-16" />
            <line x1="6.7" y1="-2.2" x2="15.2" y2="-4.9" />
            <line x1="4.1" y1="5.7" x2="9.4" y2="12.9" />
            <line x1="-4.1" y1="5.7" x2="-9.4" y2="12.9" />
            <line x1="-6.7" y1="-2.2" x2="-15.2" y2="-4.9" />
          </g>
        </>
      );
    case 'luna':
      return <path d="M12 -17.2 A21 21 0 1 0 12 17.2 A17.5 17.5 0 1 1 12 -17.2 Z" transform="translate(-4 0)" />;
    case 'sol':
      return (
        <>
          <circle r="9" />
          {Array.from({ length: 8 }, (_, i) => (
            <polygon key={i} points="-3.2,-12.5 3.2,-12.5 0,-22" transform={`rotate(${i * 45})`} />
          ))}
        </>
      );
    case 'corazon':
      return <path d="M0 19 C-26 2 -21 -17 -10 -17 C-4 -17 0 -13 0 -9 C0 -13 4 -17 10 -17 C21 -17 26 2 0 19 Z" />;
    case 'flordelis':
      return (
        <>
          <path d="M0 -23 C9 -14 9 -4 0 7 C-9 -4 -9 -14 0 -23 Z" />
          <path d="M-2 7 C-6 -8 -21 -8 -22 3 C-22 10 -15 13 -10 9 C-6 6 -4 7 -2 7 Z" />
          <path d="M2 7 C6 -8 21 -8 22 3 C22 10 15 13 10 9 C6 6 4 7 2 7 Z" />
          <rect x="-12" y="10" width="24" height="4.5" rx="2" />
          <path d="M-5 15 H5 L7 22 H-7 Z" />
        </>
      );
    case 'trebol':
      return (
        <>
          <circle cx="0" cy="-10" r="8.5" />
          <circle cx="-9.5" cy="3" r="8.5" />
          <circle cx="9.5" cy="3" r="8.5" />
          <polygon points="-2.5,2 2.5,2 5,21 -5,21" />
        </>
      );
    case 'ancla':
      return (
        <g fill="none" stroke="currentColor" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="0" cy="-17" r="4.2" />
          <path d="M0 -12.5 V19 M-10 -5 H10" />
          <path d="M-18 4 Q-17 19 0 19 Q17 19 18 4" />
          <path d="M-18 4 L-21 9 M-18 4 L-13 8 M18 4 L21 9 M18 4 L13 8" strokeWidth={2.6} />
        </g>
      );
    case 'diamante':
      return (
        <>
          <polygon points="-17,-9 -9,-19 9,-19 17,-9 0,20" />
          <path d="M-17 -9 H17 M-9 -19 L-4 -9 L0 20 M9 -19 L4 -9 L0 20" fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth={1.3} />
        </>
      );
    case 'copa':
      return (
        <>
          <path d="M-12 -19 H12 V-7 Q12 5 0 8 Q-12 5 -12 -7 Z" />
          <path d="M-12 -15 Q-23 -15 -21 -6 Q-19 1 -11 1 M12 -15 Q23 -15 21 -6 Q19 1 11 1" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
          <rect x="-2.5" y="8" width="5" height="7" />
          <rect x="-10" y="15" width="20" height="5.5" rx="1.5" />
        </>
      );
    case 'llama':
      return <path d="M0 -23 C6 -13 17 -9 17 3 C17 13 9 21 0 21 C-9 21 -17 13 -17 3 C-17 -3 -13 -7 -9 -11 C-8 -5 -4 -5 -3 -9 C-3 -15 -2 -19 0 -23 Z" />;
    case 'felino':
      return (
        <g>
          <path d="M0 -12 L6 -13 L11 -23 L18 -9 L22 2 L16 15 L7 20 L0 23 L-7 20 L-16 15 L-22 2 L-18 -9 L-11 -23 L-6 -13 Z" />
          <path fill="rgba(0,0,0,0.62)" d="M4 -2 L14 -6 L12 1 Z M-4 -2 L-14 -6 L-12 1 Z M-3.4 13 H3.4 L0 18 Z" />
        </g>
      );
    case 'espadas':
      return (
        <>
          {[-38, 38].map((r) => (
            <g key={r} transform={`rotate(${r})`}>
              <polygon points="0,-25 3.2,-19 3.2,8 -3.2,8 -3.2,-19" />
              <rect x="-9" y="8" width="18" height="3.4" rx="1" />
              <rect x="-1.7" y="11.4" width="3.4" height="9" />
              <circle cx="0" cy="22" r="2.8" />
            </g>
          ))}
        </>
      );
    case 'castillo':
      return (
        <>
          <path d="M-15 21 V-15 H-8 V-9 H-3 V-15 H3 V-9 H8 V-15 H15 V21 Z" />
          <path d="M-4.5 21 V8 Q0 1 4.5 8 V21 Z" fill="rgba(0,0,0,0.45)" />
        </>
      );
    case 'tridente':
      return (
        <g fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M0 -20 V22" />
          <path d="M-12 -18 V-5 Q-12 4 0 4 Q12 4 12 -5 V-18" />
          <path d="M-12 -18 L-15 -12 M-12 -18 L-9 -12 M12 -18 L9 -12 M12 -18 L15 -12 M0 -20 L-3 -14 M0 -20 L3 -14" strokeWidth={2.4} />
          <path d="M-7 14 H7" />
        </g>
      );
    default:
      return <SimboloNuevo simbolo={simbolo} />;
  }
}

// Siglas del símbolo "Siglas": el texto elegido o, si no hay, las primeras letras del nombre
export function siglasDe(escudo: ConfigEscudo, nombre: string): string {
  const propias = (escudo.siglas ?? '').trim().toUpperCase().slice(0, 3);
  if (propias) return propias;
  return nombre.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, '').slice(0, 3).toUpperCase() || '?';
}

// Una cadena de texto del escudo: recta o curva (sobre un arco), con trazo, fuente y espaciado.
function TextoLibre({ t, idPrefijo }: { t: TextoEscudo; idPrefijo: string }) {
  const contenido = t.mayusculas ? t.texto.toUpperCase() : t.texto;
  if (!contenido.trim()) return null;
  const familia = FUENTES_TEXTO.find((f) => f.valor === t.fuente)?.familia ?? FUENTES_TEXTO[0].familia;
  const comun = {
    fill: t.color,
    stroke: t.trazo > 0 ? t.colorTrazo ?? '#000000' : 'none',
    strokeWidth: t.trazo,
    paintOrder: 'stroke' as const,
    strokeLinejoin: 'round' as const,
    fontFamily: familia,
    fontWeight: t.peso,
    fontSize: t.tam,
    letterSpacing: t.espaciado,
    textAnchor: 'middle' as const,
    xmlSpace: 'preserve' as const, // respeta los espacios que escribió el usuario
    style: { whiteSpace: 'pre' as const },
  };
  const curva = Math.max(-100, Math.min(100, t.curva));
  const transform = `translate(${50 + t.x} ${t.y}) rotate(${t.rot})`;
  if (Math.abs(curva) < 3) {
    return <text transform={transform} dominantBaseline="central" {...comun}>{contenido}</text>;
  }
  // arco de circunferencia: el radio baja a medida que la curva sube (100 = semicírculo)
  const r = 80 + (100 - Math.abs(curva)) * 6;
  const sag = r - Math.sqrt(r * r - 80 * 80);
  const arriba = curva > 0;
  const d = arriba ? `M-80 ${sag.toFixed(2)} A${r} ${r} 0 0 1 80 ${sag.toFixed(2)}` : `M-80 ${(-sag).toFixed(2)} A${r} ${r} 0 0 0 80 ${(-sag).toFixed(2)}`;
  const idArco = `${idPrefijo}-arco`;
  return (
    <g transform={transform}>
      <path id={idArco} d={d} fill="none" />
      <text dominantBaseline="central" {...comun}>
        <textPath href={`#${idArco}`} xlinkHref={`#${idArco}`} startOffset="50%">{contenido}</textPath>
      </text>
    </g>
  );
}

// Contenido del escudo (sin el <svg> contenedor), para poder reusarlo dentro de la camiseta.
export function EscudoContenido({ escudo, inicial, siglas }: { escudo: ConfigEscudo; inicial: string; siglas?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const clip = `clip-escudo-${id}`;
  const forma = FORMAS[escudo.forma] ?? FORMAS.clasico;
  const grosor = escudo.grosorBorde ?? 4;
  const banda: string = ''; // la banda y las estrellas ya no se usan: ahora hay textos libres
  const estrellas: number = 0;
  const tam = escudo.tamSimbolo ?? 1;
  const base = escudo.posSimbolo === 'alto' ? 42 : escudo.posSimbolo === 'bajo' ? 78 : 60;
  // la banda y las estrellas ocupan lugar: el símbolo se corre para no pisarlas
  const y = base + (estrellas ? 5 : 0) - (banda && escudo.posSimbolo !== 'bajo' ? 12 : 0);
  const efecto = escudo.efecto ?? 'ninguno';
  const adorno = 'ninguno' as const; // los adornos alrededor del escudo ya no se usan
  const aj = AJUSTE_ADORNO[adorno];
  const colorAdorno = escudo.colorAdorno ?? escudo.colorSimbolo;
  const extras = (escudo.extras ?? []).slice(0, 6);
  return (
    <g>
      {adorno !== 'ninguno' && <Adorno tipo={adorno} color={colorAdorno} borde={escudo.colorBorde} texto={(escudo.textoListon ?? '').trim()} colorTexto={escudo.colorTextoBanda ?? '#ffffff'} />}
      <g transform={adorno !== 'ninguno' ? `translate(50 ${60 + aj.dy}) scale(${aj.escala}) translate(-50 -60)` : undefined}>
      <defs>
        <clipPath id={clip}>
          <path d={forma} />
        </clipPath>
        <linearGradient id={`${clip}-g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.42} />
          <stop offset="0.5" stopColor="#fff" stopOpacity={0.06} />
          <stop offset="1" stopColor="#000" stopOpacity={efecto === 'relieve' ? 0.32 : 0} />
        </linearGradient>
      </defs>
      <path d={forma} fill={escudo.colorPrincipal} />
      <g clipPath={`url(#${clip})`}>
        {escudo.zonas && escudo.zonas.length > 0
          ? <ZonasDibujo escudo={escudo} forma={forma} />
          : escudo.capas
          ? escudo.capas.map((c, i) => <CapaDiseno key={i} capa={c} forma={forma} />)
          : (
            <>
              {patronPiezas(escudo.patron, escudo.colorSecundario, forma)}
              {escudo.patron2 && escudo.patron2 !== 'liso' && patronPiezas(escudo.patron2, escudo.colorPatron2 ?? escudo.colorSimbolo, forma)}
            </>
          )}
        {banda && (
          <g>
            <rect x="0" y="68" width="100" height="19" fill={escudo.colorBanda ?? escudo.colorBorde} />
            <text
              x="50"
              y="81.5"
              textAnchor="middle"
              fontSize={banda.length > 6 ? 11 : 12.5}
              fontWeight="800"
              fontFamily="system-ui, sans-serif"
              fill={escudo.colorTextoBanda ?? '#ffffff'}
              textLength={banda.length > 7 ? Math.min(68, banda.length * 7.6) : undefined}
              lengthAdjust="spacingAndGlyphs"
            >
              {banda.toUpperCase()}
            </text>
          </g>
        )}
        {efecto !== 'ninguno' && <rect x="0" y="0" width="100" height="130" fill={`url(#${clip}-g)`} />}
      </g>
      {grosor > 0 && <path d={forma} fill="none" stroke={escudo.colorBorde} strokeWidth={grosor} strokeLinejoin="round" />}
      {escudo.bordeInterior && (
        <path
          d={forma}
          transform="translate(50 60) scale(0.86) translate(-50 -60)"
          fill="none"
          stroke={escudo.colorBorde2 ?? escudo.colorSecundario}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
      )}
      <g clipPath={`url(#${clip})`}>
      {estrellas > 0 && (
        <g fill={escudo.colorSimbolo}>
          {Array.from({ length: estrellas }, (_, i) => (
            <polygon key={i} points={ESTRELLA} transform={`translate(${50 + (i - (estrellas - 1) / 2) * 13} 25) scale(0.24)`} />
          ))}
        </g>
      )}
      <g
        transform={`translate(50 ${y}) rotate(${escudo.rotSimbolo ?? 0}) scale(${tam})`}
        fill={escudo.colorSimbolo}
        color={escudo.colorSimbolo}
        stroke={escudo.contornoSimbolo ? escudo.colorBorde : 'none'}
        strokeWidth={escudo.contornoSimbolo ? 3 : 0}
        paintOrder="stroke"
        strokeLinejoin="round"
      >
        <Simbolo simbolo={escudo.simbolo} inicial={inicial} siglas={siglas ?? inicial} trazo={escudo.contornoSimbolo ? 3 : 0} />
      </g>
      {extras.map((x, i) => {
        const trazo = x.trazo ?? (escudo.contornoSimbolo ? 3 : 0);
        return (
          <g
            key={i}
            transform={`translate(${50 + x.x} ${x.y}) rotate(${x.rot}) scale(${x.tam * (x.espejoH ? -1 : 1)} ${x.tam * (x.espejoV ? -1 : 1)})`}
            fill={x.color}
            color={x.color}
            stroke={trazo > 0 ? x.colorTrazo ?? escudo.colorBorde : 'none'}
            strokeWidth={trazo}
            paintOrder="stroke"
            strokeLinejoin="round"
          >
            <Simbolo simbolo={x.simbolo} inicial={inicial} siglas={siglas ?? inicial} trazo={trazo} />
          </g>
        );
      })}
      {(escudo.textos ?? []).slice(0, 8).map((t, i) => <TextoLibre key={i} t={t} idPrefijo={`${clip}-t${i}`} />)}
      </g>
      </g>
    </g>
  );
}

interface Props {
  escudo: ConfigEscudo;
  nombre: string;
  tamano?: number; // alto en píxeles
}

export function Escudo({ escudo, nombre, tamano = 120 }: Props) {
  const inicial = nombre.trim().charAt(0).toUpperCase() || '?';
  return (
    <svg
      viewBox="0 0 100 120"
      width={(tamano * 100) / 120}
      height={tamano}
      role="img"
      aria-label={`Escudo de ${nombre}`}
    >
      <EscudoContenido escudo={escudo} inicial={inicial} siglas={siglasDe(escudo, nombre)} />
    </svg>
  );
}
