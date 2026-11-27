import type { ReactElement } from 'react';
// Botines del jugador de cuerpo completo. Se dibujan con el tobillo en (0,0); la punta mira hacia +x y se espeja para la pierna izquierda.
export type ModeloBotin =
  | 'clasico' | 'moderno' | 'dosTonos' | 'rayo' | 'franjas'
  | 'swoosh' | 'llamas' | 'camuflaje' | 'puntos' | 'chevron' | 'estrella' | 'tigre' | 'felino';

export const MODELOS_BOTIN: { valor: ModeloBotin; etiqueta: string }[] = [
  { valor: 'clasico', etiqueta: 'Clásico con cordones' },
  { valor: 'moderno', etiqueta: 'Moderno (sin cordones)' },
  { valor: 'dosTonos', etiqueta: 'Dos tonos' },
  { valor: 'rayo', etiqueta: 'Rayo' },
  { valor: 'franjas', etiqueta: 'Tres franjas' },
  { valor: 'swoosh', etiqueta: 'Gancho lateral' },
  { valor: 'llamas', etiqueta: 'Llamas' },
  { valor: 'camuflaje', etiqueta: 'Camuflaje' },
  { valor: 'puntos', etiqueta: 'Puntos' },
  { valor: 'chevron', etiqueta: 'Chevron' },
  { valor: 'estrella', etiqueta: 'Estrella' },
  { valor: 'tigre', etiqueta: 'Tigre' },
  { valor: 'felino', etiqueta: 'Felino' },
];

// Silueta del botín: 24 de ancho en el tobillo, punta redondeada, 16 de alto
const CUERPO = 'M0 0 H24 Q31 3 39 8 Q46 11 47 16 Q47 19 43 19 H-1 Q-5 19 -5 14 Q-5 6 0 0 Z';
const SUELA = 'M-5 15.5 H47 V19 Q47 20 43 20 H-1 Q-5 20 -5 17 Z';

