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
    default:
      return null;
  }
}
