import { cloneElement, useId, type ReactElement } from 'react';
import type { ConfigEscudo, DivisionEscudo, ZonaEscudo } from '../club';
import { CapaDiseno } from './EscudoCapas';

type Rango = [min: number, max: number, paso: number, porDefecto: number];
export const DIVISIONES: { valor: DivisionEscudo; etiqueta: string; zonas: number; angulo?: Rango; posicion?: Rango; grosor?: Rango; ayuda: string }[] = [
  { valor: 'entero', etiqueta: 'Entero', zonas: 1, ayuda: 'Una sola zona: todo el escudo.' },
  { valor: 'mitad', etiqueta: 'Mitad', zonas: 2, angulo: [-180, 180, 5, 0], posicion: [-40, 40, 1, 0], ayuda: 'Dos zonas. El ángulo decide hacia dónde se parte.' },
  { valor: 'tercios', etiqueta: 'Tercios', zonas: 3, angulo: [-180, 180, 5, 0], posicion: [-40, 40, 1, 0], grosor: [14, 60, 1, 34], ayuda: 'Tres zonas: dos costados y una franja del medio.' },
  { valor: 'cuarteles', etiqueta: 'Cuarteles', zonas: 4, angulo: [-90, 90, 5, 0], ayuda: 'Cuatro sectores.' },
  { valor: 'jefe', etiqueta: 'Franja superior', zonas: 2, grosor: [10, 70, 1, 34], ayuda: 'Una zona arriba y otra abajo.' },
  { valor: 'pila', etiqueta: 'Pila (V)', zonas: 2, grosor: [10, 55, 1, 36], ayuda: 'Un triángulo que baja desde arriba; la zona 1 es el resto.' },
];

export const zonasPorDefecto = (division: DivisionEscudo) => DIVISIONES.find((d) => d.valor === division)?.zonas ?? 1;

export interface GeoZona { forma: ReactElement; centro: [number, number] }

// Formas de las zonas (grandes, para recortarse con la forma del escudo) y el centro de cada una
export function geometriaZonas(e: ConfigEscudo): GeoZona[] {
  const div = e.division ?? 'entero';
  const d = DIVISIONES.find((x) => x.valor === div)!;
  const a = e.angDivision ?? d.angulo?.[3] ?? 0;
  const pos = e.posDivision ?? d.posicion?.[3] ?? 0;
  const g = e.grosorDivision ?? d.grosor?.[3] ?? 34;
  const rot = (x: number, y: number): [number, number] => {
    const r = (a * Math.PI) / 180;
    const dx = x - 50, dy = y - 60;
    return [50 + dx * Math.cos(r) - dy * Math.sin(r), 60 + dx * Math.sin(r) + dy * Math.cos(r)];
  };
  const tr = a ? `rotate(${a} 50 60)` : undefined;
  const R = (x: number, y: number, w: number, h: number, rotada = true) => <rect x={x} y={y} width={w} height={h} transform={rotada ? tr : undefined} />;
  switch (div) {
    case 'mitad':
      return [
        { forma: R(-250, -250, 300 + pos, 600), centro: rot((50 + pos) / 2, 60) },
        { forma: R(50 + pos, -250, 300, 600), centro: rot((150 + pos) / 2, 60) },
      ];
    case 'tercios': {
      const b1 = 50 - g / 2 + pos, b2 = 50 + g / 2 + pos;
      return [
        { forma: R(-250, -250, b1 + 250, 600), centro: rot(Math.max(0, b1) / 2, 60) },
        { forma: R(b1, -250, g, 600), centro: rot(50 + pos, 60) },
        { forma: R(b2, -250, 300, 600), centro: rot((Math.min(100, b2) + 100) / 2, 60) },
      ];
    }
    case 'cuarteles':
      return [
        { forma: R(-250, -250, 300, 310), centro: rot(25, 35) },
        { forma: R(50, -250, 300, 310), centro: rot(75, 35) },
        { forma: R(-250, 60, 300, 300), centro: rot(25, 88) },
        { forma: R(50, 60, 300, 300), centro: rot(75, 88) },
      ];
    case 'jefe':
      return [
        { forma: R(-50, -50, 200, 50 + g, false), centro: [50, g / 2 + 5] },
        { forma: R(-50, g, 200, 300, false), centro: [50, (g + 108) / 2] },
      ];
    case 'pila':
      return [
        { forma: R(-50, -50, 200, 250, false), centro: [50, 92] },
        { forma: <polygon points={`-5,-5 105,-5 50,${g * 2.4}`} />, centro: [50, g * 0.7] },
      ];
    default:
      return [{ forma: R(-50, -50, 200, 250, false), centro: [50, 60] }];
  }
}

function TextoZona({ z, centro }: { z: ZonaEscudo; centro: [number, number] }) {
  const t = (z.texto ?? '').trim();
  if (!t) return null;
  const tam = z.tamTexto ?? 11;
  const ancho = t.length * tam * 0.62;
  return (
    <text
      x={centro[0] + (z.dx ?? 0)}
      y={centro[1] + (z.dy ?? 0) + tam * 0.35}
      textAnchor="middle"
      fontSize={tam}
      fontWeight="800"
      fontFamily="system-ui, sans-serif"
      fill={z.colorTexto ?? '#ffffff'}
      textLength={ancho > 66 ? 66 : undefined}
      lengthAdjust="spacingAndGlyphs"
    >
      {t.toUpperCase()}
    </text>
  );
}

// Dibujo de todas las zonas (se usa dentro del recorte de la forma del escudo)
export function ZonasDibujo({ escudo, forma }: { escudo: ConfigEscudo; forma: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const geo = geometriaZonas(escudo);
  const zonas = escudo.zonas ?? [];
  return (
    <g>
      <defs>
        {geo.map((gz, i) => <clipPath key={i} id={`zona-${id}-${i}`}>{cloneElement(gz.forma, { key: i })}</clipPath>)}
      </defs>
      {geo.map((gz, i) => {
        const z = zonas[i];
        if (!z) return null;
        return (
          <g key={i} clipPath={`url(#zona-${id}-${i})`}>
            <rect x={-50} y={-50} width={200} height={250} fill={z.color} />
            {(z.capas ?? []).map((c, j) => <CapaDiseno key={j} capa={c} forma={forma} />)}
            {(z.borde ?? 0) > 0 && cloneElement(gz.forma, { fill: 'none', stroke: z.colorBorde ?? escudo.colorBorde, strokeWidth: (z.borde ?? 0) * 2, strokeLinejoin: 'round' })}
            <TextoZona z={z} centro={gz.centro} />
          </g>
        );
      })}
    </g>
  );
}
