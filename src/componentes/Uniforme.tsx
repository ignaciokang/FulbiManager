import type { ReactElement } from 'react';
import { luzDe, coloresMediasDe, coloresPantalonDe, estiloMediasDe, estiloPantalonDe, type ConfigCamiseta } from '../club';

// Pantalón y medias del uniforme (se dibujan en el lienzo de 200 x 420 del jugador de cuerpo completo)
export const PANTALON = 'M54 224 L146 224 L150 322 L108 322 L100 282 L92 322 L50 322 Z';

export const ESTILOS_PANTALON: { valor: NonNullable<ConfigCamiseta['estiloPantalon']>; etiqueta: string }[] = [
  { valor: 'franjaLateral', etiqueta: 'Franja lateral' },
  { valor: 'franjaDoble', etiqueta: 'Franjas finas' },
  { valor: 'ribete', etiqueta: 'Ribete abajo' },
  { valor: 'tiras', etiqueta: 'Tiras abajo' },
  { valor: 'tiraUnica', etiqueta: 'Tira abajo (entre dos tonos)' },
  { valor: 'cinturon', etiqueta: 'Cinturón ancho' },
  { valor: 'mitades', etiqueta: 'Dos tonos' },
  { valor: 'degradado', etiqueta: 'Degradé' },
];
export const ESTILOS_MEDIAS: { valor: NonNullable<ConfigCamiseta['estiloMedias']>; etiqueta: string }[] = [
  { valor: 'franja', etiqueta: 'Una franja' },
  { valor: 'doble', etiqueta: 'Dos franjas' },
  { valor: 'tres', etiqueta: 'Tres franjas' },
  { valor: 'aros', etiqueta: 'Aros' },
  { valor: 'tope', etiqueta: 'Tope' },
  { valor: 'mitad', etiqueta: 'Dos tonos' },
  { valor: 'vertical', etiqueta: 'Franja vertical' },
  { valor: 'rombos', etiqueta: 'Rombos' },
];

export function Pantalon({ camiseta, uid, contorno = 'rgba(0,0,0,0.35)' }: { camiseta: ConfigCamiseta; uid: string; contorno?: string }) {
  const cs = coloresPantalonDe(camiseta);
  const estilo = estiloPantalonDe(camiseta);
  const c1 = cs[0];
  const c2 = cs[1] ?? c1;
  const c3 = cs[2] ?? c2;
  const clip = `pn${uid}`;
  const grad = `pg${uid}`;
  // franja paralela al costado: desde la cintura hasta el bajo
  const izq = (o: number, w: number) => `${54 + o * 0.96},224 ${54 + o * 0.96 + w},224 ${50 + o + w},322 ${50 + o},322`;
  const der = (o: number, w: number) => `${146 - o * 0.96 - w},224 ${146 - o * 0.96},224 ${150 - o},322 ${150 - o - w},322`;
  let detalle: ReactElement | null = null;
  switch (estilo) {
    case 'franjaLateral':
      detalle = <g><polygon points={izq(0, 8)} fill={c2} /><polygon points={der(0, 8)} fill={c2} />{cs.length > 2 && <g fill={c3}><polygon points={izq(9, 2)} /><polygon points={der(9, 2)} /></g>}</g>;
      break;
    case 'franjaDoble':
      detalle = <g><g fill={c2}><polygon points={izq(2, 3)} /><polygon points={der(2, 3)} /></g><g fill={c3}><polygon points={izq(7, 3)} /><polygon points={der(7, 3)} /></g></g>;
      break;
    case 'ribete':
      detalle = <g><rect x="40" y="312" width="120" height="14" fill={c2} />{cs.length > 2 && <rect x="40" y="309" width="120" height="3" fill={c3} />}</g>;
      break;
    case 'tiras':
      detalle = <g>{[304, 314].map((y, i) => <rect key={i} x="40" y={y} width="120" height="5" fill={i === 0 ? c2 : c3} />)}</g>;
      break;
    case 'tiraUnica':
      // base del primer color, una tira del segundo y otra vez el primero hasta el bajo; el tercer color son dos hilos finos a los lados de la tira
      detalle = <g><rect x="40" y="306" width="120" height="8" fill={c2} />{cs.length > 2 && <g fill={c3}><rect x="40" y="303" width="120" height="3" /><rect x="40" y="314" width="120" height="3" /></g>}</g>;
      break;
    case 'cinturon':
      detalle = <g><rect x="40" y="224" width="120" height="13" fill={c2} />{cs.length > 2 && <rect x="40" y="237" width="120" height="3" fill={c3} />}</g>;
      break;
    case 'mitades':
      detalle = <g><rect x="100" y="220" width="60" height="110" fill={c2} />{cs.length > 2 && <rect x="98.5" y="220" width="3" height="110" fill={c3} />}</g>;
      break;
    case 'degradado':
      // con un tercer color, ese color es la franja de abajo y el degradé llega hasta ella
      detalle = <g><rect x="40" y="220" width="120" height={cs.length > 2 ? 94 : 110} fill={`url(#${grad})`} />{cs.length > 2 && <rect x="40" y="314" width="120" height="16" fill={c3} />}</g>;
      break;
    default:
      detalle = null;
  }
  return (
    <g>
      <defs>
        <clipPath id={clip}><path d={PANTALON} /></clipPath>
        <linearGradient id={grad} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
      </defs>
      <path d={PANTALON} fill={c1} />
      <g clipPath={`url(#${clip})`}>{detalle}</g>
      <path d="M54 224 L146 224 L147 236 L53 236 Z" fill="rgba(0,0,0,0.14)" />
      <path d={PANTALON} fill="none" stroke={contorno} strokeWidth={1.5} strokeLinejoin="round" />
    </g>
  );
}