export function Botin({ modelo, colores, x, y, lado, uid }: { modelo: ModeloBotin; colores: string[]; x: number; y: number; lado: 1 | -1; uid: string }) {
  const c1 = colores[0] ?? '#1c2438';
  const c2 = colores[1] ?? '#ffffff';
  const c3 = colores[2] ?? '#e5e7eb';
  const clip = `bt${uid}${x}`;
  const contorno = 'rgba(255,255,255,0.28)';
  // origen: el borde izquierdo de la media; si el botín mira a la izquierda se espeja alrededor del centro de la pierna
  const t = lado === 1 ? `translate(${x + 1} ${y})` : `translate(${x + 25} ${y}) scale(-1 1)`;
  let detalle: ReactElement | null = null;
  switch (modelo) {
    case 'clasico':
      detalle = (
        <g stroke={c2} strokeWidth={1.4} strokeLinecap="round">
          <path d="M14 1.5 L20 5.5 M17 -0.2 L23.5 3.5 M11 3.5 L16.5 7.5" />
          <path d="M-3 4 Q-4 10 -2 15" stroke="rgba(0,0,0,0.35)" />
        </g>
      );
      break;
    case 'moderno':
      detalle = (
        <g>
          <path d="M2 3 Q18 4 30 9 Q38 12 45 15 L45 11 Q36 6 26 3 Q14 0 2 0.5 Z" fill={c2} />
          <path d="M0 0 H24 V4 H0 Z" fill="rgba(0,0,0,0.25)" />
        </g>
      );
      break;
    case 'dosTonos':
      detalle = (
        <g fill={c2}>
          <path d="M30 0 L36 20 H50 V0 Z" />
          <path d="M-6 0 H5 L2 20 H-6 Z" />
        </g>
      );
      break;
    case 'rayo':
      detalle = <path d="M12 1 L18 1 L14.5 7 L21 7 L10 17 L13 9.5 L8 9.5 Z" fill={c2} />;
      break;
    case 'franjas':
      detalle = (
        <g stroke={c2} strokeWidth={2.4} strokeLinecap="butt">
          <path d="M10 -1 L16 15 M16 -1 L22 12 M22 0 L27 9" />
        </g>
      );
      break;
    case 'swoosh':
      detalle = <path d="M2 16 Q18 18 42 5 Q27 9 17 9.5 Q8 10.5 2 16 Z" fill={c2} />;
      break;
    case 'llamas':
      detalle = <path d="M48 17 Q40 16 38 10 Q36 13 33 12 Q32 7 26 8 Q27 12 22 12 Q20 7 14 8 Q15 13 9 14 Q8 10 3 12 V21 H48 Z" fill={c2} />;
      break;
    case 'camuflaje':
      detalle = (
        <g>
          <ellipse cx={8} cy={6} rx={6} ry={3.6} fill={c2} />
          <ellipse cx={22} cy={13} rx={7} ry={3.4} fill={c2} />
          <ellipse cx={36} cy={8} rx={6} ry={3.2} fill={c2} />
          <ellipse cx={14} cy={15} rx={4} ry={2.6} fill="rgba(0,0,0,0.35)" />
          <ellipse cx={29} cy={4} rx={5} ry={2.4} fill="rgba(0,0,0,0.35)" />
          <ellipse cx={41} cy={15} rx={5} ry={2.6} fill="rgba(0,0,0,0.35)" />
        </g>
      );
      break;
    case 'puntos':
      // como los Cobra: talón lleno del color de detalle que se deshace en puntos cada vez más chicos hacia la punta
      detalle = (
        <g fill={c2}>
          <path d="M-6 -1 H5 Q8 10 4 21 H-6 Z" />
          {Array.from({ length: 9 }, (_, k) => k).flatMap((k) =>
            [2, 8.5, 15].map((yy, i) => <circle key={`${k}-${i}`} cx={7 + k * 4.4 + (i % 2) * 2.2} cy={yy} r={Math.max(0.35, 2.7 - k * 0.3)} />),
          )}
        </g>
      );
      break;
    case 'chevron':
      detalle = (
        <g fill="none" stroke={c2} strokeWidth={2.6} strokeLinejoin="miter">
          <path d="M6 -1 L14 9 L6 19 M15 -1 L23 9 L15 19 M24 -1 L32 9 L24 19" />
        </g>
      );
      break;
    case 'estrella':
      detalle = <polygon points="21,2.5 23.2,7.6 28.7,8 24.5,11.6 25.8,17 21,14.1 16.2,17 17.5,11.6 13.3,8 18.8,7.6" fill={c2} />;
      break;
    case 'felino':
      // silueta de un felino saltando en el costado
      detalle = (
        <g transform="translate(-3 0.3)" fill={c2} stroke={c2} strokeLinecap="round">
          <path d="M9 9 Q15 5 23 7 Q26 8 27 10 Q22 12.5 16 12.5 Q11 12.5 9 9 Z" stroke="none" />
          <ellipse cx={29} cy={7.8} rx={4} ry={3.2} stroke="none" />
          <path d="M26.8 5.6 L27.2 2.6 L29.4 4.6 Z M30 4.6 L32 2.6 L32.4 5.8 Z" stroke="none" />
          <path d="M24 11 L31 14 M21.5 11.5 L27.5 15 M11 10 L5 13 M13.5 11.5 L8.5 14.8" fill="none" strokeWidth={1.9} />
          <path d="M9.5 8.5 Q4 7 3 2" fill="none" strokeWidth={1.7} />
        </g>
      );
      break;
    case 'tigre':
      detalle = (
        <g stroke={c2} strokeWidth={2.2} strokeLinecap="round" fill="none">
          <path d="M3 3 L6 10 M9 -1 L13 8 L11 14 M17 0 L21 9 M24 3 L27 11 L25 16 M32 6 L35 13 M40 10 L42 15" />
        </g>
      );
      break;
  }
  return (
    <g transform={t}>
      <defs><clipPath id={clip}><path d={CUERPO} /></clipPath></defs>
      <path d={CUERPO} fill={c1} />
      <g clipPath={`url(#${clip})`}>{detalle}</g>
      <path d={CUERPO} fill="none" stroke={contorno} strokeWidth={1} />
      <path d="M0 1 H24 Q31 4 39 9 L43 12 L43 6 Z" fill="rgba(255,255,255,0.06)" />
      <path d={SUELA} fill={c3} stroke="rgba(0,0,0,0.35)" strokeWidth={0.8} />
      {/* tapones */}
      <g fill="#cfd6e4">
        <rect x={-2} y={20} width={4} height={2.4} rx={0.8} />
        <rect x={9} y={20} width={4} height={2.4} rx={0.8} />
        <rect x={30} y={20} width={4} height={2.4} rx={0.8} />
        <rect x={40} y={20} width={4} height={2.4} rx={0.8} />
      </g>
    </g>
  );
}

// Combinaciones de colores [principal, detalle, suela] para los botines
const PALETAS_BOTIN: string[][] = [
  ['#1c2438', '#ffffff', '#e5e7eb'], ['#f5d90a', '#111827', '#111827'], ['#ffffff', '#2563eb', '#111827'],
  ['#ef4444', '#111827', '#ffffff'], ['#111827', '#22c55e', '#f3f4f6'], ['#f97316', '#111827', '#111827'],
  ['#2563eb', '#ffffff', '#111827'], ['#e5e7eb', '#ef4444', '#111827'], ['#a855f7', '#f5d90a', '#111827'], ['#111827', '#ffffff', '#111827'],
];
export interface ConfigBotin { modelo: ModeloBotin; colores: string[] }
// Mientras los botines no se guarden por jugador, cada uno recibe siempre los mismos según su semilla
export function botinDeSemilla(seed: number): ConfigBotin {
  const h = Math.imul(seed + 1, 2654435761) >>> 0;
  return { modelo: MODELOS_BOTIN[h % MODELOS_BOTIN.length].valor, colores: PALETAS_BOTIN[(h >>> 8) % PALETAS_BOTIN.length] };
}
