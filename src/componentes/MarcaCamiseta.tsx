import type { ReactElement } from 'react';
import type { MarcaCamiseta } from '../club';

// Marcas de ropa deportiva inventadas para el juego (no copian a ninguna marca real).
// Se dibujan centradas en (0,0), dentro de unos ±10, con el color de relleno y de trazo del grupo.
export function MarcaDibujo({ marca }: { marca: MarcaCamiseta }): ReactElement | null {
  switch (marca) {
    case 'flecha':
      return <path d="M-9 7 L0 -7 L9 7 L5.2 7 L0 -1 L-5.2 7 Z" />;
    case 'rafaga':
      return (
        <g>
          <path d="M-8 8 L-3.6 8 L2.6 -8 L-1.8 -8 Z" />
          <path d="M1 8 L5.4 8 L11.6 -8 L7.2 -8 Z" />
        </g>
      );
    case 'cuna':
      return <path d="M-10 5.5 L10 -6.5 L-2 6.5 Z" />;
    case 'dardo':
      return <path d="M-10 -4 L10 0 L-10 4 L-6 0 Z" />;
    case 'brote':
      return (
        <g transform="scale(0.75)">
          {[-34, 34].map((g) => (
            <path key={g} d="M0 9.5 C-5 5 -4.6 -3 0 -10.5 C4.6 -3 5 5 0 9.5 Z" transform={`translate(0 9.5) rotate(${g}) translate(0 -9.5)`} />
          ))}
        </g>
      );
    case 'ola':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          {[-3.5, 3.5].map((y) => <path key={y} d={`M-9 ${y} q2.25 -3.4 4.5 0 t4.5 0 t4.5 0 t4.5 0`} />)}
        </g>
      );
    case 'rombo':
      return <path d="M-10 0 L0 -4.2 L10 0 L0 4.2 Z" />;
    case 'rayito':
      return <path d="M3 -10 L-6 2 L-1 2 L-3 10 L6 -3 L1 -3 Z" />;
    case 'tridente':
      return (
        <g transform="translate(0 3.5)">
          <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M-6 -6.5 V-2 Q-6 2.5 0 2.5 Q6 2.5 6 -2 V-6.5" />
            <path d="M0 -6.5 V2.5" />
          </g>
          {[-6, 0, 6].map((x) => <path key={x} d={`M${x} -10.5 L${x + 2.4} -6 L${x - 2.4} -6 Z`} />)}
        </g>
      );
    case 'dado':
      return (
        <g>
          {[[-6, -6], [6, -6], [0, 0], [-6, 6], [6, 6]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={1.5} />)}
        </g>
      );
    case 'corona':
      return <path d="M-7 5 L-7 -3.5 L-3.5 0.5 L0 -5.5 L3.5 0.5 L7 -3.5 L7 5 Z" strokeLinejoin="round" />;
    case 'infinito':
      return (
        <path
          transform="scale(0.8)"
          fillRule="evenodd"
          d="M0 0 C2.5 -4.2 5 -5.8 7 -5.8 C9.5 -5.8 10.5 -3.5 10.5 0 C10.5 3.5 9.5 5.8 7 5.8 C5 5.8 2.5 4.2 0 0 C-2.5 4.2 -5 5.8 -7 5.8 C-9.5 5.8 -10.5 3.5 -10.5 0 C-10.5 -3.5 -9.5 -5.8 -7 -5.8 C-5 -5.8 -2.5 -4.2 0 0 Z M4.4 0 A2.3 3.1 0 1 0 9 0 A2.3 3.1 0 1 0 4.4 0 Z M-9 0 A2.3 3.1 0 1 0 -4.4 0 A2.3 3.1 0 1 0 -9 0 Z"
        />
      );
    default:
      return null;
  }
}
