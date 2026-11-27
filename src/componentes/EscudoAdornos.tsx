import type { ReactElement } from 'react';
import type { AdornoEscudo } from '../club';

// Decoraciones alrededor del escudo (lienzo de 100 x 120). El escudo se achica para dejarles lugar.
const rad = (g: number) => (g * Math.PI) / 180;

// Cuánto se achica el escudo y cuánto baja (en unidades del lienzo) según el adorno
export const AJUSTE_ADORNO: Record<AdornoEscudo, { escala: number; dy: number }> = {
  ninguno: { escala: 1, dy: 0 },
  laureles: { escala: 0.72, dy: -1 },
  alas: { escala: 0.6, dy: 4 },
  corona: { escala: 0.78, dy: 11 },
  rayos: { escala: 0.7, dy: 0 },
  liston: { escala: 0.8, dy: -9 },
};

function Rama({ lado, color, borde }: { lado: 1 | -1; color: string; borde: string }): ReactElement {
  const hojas = 11;
  return (
    <g transform={lado === -1 ? 'translate(100 0) scale(-1 1)' : undefined}>
      {Array.from({ length: hojas }, (_, i) => {
        const t = i / (hojas - 1);
        const a = rad(105 + t * 100); // de abajo hacia el costado
        const rx = 46, ry = 52;
        const x = 50 + rx * Math.cos(a);
        const y = 62 + ry * Math.sin(a);
        const tang = (a * 180) / Math.PI + 90; // dirección de la rama
        const tam = 1 - t * 0.28;
        return (
          <g key={i}>
            <ellipse cx={0} cy={0} rx={9.5 * tam} ry={3.8 * tam} transform={`translate(${x} ${y}) rotate(${tang - 38})`} fill={color} stroke={borde} strokeWidth={0.7} />
            <ellipse cx={0} cy={0} rx={9.5 * tam} ry={3.8 * tam} transform={`translate(${x} ${y}) rotate(${tang + 38})`} fill={color} stroke={borde} strokeWidth={0.7} />
          </g>
        );
      })}
      <path d={`M${50 + 45 * Math.cos(rad(105))} ${62 + 50 * Math.sin(rad(105))} A45 50 0 0 1 ${50 + 45 * Math.cos(rad(205))} ${62 + 50 * Math.sin(rad(205))}`} fill="none" stroke={borde} strokeWidth={1.4} />
    </g>
  );
}

function Ala({ lado, color, borde }: { lado: 1 | -1; color: string; borde: string }): ReactElement {
  const angulos = [-30, -5, 20, 45, 65]; // se suma a 180: del costado hacia arriba
  const largos = [21, 23, 28, 33, 36];
  return (
    <g transform={lado === -1 ? 'translate(100 0) scale(-1 1)' : undefined} fill={color} stroke={borde} strokeWidth={0.8} strokeLinejoin="round">
      {angulos.map((a, i) => (
        <path
          key={i}
          d="M0 0 C8 -5.2 20 -4.6 28 0 C20 4.6 8 5.2 0 0 Z"
          transform={`translate(24 62) rotate(${180 + a}) scale(${largos[i] / 28})`}
        />
      ))}
      <path d="M26 52 Q16 44 12 38 Q14 54 26 66 Z" />
    </g>
  );
}

export function Adorno({ tipo, color, borde, texto, colorTexto }: { tipo: AdornoEscudo; color: string; borde: string; texto: string; colorTexto: string }): ReactElement | null {
  switch (tipo) {
    case 'laureles':
      return (
        <g>
          <Rama lado={1} color={color} borde={borde} />
          <Rama lado={-1} color={color} borde={borde} />
        </g>
      );
    case 'alas':
      return (
        <g>
          <Ala lado={1} color={color} borde={borde} />
          <Ala lado={-1} color={color} borde={borde} />
        </g>
      );
    case 'corona':
      return (
        <g transform="translate(50 12) scale(1.02)" fill={color} stroke={borde} strokeWidth={0.9} strokeLinejoin="round">
          <polygon points="-18,10 -18,-8 -9,2 0,-12 9,2 18,-8 18,10" />
          <rect x="-18" y="7" width="36" height="4" />
          <circle cx="-18" cy="-9" r="2.2" /><circle cx="0" cy="-13" r="2.5" /><circle cx="18" cy="-9" r="2.2" />
        </g>
      );
    case 'rayos':
      return (
        <g fill={color} stroke={borde} strokeWidth={0.5} strokeLinejoin="round">
          {Array.from({ length: 18 }, (_, i) => {
            const a1 = rad(i * 20 - 4);
            const a2 = rad(i * 20 + 4);
            const r = i % 2 ? 56 : 66;
            return <polygon key={i} points={`50,61 ${50 + r * Math.cos(a1)},${61 + r * Math.sin(a1)} ${50 + r * Math.cos(a2)},${61 + r * Math.sin(a2)}`} />;
          })}
        </g>
      );
    case 'liston':
      return (
        <g>
          <path d="M3 96 H97 L91 105.5 L97 115 H3 L9 105.5 Z" fill={color} stroke={borde} strokeWidth={1.2} strokeLinejoin="round" />
          {texto && (
            <text x="50" y="109.6" textAnchor="middle" fontSize={texto.length > 10 ? 8.6 : 10} fontWeight={800} fontFamily="system-ui, sans-serif" fill={colorTexto} textLength={texto.length > 8 ? Math.min(70, texto.length * 6.4) : undefined} lengthAdjust="spacingAndGlyphs">
              {texto.toUpperCase()}
            </text>
          )}
        </g>
      );
    default:
      return null;
  }
}
