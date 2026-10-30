import { useId } from 'react';
import type { ConfigEscudo, FormaEscudo, PatronEscudo, SimboloEscudo } from '../club';

// Todas las formas están dibujadas en un lienzo de 100 x 120.
const FORMAS: Record<FormaEscudo, string> = {
  clasico: 'M10 8 H90 V60 C90 90 65 108 50 114 C35 108 10 90 10 60 Z',
  moderno: 'M8 10 Q50 24 92 10 V62 C92 92 66 108 50 114 C34 108 8 92 8 62 Z',
  redondeado: 'M14 10 H86 Q92 10 92 16 V62 C92 92 66 108 50 114 C34 108 8 92 8 62 V16 Q8 10 14 10 Z',
  cuadrado: 'M10 10 H90 V102 H10 Z',
  hexagono: 'M50 6 L92 30 V82 L50 114 L8 82 V30 Z',
  circular: 'M2 60 A48 48 0 1 0 98 60 A48 48 0 1 0 2 60 Z',
};

function Patron({ patron }: { patron: PatronEscudo }) {
  switch (patron) {
    case 'mitades':
      return <rect x="50" y="0" width="60" height="130" />;
    case 'franjas':
      return (
        <>
          <rect x="20" y="0" width="20" height="130" />
          <rect x="60" y="0" width="20" height="130" />
        </>
      );
    case 'faja':
      return <rect x="0" y="44" width="100" height="28" />;
    case 'diagonal':
      return <polygon points="0,24 0,54 100,114 100,84" />;
    case 'cruz':
      return (
        <>
          <rect x="42" y="0" width="16" height="130" />
          <rect x="0" y="52" width="100" height="16" />
        </>
      );
    case 'cuarteles':
      return (
        <>
          <rect x="0" y="0" width="50" height="60" />
          <rect x="50" y="60" width="50" height="70" />
        </>
      );
    default:
      return null;
  }
}

// Los símbolos se dibujan centrados en (0,0).
function Simbolo({ simbolo, inicial }: { simbolo: SimboloEscudo; inicial: string }) {
  switch (simbolo) {
    case 'inicial':
      return (
        <text y="16" textAnchor="middle" fontSize="46" fontWeight="800" fontFamily="system-ui, sans-serif">
          {inicial}
        </text>
      );
    case 'estrella':
      return <polygon points="0,-20 4.7,-6.5 19,-6.2 7.6,2.5 11.8,16.2 0,8 -11.8,16.2 -7.6,2.5 -19,-6.2 -4.7,-6.5" />;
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
    default:
      return null;
  }
}

// Contenido del escudo (sin el <svg> contenedor), para poder reusarlo dentro de la camiseta.
export function EscudoContenido({ escudo, inicial }: { escudo: ConfigEscudo; inicial: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const clip = `clip-escudo-${id}`;
  const forma = FORMAS[escudo.forma];
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={forma} />
        </clipPath>
      </defs>
      <path d={forma} fill={escudo.colorPrincipal} />
      <g clipPath={`url(#${clip})`} fill={escudo.colorSecundario}>
        <Patron patron={escudo.patron} />
      </g>
      <path d={forma} fill="none" stroke={escudo.colorBorde} strokeWidth={4} />
      <g transform="translate(50 60)" fill={escudo.colorSimbolo}>
        <Simbolo simbolo={escudo.simbolo} inicial={inicial} />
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
      <EscudoContenido escudo={escudo} inicial={inicial} />
    </svg>
  );
}