// Color legible para el dorsal sobre el pantalón
export const colorDorsal = (camiseta: ConfigCamiseta): string => (luzDe(coloresPantalonDe(camiseta)[0]) > 150 ? camiseta.colorPrincipal : '#ffffff');

// Una media (la pierna ya viene dibujada: va de y 340 a y 388, ancho 24 desde x + 1)
export function Media({ camiseta, x, uid, larga = true }: { camiseta: ConfigCamiseta; x: number; uid: string; larga?: boolean }) {
  const cs = coloresMediasDe(camiseta);
  const estilo = estiloMediasDe(camiseta);
  const c1 = cs[0];
  const c2 = cs[1] ?? c1;
  const c3 = cs[2] ?? c2;
  const clip = `md${uid}${x}`;
  const X = x + 1;
  // largas: llegan hasta debajo del pantalón; cortas: solo cubren el tobillo. El diseño se estira para entrar en el largo elegido.
  const top = larga ? 330 : 360;
  const banda = (y: number, h: number, fill: string, k: number) => <rect key={k} x={X} y={y} width={24} height={h} fill={fill} />;
  let detalle: ReactElement | ReactElement[] | null = null;
  switch (estilo) {
    case 'franja': detalle = [cs.length > 2 ? banda(352, 11, c3, 1) : null, banda(354, 7, c2, 0)].filter(Boolean) as ReactElement[]; break; // el tercer color hace los bordes de la franja
    case 'doble': detalle = [banda(350, 5, c2, 0), banda(358, 5, c3, 1)]; break;
    case 'tres': detalle = [banda(344, 4, c2, 0), banda(351, 4, c3, 1), banda(358, 4, c2, 2)]; break;
    case 'aros': detalle = [344, 354, 364, 374].map((y, i) => banda(y, 5, i % 2 === 0 ? c2 : c3, i)); break;
    case 'tope': detalle = [banda(340, 10, c2, 0), cs.length > 2 ? banda(350, 2.5, c3, 1) : null].filter(Boolean) as ReactElement[]; break;
    case 'mitad': detalle = [banda(364, 24, c2, 0), cs.length > 2 ? banda(362, 3, c3, 1) : null].filter(Boolean) as ReactElement[]; break;
    case 'vertical': detalle = <g><rect x={X + 8.5} y={340} width={7} height={48} fill={c2} />{cs.length > 2 && <g fill={c3}><rect x={X + 6} y={340} width={2} height={48} /><rect x={X + 16} y={340} width={2} height={48} /></g>}</g>; break;
    case 'rombos': {
      const rombo = (cy: number, k: number) => <path key={k} d={`M${X + 3.5} ${cy} L${X + 12} ${cy - 8} L${X + 20.5} ${cy} L${X + 12} ${cy + 8} Z`} fill={c2} stroke={cs.length > 2 ? c3 : 'none'} strokeWidth={1.2} />;
      detalle = [rombo(352, 0), rombo(371, 1)];
      break;
    }
    default: detalle = null;
  }
  return (
    <g>
      <defs><clipPath id={clip}><path d={`M${X} ${top} H${X + 24} V388 H${X} Z`} /></clipPath></defs>
      <path d={`M${X} ${top} H${X + 24} V388 H${X} Z`} fill={c1} />
      <g clipPath={`url(#${clip})`}><g transform={`translate(0 ${top}) scale(1 ${(388 - top) / 48}) translate(0 -340)`}>{detalle}</g></g>
      <path d={`M${X} ${top} H${X + 24} V${top + 7} H${X} Z`} fill="rgba(0,0,0,0.12)" />
    </g>
  );
}
