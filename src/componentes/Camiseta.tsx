import { useId, type ReactElement } from 'react';
import { capasDe, coloresCuelloDe, coloresDe, coloresMangaDe, contrasteDe, type CapaCamiseta, type ConfigCamiseta, type ConfigEscudo, type EstiloCuello } from '../club';
import { EscudoContenido, siglasDe } from './Escudo';
import { MarcaDibujo } from './MarcaCamiseta';

// Lienzo de 200 x 200. Hombros caídos, costados apenas entallados y bajo curvo.
const CUERPO_BASE = 'L50 27 Q47 60 52 100 Q57 138 53 180 Q100 188 147 180 Q143 138 148 100 Q153 60 150 27';

// Borde del escote de cada cuello (de izquierda a derecha). La prenda se corta ahí: en V o en U se ve el pecho, no hay tela.
const ESCOTE: Record<EstiloCuello, { xi: number; xd: number; ida: string; vuelta: string; prof: number; v?: boolean }> = {
  // el redondo usa el escote en U; 'u' y 'ancho' (guardados antes) se ven igual
  redondo: { xi: 74, xd: 126, ida: 'Q100 60 126 20', vuelta: 'Q100 60 74 20', prof: 60 },
  u: { xi: 74, xd: 126, ida: 'Q100 60 126 20', vuelta: 'Q100 60 74 20', prof: 60 },
  ancho: { xi: 74, xd: 126, ida: 'Q100 60 126 20', vuelta: 'Q100 60 74 20', prof: 60 },
  v: { xi: 77, xd: 123, ida: 'L100 50 L123 20', vuelta: 'L100 50 L77 20', prof: 50, v: true },
  vRelleno: { xi: 77, xd: 123, ida: 'L100 50 L123 20', vuelta: 'L100 50 L77 20', prof: 50, v: true },
  polo: { xi: 80, xd: 120, ida: 'Q100 42 120 20', vuelta: 'Q100 42 80 20', prof: 42 },
  cuadrado: { xi: 74, xd: 126, ida: 'L74 44 L126 44 L126 20', vuelta: 'L126 44 L74 44', prof: 44 },
  henley: { xi: 76, xd: 124, ida: 'Q100 46 124 20', vuelta: 'Q100 46 76 20', prof: 46 },
  mao: { xi: 82, xd: 118, ida: 'Q100 27 118 20', vuelta: 'Q100 27 82 20', prof: 27 },
  cruzado: { xi: 75, xd: 125, ida: 'L100 50 L125 20', vuelta: 'L100 50 L75 20', prof: 50, v: true },
  termica: { xi: 74, xd: 126, ida: 'Q100 60 126 20', vuelta: 'Q100 60 74 20', prof: 60 },
  solapas: { xi: 76, xd: 124, ida: 'Q100 44 124 20', vuelta: 'Q100 44 76 20', prof: 44 },
  cordones: { xi: 76, xd: 124, ida: 'Q100 46 124 20', vuelta: 'Q100 46 76 20', prof: 46 },
};
// Los cuellos se achican hacia la línea de los hombros (punto 100,20): escote y cuello a la vez
const ESCALA_CUELLO = 0.85;
const esc = (n: number, c: number) => Math.round((c + (n - c) * ESCALA_CUELLO) * 100) / 100;
const escalarTrazo = (d: string) => d.replace(/(-?\d+\.?\d*)\s+(-?\d+\.?\d*)/g, (_, x, y) => `${esc(+x, 100)} ${esc(+y, 20)}`);
const ESCOTE_BASE = { ...ESCOTE }; // medidas sin achicar: el dibujo del cuello se achica entero con una transformación
for (const k of Object.keys(ESCOTE) as EstiloCuello[]) {
  const e = ESCOTE[k];
  ESCOTE[k] = { ...e, xi: esc(e.xi, 100), xd: esc(e.xd, 100), ida: escalarTrazo(e.ida), vuelta: escalarTrazo(e.vuelta), prof: esc(e.prof, 20) };
}
// Silueta para el jugador de cuerpo completo: hombros redondeados, más cintura y mangas que cuelgan pegadas al brazo
export type FormaCamiseta = 'plana' | 'jugador';
// Siluetas del torso del jugador de cuerpo completo: [curva del pecho, ancho a media altura, curva de la cintura, ancho del bajo] del lado izquierdo (el derecho es el espejo)
export const FORMAS_TORSO = {
  recto: { nombre: 'Recto (actual)', p: [47, 54, 60, 57] },
  v: { nombre: 'En V (cintura muy fina)', p: [38, 50, 76, 71] },
  ancho: { nombre: 'Barril (ancho y redondo)', p: [34, 45, 46, 45] },
  caja: { nombre: 'Caja (recto, sin curvas)', p: [50, 50, 50, 50] },
  barriga: { nombre: 'Con panza', p: [48, 57, 34, 49] },
  atletico: { nombre: 'Atlético (pecho y espalda)', p: [39, 49, 62, 60] },
} as const;
export type FormaTorso = keyof typeof FORMAS_TORSO;
export const cuerpoDe = (cuello: EstiloCuello = 'redondo', forma: FormaCamiseta = 'plana', torso: FormaTorso = 'recto') => {
  const e = ESCOTE[cuello];
  const t = FORMAS_TORSO[torso].p;
  if (forma === 'jugador') return `M${e.xi} 20 Q${e.xi - 12} 21 50 28 Q${t[0]} 60 ${t[1]} 100 Q${t[2]} 140 ${t[3]} 180 Q100 188 ${200 - t[3]} 180 Q${200 - t[2]} 140 ${200 - t[1]} 100 Q${200 - t[0]} 60 150 28 Q${e.xd + 12} 21 ${e.xd} 20 ${e.vuelta} Z`;
  return `M${e.xi} 20 ${CUERPO_BASE} L${e.xd} 20 ${e.vuelta} Z`;
};
// Hueco del escote (para mostrar la piel)
const aberturaDe = (cuello: EstiloCuello) => {
  const e = ESCOTE[cuello];
  const arriba = cuello === 'termica' ? 15 : 11; // con la térmica el hueco es más bajo (el cuellito la tapa)
  return `M${e.xi} 20 ${e.ida} L${e.xd - 8} ${arriba} L${e.xi + 8} ${arriba} Z`;
};
const MANGA_IZQ_CORTA = 'M50 27 L38 32 Q22 48 9 72 L37 92 Q44 84 50 78 Z';
const MANGA_DER_CORTA = 'M150 27 L162 32 Q178 48 191 72 L163 92 Q156 84 150 78 Z';
const MANGA_IZQ_LARGA = 'M50 27 L38 32 Q20 80 12 128 L40 142 Q44 110 50 82 Z';
const MANGA_DER_LARGA = 'M150 27 L162 32 Q180 80 188 128 L160 142 Q156 110 150 82 Z';
// Extremo de la manga (donde van los puños y las franjas): [x1,y1,x2,y2] por lado
const PUNO_CORTA: [number, number, number, number][] = [[9, 72, 37, 92], [191, 72, 163, 92]];
const PUNO_LARGA: [number, number, number, number][] = [[12, 128, 40, 142], [188, 128, 160, 142]];
const MJ_IZQ_CORTA = 'M53 26.4 Q44 28 37 38 Q31 48 31 62 L32 88 Q42 92 54 88 L54 60 Z';
const MJ_DER_CORTA = 'M147 26.4 Q156 28 163 38 Q169 48 169 62 L168 88 Q158 92 146 88 L146 60 Z';
const MJ_IZQ_LARGA = 'M53 26.4 Q44 28 37 38 Q31 60 31 100 L32 172 Q42 176 54 172 L54 80 Z';
const MJ_DER_LARGA = 'M147 26.4 Q156 28 163 38 Q169 60 169 100 L168 172 Q158 176 146 172 L146 80 Z';
// Manga "suelta" (brazo separado del cuerpo): el borde interno pasa de recto a curvo según t (0..1)
const espejo = (d: string) => d.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (_, x, y) => `${+(200 - Number(x)).toFixed(1)} ${y}`);
const mezcla = (a: string, b: string, t: number) => {
  const nb = b.match(/-?\d+\.?\d*/g) ?? [];
  let i = 0;
  return a.replace(/-?\d+\.?\d*/g, (n) => `${+(Number(n) + (Number(nb[i++]) - Number(n)) * t).toFixed(2)}`);
};
const MJ_IZQ_CORTA_N = 'M53 26.4 Q44 28 37 38 Q31 48 31 62 L32 88 Q42 92 54 88 Q54 74 54 60 Q54 40 53 26.4 Z';
const MJ_IZQ_CORTA_S = 'M53 26.4 Q44 28 37 38 Q31 48 31 62 L32 88 Q43 95 56 88 Q61 64 57 42 Q56 32 53 26.4 Z';
const MJ_IZQ_LARGA_N = 'M53 26.4 Q44 28 37 38 Q31 60 31 100 L32 172 Q42 176 54 172 Q54 140 54 100 Q54 50 53 26.4 Z';
const MJ_IZQ_LARGA_S = 'M53 26.4 Q44 28 37 38 Q31 60 31 100 L32 172 Q43 179 56 172 Q61 110 57 54 Q56 34 53 26.4 Z';
const mangaSuelta = (larga: boolean | undefined, lado: 'izq' | 'der', t: number) => {
  const d = larga ? mezcla(MJ_IZQ_LARGA_N, MJ_IZQ_LARGA_S, t) : mezcla(MJ_IZQ_CORTA_N, MJ_IZQ_CORTA_S, t);
  return lado === 'izq' ? d : espejo(d);
};
// solo el borde de afuera y el bajo (sin la costura interna)
export const bordeManga = (d: string) => d.split(' Q').slice(0, 4).join(' Q');
export const mangasDe = (larga?: boolean, forma: FormaCamiseta = 'plana', suelta: number | null = null) => forma === 'jugador'
  ? { izq: suelta !== null ? mangaSuelta(larga, 'izq', suelta) : larga ? MJ_IZQ_LARGA : MJ_IZQ_CORTA, der: suelta !== null ? mangaSuelta(larga, 'der', suelta) : larga ? MJ_DER_LARGA : MJ_DER_CORTA, hombros: [[40, 24], [160, 24]] as [number, number][], punos: (larga
      ? [[31, 175, 55, 175], [169, 175, 145, 175]] : [[31, 91, 55, 91], [169, 91, 145, 91]]) as [number, number, number, number][] }
  : ({ izq: larga ? MANGA_IZQ_LARGA : MANGA_IZQ_CORTA, der: larga ? MANGA_DER_LARGA : MANGA_DER_CORTA, hombros: [[50, 27], [150, 27]] as [number, number][], punos: larga ? PUNO_LARGA : PUNO_CORTA });


// Detalle de una manga: franjas paralelas al puño, medidas desde el puño hacia el hombro (t), o a lo largo de la manga
function DetalleMangaSvg({ detalle, cs, extra, p, h, clipId, grad }: { detalle: string; cs: string[]; extra: string; p: [number, number, number, number]; h: [number, number]; clipId: string; grad: string }) {
  const [x1, y1, x2, y2] = p;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const L = Math.hypot(h[0] - mx, h[1] - my);
  const vx = (h[0] - mx) / L;
  const vy = (h[1] - my) / L;
  const ul = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / ul;
  const uy = (y2 - y1) / ul;
  const E = 16; // se pasa del ancho de la manga: el recorte la corta justo
  const ax = x1 - ux * E, ay = y1 - uy * E, bx = x2 + ux * E, by = y2 + uy * E;
  const banda = (t: number, w: number, fill: string, k: string | number) => (
    <polygon key={k} fill={fill} points={`${ax + vx * t},${ay + vy * t} ${bx + vx * t},${by + vy * t} ${bx + vx * (t + w)},${by + vy * (t + w)} ${ax + vx * (t + w)},${ay + vy * (t + w)}`} />
  );
  const c1 = cs[0];
  const c2 = cs.length > 1 ? cs[1] : extra;
  const c3 = cs.length > 2 ? cs[2] : c2;
  let dibujo: ReactElement | ReactElement[] | null = null;
  switch (detalle) {
    case 'puno': dibujo = banda(0, 5, c2, 0); break;
    case 'doble': dibujo = [banda(0, 4, c2, 0), banda(10, 4, c3, 1)]; break;
    case 'bandas': dibujo = [banda(0, 3.4, c2, 0), banda(8, 3.4, c3, 1), banda(16, 3.4, c2, 2)]; break;
    case 'puntas': dibujo = [banda(0, L * 0.4, c2, 0), banda(L * 0.4, 3.2, c3, 1)]; break;
    case 'aros': dibujo = [0, 1, 2, 3].map((i) => banda(i * (L / 5) + L / 10, L / 10, [c2, c3, c2, c3][i], i)); break;
    case 'franja': {
      // franja ancha atravesada a la manga (como la lateral, pero en horizontal); con 3 colores lleva filetes
      const t0 = L * 0.4, w = L * 0.22;
      dibujo = cs.length > 2 ? [banda(t0 - 2.6, 2.6, c3, 1), banda(t0, w, c2, 0), banda(t0 + w, 2.6, c3, 2)] : [banda(t0, w, c2, 0)];
      break;
    }
    case 'lateral': {
      const tira = (o: number, w: number, fill: string, k: number) => (
        <polygon key={k} fill={fill} points={`${mx + ux * o - ux * w - vx * 4},${my + uy * o - uy * w - vy * 4} ${mx + ux * o + ux * w - vx * 4},${my + uy * o + uy * w - vy * 4} ${h[0] + ux * o + ux * w},${h[1] + uy * o + uy * w} ${h[0] + ux * o - ux * w},${h[1] + uy * o - uy * w}`} />
      );
      dibujo = cs.length > 2 ? [tira(0, 3.4, c2, 0), tira(-7.5, 1.6, c3, 1), tira(7.5, 1.6, c3, 2)] : [tira(0, 3.6, c2, 0)];
      break;
    }
    case 'degradado': dibujo = [<path key="g" d="M-20 -20 H220 V220 H-20 Z" fill={`url(#${grad})`} />, ...(cs.length > 2 ? [banda(0, 5, c3, 'f')] : [])]; break; // el tercer color es la franja del puño
    default: dibujo = null;
  }
  return <g clipPath={`url(#${clipId})`}>{dibujo}</g>;
}

// ---- Filigrana: cintas barrocas que se afinan en punta ----
type Pt = [number, number];
const bezier = (a: Pt, b: Pt, c: Pt, d: Pt, n = 24): Pt[] => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]] as Pt;
});
const espiralPts = (cx: number, cy: number, R: number, vueltas: number, dir: number, rot: number, n = 50): Pt[] => Array.from({ length: n + 1 }, (_, i) => {
  const a = rot + dir * (i / n) * vueltas * 2 * Math.PI;
  const r = R * (1 - (i / n) * 0.9);
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as Pt;
});
// cinta de ancho variable alrededor de una línea central
const cintaPath = (pts: Pt[], W: number, perfil: (u: number) => number) => {
  const n = pts.length;
  const izq: Pt[] = [], der: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l, w = (W * perfil(i / (n - 1))) / 2;
    izq.push([pts[i][0] + nx * w, pts[i][1] + ny * w]);
    der.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
  }
  return 'M' + [...izq, ...der.reverse()].map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L') + 'Z';
};
const lineaPath = (pts: Pt[]) => 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L');
// rulo que sigue a una curva: empieza en E con la dirección d
const ruloPts = (E: Pt, d: Pt, R: number, vueltas: number, dir: number): Pt[] => {
  const l = Math.hypot(d[0], d[1]) || 1;
  const dx = d[0] / l, dy = d[1] / l;
  const rot = dir === 1 ? Math.atan2(-dx, dy) : Math.atan2(dx, -dy);
  return espiralPts(E[0] - R * Math.cos(rot), E[1] - R * Math.sin(rot), R, vueltas, dir, rot).slice(1);
};
const ramaPts = (S: Pt, c1: Pt, c2: Pt, E: Pt, R: number, vueltas: number, dir: number): Pt[] => {
  const b = bezier(S, c1, c2, E);
  const a = b[b.length - 2], z = b[b.length - 1];
  return [...b, ...ruloPts(E, [z[0] - a[0], z[1] - a[1]], R, vueltas, dir)];
};
const enPunto = (pts: Pt[], u: number): Pt => pts[Math.round(u * (pts.length - 1))];
const perfilFino = (u: number) => Math.pow(Math.max(0, 1 - u), 0.7);
const perfilTallo = (u: number) => 0.15 + 0.85 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.05)), 0.6) * (1 - u * 0.6);
const FILIGRANA = (() => {
  const V1 = bezier([74, 214], [82, 176], [156, 168], [138, 112]);
  const V2 = bezier([138, 112], [124, 82], [150, 62], [122, 34]);
  const tallo: Pt[] = [...V1, ...V2.slice(1)];
  const ramas: Pt[][] = [
    ramaPts(enPunto(tallo, 0.16), [64, 190], [50, 176], [56, 160], 20, 1.6, 1),
    ramaPts(enPunto(tallo, 0.36), [112, 156], [88, 150], [76, 132], 24, 1.7, 1),
    ramaPts(enPunto(tallo, 0.58), [128, 112], [108, 104], [96, 88], 20, 1.6, 1),
    ramaPts(enPunto(tallo, 0.8), [128, 70], [112, 62], [104, 52], 13, 1.5, 1),
  ];
  // zarcillo que sale del extremo superior izquierdo
  const extra1: Pt[][] = [
    ramaPts([50, 70], [50, 54], [58, 40], [78, 42], 13, 1.7, 1),
    ramaPts([56, 54], [48, 46], [50, 34], [62, 32], 8, 1.5, -1),
    // el mismo zarcillo de arriba, pero invertido verticalmente (espejado y pegado al de arriba)
    ramaPts([50, 71], [50, 86], [56, 98], [68, 96], 11, 1.6, -1),
  ];
  const extra2: Pt[][] = [];
  return { tallo, ramas, extra1, extra2 };
})();

function Diseno({ capa, uid }: { capa: CapaCamiseta; uid: string }) {
  const cs = coloresDe(capa);
  const k = cs.length;
  const col = (i: number) => cs[i % k]; // los colores se reparten en ciclo entre las partes del diseño
  const extra = (i: number) => (k > i ? cs[i] : null); // color de acento i (solo si se eligió)
  const c1 = extra(1);
  const c2 = extra(2);
  const costura = cs.slice(2); // colores de la costura central (mitades y cuartos): de 1 a 3 franjas
  const ancho = costura.length === 1 ? 10 : 6;
  // mitades y cuartos: el color 1 pinta una parte, lo demás es el color de fondo; los colores 2 a 4 son la costura y el 5, unas líneas en los hombros
  const costuraMC = cs.slice(1, 4);
  const anchoMC = costuraMC.length === 1 ? 10 : 6;
  const lineasHombro = cs[4] && [(x: number) => x, (x: number) => 200 - x].map((m, kk) => <g key={`lh${kk}`}>{[[52, 27, 78, 19], [51, 31, 76, 23]].map(([x1, y1, x2, y2], n) => <line key={n} x1={m(x1)} y1={y1} x2={m(x2)} y2={y2} stroke={cs[4]} strokeWidth={1.5} />)}</g>);
  switch (capa.diseno) {
    case 'franjas': {
      // dos franjas con 1 o 2 colores; con 3 o más, siempre tres: el color 4 pinta el hueco entre la 1.ª y la 2.ª y el 5, el hueco entre la 2.ª y la 3.ª
      const n = k <= 2 ? 2 : 3;
      const w = n === 2 ? 19.2 : 96 / (2 * n + 1);
      return (<g>{Array.from({ length: n }, (_, i) => <rect key={i} x={n === 2 ? (i === 0 ? 71.2 : 109.6) : 52 + w * (1 + 2 * i)} y={0} width={w} height={200} fill={col(i)} />)}{n === 3 && cs[3] && <rect x={52 + 2 * w} y={0} width={w} height={200} fill={cs[3]} />}{n === 3 && cs[4] && <rect x={52 + 4 * w} y={0} width={w} height={200} fill={cs[4]} />}</g>);
    }
    case 'franjasFinas': {
      // con 2 o más colores, siete bastones: pares del primer color; el del medio del segundo;
      // el color 3 pinta el 1.º y el 3.º del segundo color; el color 4 agrega una franja horizontal ancha y el 5 su borde
      const franja = cs[3] && <rect x={-10} y={89} width={220} height={38} fill={cs[3]} stroke={cs[4] ?? 'none'} strokeWidth={2.6} />;
      if (k >= 2) {
        const color = (i: number) => i % 2 === 0 ? cs[0] : i === 3 ? cs[1] : cs[2] ?? cs[1];
        return (<g>{[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={54.5 + 14 * i} y={0} width={7} height={200} fill={color(i)} />)}{franja}</g>);
      }
      return (<g>{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={52 + 16 * i} y={0} width={8} height={200} fill={col(i)} />)}{franja}</g>);
    }
    case 'horizontales': {
      // siempre tres franjas; el color 4 pinta el hueco entre la 1.ª y la 2.ª, y el 5, el hueco entre la 2.ª y la 3.ª
      // (cada pieza se pasa medio punto sobre la vecina para que no se vea la línea de unión entre colores iguales)
      const n = 3;
      const h = 160 / (2 * n);
      return (<g>{Array.from({ length: n }, (_, i) => <rect key={i} x={0} y={20 + (2 * i + 1) * h - 0.5} width={200} height={(i === n - 1 ? h + 40 : h) + 1} fill={col(i)} />)}{cs[3] && <rect x={0} y={20 + 2 * h - 0.5} width={200} height={h + 1} fill={cs[3]} />}{cs[4] && <rect x={0} y={20 + 4 * h - 0.5} width={200} height={h + 1} fill={cs[4]} />}</g>);
    }
    case 'mitades':
      return (<g><rect x="100" y="0" width="100" height="200" fill={col(0)} />{costuraMC.map((c, j) => <rect key={j} x={100 - (costuraMC.length * anchoMC) / 2 + j * anchoMC} y="0" width={anchoMC} height="200" fill={c} />)}{lineasHombro}</g>);
    case 'mitadInferior':
      return (<g><rect x="0" y="104" width="200" height="100" fill={col(0)} />{c1 && <rect x="0" y="0" width="200" height="104" fill={c1} />}{costura.map((c, j) => <rect key={j} x="0" y={104 - (costura.length * ancho) / 2 + j * ancho} width="200" height={ancho} fill={c} />)}</g>);
    case 'faja':
      return (<g>{cs.slice(1, 3).map((c, i) => <g key={i} fill={c}><rect x="0" y={78 - i * 8} width="200" height="9.5" /><rect x="0" y={110.5 + i * 8} width="200" height="9.5" /></g>).reverse()}<rect x="0" y="85.5" width="200" height="27" fill={col(0)} />{cs[4] && [(x: number) => x, (x: number) => 200 - x].map((m, k) => <g key={`f${k}`}>{[[52, 27, 78, 19], [51, 31, 76, 23]].map(([x1, y1, x2, y2], n) => <line key={n} x1={m(x1)} y1={y1} x2={m(x2)} y2={y2} stroke={cs[4]} strokeWidth={1.5} />)}</g>)}{cs[3] && <rect x="0" y="96" width="200" height="6" fill={cs[3]} />}</g>);
    case 'banda': {
      // banda empinada, del hombro izquierdo hacia la cadera derecha; los colores 2 a 4 son filetes a los lados y el 5, una línea por el centro
      const f = (y: number) => 75 + (y - 20) * 0.344;
      const tira = (o: number, w: number) => `${f(-10) + o - w / 2},-10 ${f(-10) + o + w / 2},-10 ${f(200) + o + w / 2},200 ${f(200) + o - w / 2},200`;
      return (<g>{cs.slice(1, 4).map((c, i) => <g key={i} fill={c}><polygon points={tira(-(15 + 7 * i + 3.5), 7)} /><polygon points={tira(15 + 7 * i + 3.5, 7)} /></g>)}<polygon points={tira(0, 30)} fill={col(0)} />{cs[4] && <polygon points={tira(0, 7)} fill={cs[4]} />}</g>);
    }
    case 'bandaDoble': {
      const n = Math.max(2, Math.min(k, 5));
      const paso = n === 2 ? 44 : 34;
      const alto = n === 2 ? 20 : 16;
      return (<g>{Array.from({ length: n }, (_, i) => { const y = (n === 2 ? 40 : 14) + i * paso; return <polygon key={i} fill={col(i)} points={`0,${y} 0,${y + alto} 200,${y + 62 + alto} 200,${y + 62}`} />; })}</g>);
    }
    case 'cuartos': {
      // costura en cruz: el color 2 es el centro; el 3 queda por afuera (a ambos lados) y el 4, por afuera del 3; el 5 son líneas en los hombros
      const [c3, c4, c5] = costuraMC;
      const rw = c4 ? 8 : 10;
      const bw = 4;
      const gw = 3;
      const caja = (v: boolean, d: number, w: number, c: string, key: string) => v
        ? <rect key={key} x={100 + d} y="0" width={w} height="200" fill={c} />
        : <rect key={key} x="0" y={100 + d} width="200" height={w} fill={c} />;
      // primero lo de más afuera y al final el centro, así el centro cruza sin cortes
      const lados = (v: boolean, d: number, w: number, c: string | undefined, k2: string) => c ? [caja(v, -d - w, w, c, `${k2}1`), caja(v, d, w, c, `${k2}2`)] : null;
      const d4 = rw / 2;
      const d5 = c4 ? d4 + bw : d4;
      return (<g><rect x="0" y="0" width="100" height="100" fill={col(0)} /><rect x="100" y="100" width="100" height="100" fill={col(0)} />{lados(true, d5, gw, c5, 'g5v')}{lados(false, d5, gw, c5, 'g5h')}{lados(true, d4, bw, c4, 'g4v')}{lados(false, d4, bw, c4, 'g4h')}{c3 && [caja(true, -rw / 2, rw, c3, 'cv'), caja(false, -rw / 2, rw, c3, 'ch')]}{lineasHombro}</g>);
    }
    case 'franjaCentral':
      return (<g><rect x="86" y="0" width="28" height="200" fill={col(0)} />{cs.slice(1, 4).map((c, i) => <g key={i} fill={c}><rect x={78 - i * 9} y="0" width="6" height="200" /><rect x={116 + i * 9} y="0" width="6" height="200" /></g>)}{cs[4] && <rect x="98.5" y="0" width="3" height="200" fill={cs[4]} />}</g>);
    case 'franjaDoble':
      return (<g><rect x="84" y="0" width="9" height="200" fill={col(0)} /><rect x="107" y="0" width="9" height="200" fill={col(1)} />{c2 && <g><rect x="68" y="0" width="9" height="200" fill={c2} /><rect x="123" y="0" width="9" height="200" fill={extra(3) ?? c2} /></g>}{extra(4) && <rect x="96" y="0" width="8" height="200" fill={extra(4) as string} />}</g>);
    case 'aros': {
      // ocho aros finos que se repiten con los colores 1 a 4; el color 5 es el borde de todos los aros
      const colores = cs.length >= 5 ? cs.slice(0, 4) : cs;
      return (<g>{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={-5} y={30 + i * 20} width={210} height={9} fill={colores[i % colores.length]} stroke={cs[4] ?? 'none'} strokeWidth={1.6} />)}</g>);
    }
    case 'diagonales':
      return (<g transform="rotate(-32 100 100)">{Array.from({ length: 14 }, (_, i) => <rect key={i} x={-60 + i * 22} y={-60} width={9} height={320} fill={col(i)} />)}</g>);
    case 'v':
      // los tres primeros colores no se mueven; el 4 y el 5 se agregan por encima (afuera del V)
      return (<g>{cs.map((c, i) => { const y = i < 3 ? 44 + i * 22 : i === 3 ? 22 : 0; return <polygon key={i} fill={c} points={`40,${y - 17} 100,${y + 68} 160,${y - 17} 160,${y - 1} 100,${y + 84} 40,${y - 1}`} />; })}</g>);
    case 'hombros':
      return (<g><polygon points="40,0 160,0 160,52 100,66 40,52" fill={col(0)} />{cs.slice(1).map((c, i) => <polygon key={i} fill={c} points={`40,${52 + i * 8} 100,${66 + i * 8} 160,${52 + i * 8} 160,${60 + i * 8} 100,${74 + i * 8} 40,${60 + i * 8}`} />)}</g>);
    case 'degradado': {
      const orden = k === 1 ? [] : [...cs.slice(1).reverse(), cs[0]]; // arriba el último color y abajo el primero
      const paradas = k === 1 ? [{ o: 0.25, c: cs[0], a: 0 }, { o: 1, c: cs[0], a: 1 }] : orden.map((c, i) => ({ o: i / (orden.length - 1), c, a: 1 }));
      return (
        <g>
          <defs>
            <linearGradient id={`dg${uid}`} x1="0" x2="0" y1="0.1" y2="1">
              {paradas.map((p, i) => <stop key={i} offset={p.o} stopColor={p.c} stopOpacity={p.a} />)}
            </linearGradient>
          </defs>
          <rect x="40" y="0" width="120" height="200" fill={`url(#dg${uid})`} />
        </g>
      );
    }
    case 'tablero':
      return (<g>{Array.from({ length: 28 }, (_, n) => { const i = n % 4; const j = Math.floor(n / 4); const par = (i + j) % 2 === 0; if (k === 1 && !par) return null; return <rect key={n} x={52 + i * 24} y={20 + j * 23} width={24} height={23} fill={k === 1 ? cs[0] : cs[(i + j) % k]} />; })}</g>);
    case 'rombos':
      return (<g>{Array.from({ length: 20 }, (_, n) => { const i = n % 4; const j = Math.floor(n / 4); const cx = 64 + i * 24; const cy = 40 + j * 32 + (i % 2 ? 16 : 0); return <polygon key={n} fill={col(n)} points={`${cx},${cy - 12} ${cx + 10},${cy} ${cx},${cy + 12} ${cx - 10},${cy}`} />; })}</g>);
    case 'mitadDiagonal': {
      const an = costuraMC.length === 1 ? 15 : 10; // franjas de costura más anchas que en otros diseños
      return (<g>
        <polygon points="40,0 200,0 200,200 160,200" fill={col(0)} />
        {costuraMC.map((c, j) => { const o = -(costuraMC.length * an) / 2 + j * an; return <polygon key={j} fill={c} points={`${40 + o},0 ${40 + o + an},0 ${160 + o + an},200 ${160 + o},200`} />; })}
        {lineasHombro}
      </g>);
    }
    case 'cruz': {
      // el color 5 es una línea fina por el centro de los brazos de la cruz (los colores 1 a 4 son los anillos)
      const cc = cs.slice(0, 4);
      const kk = cc.length;
      return (<g>{[...cc].reverse().map((c, r) => { const i = kk - 1 - r; const pad = i * 5; return <g key={i} fill={c}><rect x={68 - pad} y="0" width={16 + 2 * pad} height="200" /><rect x="0" y={74 - pad} width="200" height={16 + 2 * pad} /></g>; })}{cs[4] && <g fill={cs[4]}><rect x="73" y="0" width="6" height="200" /><rect x="0" y="79" width="200" height="6" /></g>}</g>);
    }
    case 'ondas':
      return (<g fill="none" strokeWidth="14">{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} stroke={col(i)} d={`M-10 ${34 + i * 26} Q15 ${22 + i * 26} 40 ${34 + i * 26} T90 ${34 + i * 26} T140 ${34 + i * 26} T190 ${34 + i * 26} T240 ${34 + i * 26}`} />)}</g>);
    case 'zigzag':
      return (<g fill="none" strokeWidth="11" strokeLinejoin="miter">{[0, 1, 2, 3, 4].map((i) => { const y = 40 + i * 30; return <polyline key={i} stroke={col(i)} points={Array.from({ length: 11 }, (_, n) => `${30 + n * 14},${y + (n % 2 ? 12 : 0)}`).join(' ')} />; })}</g>);
    case 'vInv':
      return (<g>{cs.map((c, i) => { const y = 36 + i * 22; return <polygon key={i} fill={c} points={`52,${y + 68} 100,${y} 148,${y + 68} 148,${y + 84} 100,${y + 16} 52,${y + 84}`} />; })}</g>);
    case 'lunares':
      return (<g>{Array.from({ length: 5 }, (_, j) => (j % 2 ? [76, 100, 124] : [64, 88, 112, 136]).map((cx, i) => <circle key={`${j}${i}`} cx={cx} cy={38 + j * 30} r={9} fill={col(j * 4 + i)} />))}</g>);
    case 'cincoFranjas':
      // cinco franjas verticales parejas: la 2 y la 4 con el color 1 (las otras dejan ver el fondo);
      // el color 2 es el borde interno de esas franjas el color 3 una fila de rombos por el centro de cada una y el color 4 un zigzag fino por el centro de las franjas del color de fondo. El color 5 es una faja horizontal ancha a la altura del escudo (igual que la del diseño de letras KANG).
      return (
        <g>
          {[1, 3].map((i) => (
            <g key={i}>
              <rect x={40 + i * 24} y={0} width={24} height={200} fill={col(0)} />
              {cs[2] && Array.from({ length: 10 }, (_, k) => 14 + k * 20).map((y) => <polygon key={y} fill={cs[2]} points={`${52 + i * 24},${y - 8} ${52 + i * 24 + 5.5},${y} ${52 + i * 24},${y + 8} ${52 + i * 24 - 5.5},${y}`} />)}
              {cs[1] && <g fill={cs[1]}><rect x={40 + i * 24} y={0} width={2.5} height={200} /><rect x={40 + i * 24 + 21.5} y={0} width={2.5} height={200} /></g>}
            </g>
          ))}
          {cs[3] && [0, 2, 4].map((i) => <polyline key={`z${i}`} fill="none" stroke={cs[3]} strokeWidth={1.8} strokeLinejoin="miter" points={Array.from({ length: 22 }, (_, k) => `${52 + i * 24 + (k % 2 ? 5 : -5)},${k * 10}`).join(' ')} />)}
          {cs[4] && <rect x={0} y={47} width={200} height={30} fill={cs[4]} />}
        </g>
      );
    case 'zigzagAscendente': {
      // bandas en zigzag que suben hacia la derecha y cruzan todo el pecho, una por color (grosor vertical constante);
      // el color 4 son los filetes que las separan, justo sobre el límite entre bandas; el 5 pinta todo lo que queda debajo de la última banda
      const pts = (off: number) => Array.from({ length: 15 }, (_, j) => { const n = j - 7; return [100 + n * 18, 92 + off - n * 5 + (n % 2 ? -10 : 0)]; });
      const str = (a: number[][]) => a.map((q) => q.join(',')).join(' ');
      const H = 12;
      const bandas = cs.slice(0, 3);
      const filete = (i: number, c?: string) => c ? <polyline key={`f${i}`} fill="none" stroke={c} strokeWidth="2.6" strokeLinejoin="miter" points={str(pts((i + 1) * H))} /> : null;
      return (
        <g>
          {cs[4] && <polygon fill={cs[4]} points={str([...pts(3 * H), [226, 400], [-26, 400]])} />}
          {bandas.map((c, i) => <polygon key={i} fill={c} points={str([...pts(i * H), ...pts((i + 1) * H).reverse()])} />)}
          {filete(0, cs[3])}{filete(1, cs[3])}
        </g>
      );
    }
    case 'franjasHombro': {
      // tres franjas anchas sobre el pecho y los hombros, con punta al centro; la primera cubre todo lo de arriba.
      // Los colores 4 y 5 son los filetes que separan las franjas.
      const banda = (i: number) => { const y = 22 + i * 18; return `0,${y} 100,${y + 12} 200,${y} 200,${y + 18} 100,${y + 30} 0,${y + 18}`; };
      const filete = (i: number, c?: string) => c ? <polyline key={`f${i}`} fill="none" stroke={c} strokeWidth="3" points={`0,${40 + i * 18} 100,${52 + i * 18} 200,${40 + i * 18}`} /> : null;
      return (
        <g>
          {cs[0] && <polygon fill={cs[0]} points="0,-10 200,-10 200,40 100,52 0,40" />}
          {cs.slice(1, 3).map((c, i) => <polygon key={i} fill={c} points={banda(i + 1)} />)}
          {filete(0, cs[3])}{filete(1, cs[4] ?? cs[3])}
        </g>
      );
    }
    case 'puntasSuperiores': {
      // dos puntas largas desde los hombros (con filo fino de otro color), punta central desde el cuello
      const c1 = col(0), c2 = cs[1], c3 = cs[2] ?? cs[0];
      return (
        <g>
          {c2 && <g fill={c2}><polygon points="56,20 63,20 88,146 84,146" /><polygon points="144,20 137,20 112,146 116,146" /></g>}
          <g fill={c1}><polygon points="63,20 85,20 88,146" /><polygon points="137,20 115,20 112,146" /></g>
          {cs[4] && <g fill={cs[4]}><polygon points="70,20 77,20 86,116" /><polygon points="130,20 123,20 114,116" /></g>}
          <polygon fill={c3} points="90,20 110,20 100,146" />
          {cs[3] && <polygon fill={cs[3]} points="94,20 106,20 100,98" />}
        </g>
      );
    }
    case 'rombosLateral': {
      // franja de rombos tipo argyle en el costado izquierdo del pecho: tres columnas que encajan entre sí y dejan el borde dentado
      const c1 = col(0), c2 = cs[1], c3 = cs[2], c4 = cs[3], c5 = cs[4];
      const rombo = (cx: number, cy: number, w: number, h: number) => `${cx - w},${cy} ${cx},${cy - h} ${cx + w},${cy} ${cx},${cy + h}`;
      const filas = (y0: number) => Array.from({ length: 6 }, (_, j) => y0 + j * 34);
      const cols3 = [{ x: 62, y0: 20, c: c1 }, { x: 73, y0: 3, c: c1 }, { x: 84, y0: 20, c: c4 ?? c1 }];
      return (
        <g>
          <g stroke={c5} strokeWidth={c5 ? 1.6 : 0} strokeLinejoin="miter">
            {cols3.map((k2, i) => filas(k2.y0).map((y) => <polygon key={`a${i}${y}`} fill={k2.c} points={rombo(k2.x, y, 11, 17)} />))}
          </g>
          {c2 && <g fill={c2}>{cols3.map((k2, i) => filas(k2.y0).map((y) => <polygon key={`b${i}${y}`} points={rombo(k2.x, y, 6, 9.5)} />))}</g>}
          {c3 && <g fill={c3}>{cols3.map((k2, i) => filas(k2.y0).map((y) => <polygon key={`c${i}${y}`} points={rombo(k2.x, y, 2.6, 4.2)} />))}</g>}
        </g>
      );
    }
    case 'dameroLateral': {
      // paneles de damero en ambos costados desde la axila, con dos filetes hacia el centro
      const Y0 = 86; // dónde empiezan los paneles (más abajo = paneles más cortos)
      const c1 = col(0), c3 = cs[2];
      const anillos = [{ c: cs[1], t: 3.5, d: 0 }, { c: cs[3], t: 2, d: 3.5 }, { c: cs[4], t: 2, d: 5.5 }];
      const celdas = (x0: number) => Array.from({ length: 13 }, (_, r) => [0, 1].map((c) => {
        const cc = (r + c) % 2 === 0 ? c1 : c3;
        return cc ? <rect key={`${x0}${r}${c}`} x={x0 + c * 10} y={Y0 + r * 10} width={10} height={10} fill={cc} /> : null;
      }));
      return (
        <g>
          {celdas(50)}{celdas(130)}
          {anillos.map((r, i) => r.c && (
            <g key={`an${i}`} fill={r.c}>
              <rect x={70 + r.d} y={Y0 - r.d - r.t} width={r.t} height={130 + r.d + r.t} />
              <rect x={50} y={Y0 - r.d - r.t} width={20 + r.d + r.t} height={r.t} />
              <rect x={130 - r.d - r.t} y={Y0 - r.d - r.t} width={r.t} height={130 + r.d + r.t} />
              <rect x={130 - r.d - r.t} y={Y0 - r.d - r.t} width={20 + r.d + r.t} height={r.t} />
            </g>
          ))}
        </g>
      );
    }
    case 'cunasHombro': {
      // franjas diagonales que bajan desde el cuello hasta la costura de la manga, de afuera hacia adentro:
      // color 3, color 2, color 1 y su borde interno (color 4); el color 5 es una tira más junto al color 1 que lo ensancha hacia el centro.
      const EXTRA = 9; // ancho de la tira del color 5, que ensancha la del color 1 hacia el centro sin tocar las demás
      const orden: [string | undefined, number][] = [[cs[2] ?? cs[1] ?? col(0), 10], [cs[1] ?? col(0), 14], [col(0), 18], [cs[4], EXTRA], [cs[3], 5]];
      const lista = orden.filter(([c]) => c) as [string, number][];
      const total = 42; // 10 + 14 + 18: las tiras de los colores 1 a 3 no cambian de tamaño al agregar el 4 y el 5, que se suman hacia el centro
      let t = 52;
      const abajo = (x: number): [number, number] => { const len = 46 + 0.6 * (x - 50); return [x - 0.5 * len, 18 + 0.87 * len]; };
      const tiras = lista.map(([c, w], i) => {
        const t0 = t;
        t += (w / total) * 46;
        const [x0, y0] = abajo(t0), [x1, y1] = abajo(t);
        // la última (la del color 1) sigue después recta hacia abajo, por el costado, hasta el borde de la camiseta
        const ultima = i >= 2; // desde la tira del color 1 hacia adentro
        return { c, i, pts: ultima ? [[t0, 18], [t, 18], [x1, y1], [x1, 210], [x0, 210], [x0, y0]] : [[t0, 18], [t, 18], [x1, y1], [x0, y0]] };
      });
      const lado = (m: (x: number) => number, k: string) => (
        <g key={k}>{tiras.map((q) => <polygon key={q.i} fill={q.c} points={q.pts.map(([x, y]) => `${m(x)},${y}`).join(' ')} />)}</g>
      );
      return <g>{lado((x) => x, 'i')}{lado((x) => 200 - x, 'd')}</g>;
    }
    case 'vAncha': {
      // banda ancha en V sobre el pecho (color 1); el color 2 son los bordes de la V;
      // el color 3 son dos franjas verticales debajo de la V, el color 4 el contorno de esas franjas y el color 5 una línea por el medio de la V
      const sup = '-40,-19 100,57 240,-19', inf = '-40,23 100,99 240,23';
      const yInf = (x: number) => 99 - 0.5429 * Math.abs(x - 100);
      const franjas: [number, number][] = [[71, 90], [110, 129]];
      return (
        <g>
          <polygon fill={col(0)} points={`${sup} ${inf.split(' ').reverse().join(' ')}`} />
          {cs[4] && <polyline fill="none" stroke={cs[4]} strokeWidth={3} strokeLinejoin="miter" points="-40,2 100,78 240,2" />}
          {(cs[2] || cs[3]) && franjas.map(([a, b]) => (
            <g key={a}>
              <polygon fill={cs[2] ?? 'none'} points={`${a},${yInf(a)} ${b},${yInf(b)} ${b},240 ${a},240`} />
              {cs[3] && <polyline fill="none" stroke={cs[3]} strokeWidth={2.4} strokeLinejoin="miter" points={`${a},${yInf(a)} ${a},240 ${b},240 ${b},${yInf(b)}`} />}
            </g>
          ))}
          {cs[1] && (
            <g fill="none" stroke={cs[1]} strokeWidth={5} strokeLinejoin="miter">
              <polyline points={sup} />
              <polyline points={inf} />
            </g>
          )}
        </g>
      );
    }
    case 'fuego': {
      // llamas que suben desde el borde de abajo: cada color es una capa más chica por delante de la anterior
      // (color 1 la más alta, hasta el color 3 el corazón); el color 4 son dos filetes finos sobre los hombros, junto al cuello, y el color 5 chispas sobre las llamas
      const pesos = [[1, 0.7, 0.95, 0.6, 1, 0.75], [0.8, 1, 0.65, 0.95, 0.7, 0.9], [1, 0.7, 0.9, 0.75, 1, 0.8], [0.85, 1, 0.7, 0.9, 0.8, 0.95]];
      const alturas = [150, 114, 82, 52];
      const base = 206;
      const capa = (k: number) => {
        const n = 4 + (k % 2); // cantidad de lenguas
        const ancho = 124 / n;
        const x0 = 38;
        const H = alturas[k];
        let d = `M${x0 - 6} ${base + 20} L${x0 - 6} ${base - H * 0.18}`;
        for (let i = 0; i < n; i++) {
          const xa = x0 + i * ancho, xb = xa + ancho;
          const dir = (i + k) % 2 ? 1 : -1; // hacia qué lado se curva la punta
          const xt = xa + ancho * 0.5 + dir * ancho * 0.3;
          const h = H * pesos[k][i % 6];
          const yt = base - h;
          const yv = base - H * 0.2;
          const dh = yv - yt;
          // lengua de fuego: un lado panzón, el otro cóncavo, con la punta torcida
          d += ` C${xa - ancho * 0.2} ${yv - dh * 0.35} ${xt - dir * ancho * 0.5} ${yt + dh * 0.5} ${xt} ${yt} C${xt + dir * ancho * 0.05} ${yt + dh * 0.35} ${xb + ancho * 0.25} ${yv - dh * 0.25} ${xb} ${yv}`;
        }
        d += ` L${x0 + 124 + 6} ${base - H * 0.18} L${x0 + 124 + 6} ${base + 20} Z`;
        return <path key={k} d={d} fill={cs[k]} />;
      };
      const chispas = cs[4] ? [[62, 96, 3], [138, 88, 2.4], [100, 70, 3.2], [82, 118, 2], [122, 112, 2.4], [48, 130, 1.8], [152, 126, 1.8]] : [];
      return (
        <g>
          {[0, 1, 2].filter((k) => cs[k]).map(capa)}
          {cs[3] && [(x: number) => x, (x: number) => 200 - x].map((m, j) => (
            <g key={`h${j}`}>
              {[[52, 27, 78, 19], [51, 31, 76, 23]].map(([x1, y1, x2, y2], i) => <line key={i} x1={m(x1)} y1={y1} x2={m(x2)} y2={y2} stroke={cs[3]} strokeWidth={1.5} />)}
            </g>
          ))}
          {chispas.map(([x, y, r], i) => <polygon key={`c${i}`} fill={cs[4]} points={`${x},${y - r * 1.6} ${x + r},${y} ${x},${y + r * 1.6} ${x - r},${y}`} />)}
        </g>
      );
    }
    case 'filigrana': {
      // enredadera barroca con volutas que se afinan en punta: color 1 las cintas, color 2 su contorno,
      // color 3 dos zarcillos que salen del costado izquierdo, color 4 el contorno de esos zarcillos
      // y color 5 dos filetes finos sobre los hombros, junto al cuello
      const { tallo, ramas, extra1 } = FILIGRANA;
      const bordeZarcillo = cs[3] ? { stroke: cs[3], strokeWidth: 1.5, strokeLinejoin: 'round' as const } : {};
      const borde = cs[1] ? { stroke: cs[1], strokeWidth: 1.3, strokeLinejoin: 'round' as const } : {};
      const hombro = (m: (x: number) => number, k: string) => cs[4] && (
        <g key={k}>
          {[[52, 27, 78, 19], [51, 31, 76, 23]].map(([x1, y1, x2, y2], i) => <line key={i} x1={m(x1)} y1={y1} x2={m(x2)} y2={y2} stroke={cs[4]} strokeWidth={1.5} />)}
        </g>
      );
      return (
        <g>
          {hombro((x) => x, 'hi')}{hombro((x) => 200 - x, 'hd')}
          <g transform="translate(7 0)">
            {ramas.map((t, i) => <path key={`r${i}`} d={cintaPath(t, 9, perfilFino)} fill={col(0)} {...borde} />)}
            <path d={cintaPath(tallo, 12, perfilTallo)} fill={col(0)} {...borde} />
          </g>
          {cs[2] && extra1.map((t, i) => <path key={`z${i}`} d={cintaPath(t, i === 1 ? 7 : 9, perfilFino)} fill={cs[2]} {...bordeZarcillo} />)}
        </g>
      );
    }
    case 'hombrosZigzag': {
      // tres tiras por lado que salen de los costados, inclinadas hacia abajo y al centro, con la punta en zigzag:
      // color 1 las tres tiras, color 2 la tira del medio, color 3 la tercera tira,
      // color 4 los filetes junto al cuello y color 5 el borde de las tiras
      const D: Pt = [0.66, 0.75]; // hacia abajo y hacia el centro
      const U: Pt = [0, 1]; // a lo largo del costado de la camiseta
      const tiras = [
        { x: 48, y: 64, largo: 66, c: col(0) },
        { x: 48, y: 77, largo: 54, c: cs[1] ?? col(0) },
        { x: 48, y: 90, largo: 42, c: cs[2] ?? col(0) },
      ];
      const ancho = 11;
      const lado = (m: (x: number) => number, k: string) => (
        <g key={k}>
          {tiras.map((t, i) => {
            const p0: Pt = [t.x, t.y], p1: Pt = [t.x + U[0] * ancho, t.y + U[1] * ancho];
            const e0: Pt = [p0[0] + D[0] * t.largo, p0[1] + D[1] * t.largo], e1: Pt = [p1[0] + D[0] * t.largo, p1[1] + D[1] * t.largo];
            // punta en zigzag: cuatro dientes entre el borde izquierdo y el derecho
            const diente = Array.from({ length: 5 }, (_, j): Pt => {
              const f = j / 4, off = j % 2 ? -5 : 0;
              return [e1[0] + (e0[0] - e1[0]) * f + D[0] * off, e1[1] + (e0[1] - e1[1]) * f + D[1] * off];
            });
            const pts: Pt[] = [p0, p1, ...diente];
            return (
              <g key={i}>
                <polygon fill={t.c} stroke={cs[4] ?? 'none'} strokeWidth={1.4} strokeLinejoin="round" points={pts.map(([x, y]) => `${m(x).toFixed(1)},${y.toFixed(1)}`).join(' ')} />
              </g>
            );
          })}
          {cs[3] && [[52, 27, 78, 19], [51, 31, 76, 23]].map(([x1, y1, x2, y2], i) => <line key={`f${i}`} x1={m(x1)} y1={y1} x2={m(x2)} y2={y2} stroke={cs[3]} strokeWidth={1.5} />)}
        </g>
      );
      return <g>{lado((x) => x, 'i')}{lado((x) => 200 - x, 'd')}</g>;
    }
    case 'raglanLateral': {
      // una línea curva que baja desde el cuello hasta la axila y piezas en forma de gota sobre los costados:
      // color 1 la línea del hombro, color 2 la gota de arriba, color 3 la gota larga de abajo,
      // color 4 la media luna bajo el cuello y color 5 unas rayas verticales muy finas por todo el cuerpo
      const lado = (m: (x: number) => number, k: string) => {
        const P = (x: number, y: number) => `${m(x).toFixed(1)} ${y}`;
        return (
          <g key={k}>
            <path fill={col(0)} d={`M${P(84.5, 12)} L${P(87, 12)} Q${P(56, 24)} ${P(55, 86)} L${P(51, 86)} Q${P(53, 25)} ${P(84.5, 12)} Z`} />
            {cs[1] && <path fill={cs[1]} d={`M${P(60, 80)} Q${P(74, 102)} ${P(59, 126)} Z`} />}
            {cs[2] && <path fill={cs[2]} d={`M${P(60, 130)} Q${P(74, 154)} ${P(70, 184)} Q${P(55, 162)} ${P(60, 130)} Z`} />}
          </g>
        );
      };
      return (
        <g>
          {cs[4] && Array.from({ length: 9 }, (_, i) => 52 + i * 12).map((x) => <line key={x} x1={x} y1={26} x2={x} y2={200} stroke={cs[4]} strokeWidth={0.6} />)}
          {lado((x) => x, 'i')}{lado((x) => 200 - x, 'd')}
          {cs[3] && <path fill={cs[3]} d="M76 38 Q100 56 124 38 Q100 47 76 38 Z" />}
        </g>
      );
    }
    case 'camuflaje': {
      // manchas tipo tigre: color 1 las manchas grandes, color 2 las medianas, color 3 puntitos,
      // color 4 tajos finos y color 5 la parte de abajo lisa (desde los 3/4 de la altura)
      const { grandes, medianas, puntos, tajos } = CAMUFLAJE;
      return (
        <g>
          {grandes.map((d, i) => <path key={`g${i}`} d={d} fill={col(0)} />)}
          {cs[1] && medianas.map((d, i) => <path key={`m${i}`} d={d} fill={cs[1]} />)}
          {cs[2] && puntos.map((q, i) => <ellipse key={`p${i}`} cx={q.x} cy={q.y} rx={q.rx} ry={q.ry} fill={cs[2]} />)}
          {cs[3] && tajos.map((d, i) => <path key={`t${i}`} d={d} fill={cs[3]} />)}
          {cs[4] && <rect x="0" y="80" width="200" height="140" fill={cs[4]} />}
        </g>
      );
    }
    case 'vTriple': {
      // bandas paralelas con el mismo recorrido, cada una 10 puntos más abajo que la anterior:
      // 1) diagonal desde el hombro izquierdo hasta la punta, 2) un tramo corto hacia arriba y otro horizontal,
      // 3) diagonal hasta el hombro derecho. Color 1 la primera banda y la tercera (si no hay color 3), color 2 la del medio,
      // color 3 la tercera, color 4 una cuarta banda debajo y color 5 todo lo que queda hasta abajo de la camiseta
      const base: [number, number][] = [[35, 5.6], [86, 72], [92, 62], [118, 62], [165, 14.7]];
      const H = 10;
      const sub = (k: number) => base.map(([x, y]) => [x, y + H * k] as [number, number]);
      const banda = (k: number, c: string | undefined) => {
        if (!c) return null;
        const pts = [...sub(k), ...sub(k + 1).reverse()];
        return <polygon key={k} fill={c} points={pts.map(([x, y]) => `${x},${y}`).join(' ')} />;
      };
      const filas = cs[3] ? 4 : 3;
      return (
        <g>
          {banda(0, col(0))}{banda(1, cs[1] ?? col(0))}{banda(2, cs[2] ?? col(0))}{banda(3, cs[3])}
          {cs[4] && <polygon fill={cs[4]} points={[...sub(filas), [165, 300], [35, 300]].map(([x, y]) => `${x},${y}`).join(' ')} />}
        </g>
      );
    }
    case 'letrasKang': {
      // letras de fondo: color 1 el carácter coreano 강 (dibujado con líneas) repetido como patrón, color 2 un color liso
      // desde arriba hasta un corte horizontal, color 3 el borde inferior de ese corte, color 4 el color liso de arriba, desde los hombros hasta donde empieza el color 2
      // y color 5 una franja vertical ancha en el centro que cruza toda la zona de arriba (colores 4 y 2)
      const INICIO = 47; // dónde empieza el color liso (debajo de los hombros)
      const CORTE = 77;
      const fuente = 'sans-serif';
      // patrón: filas de caracteres escalonadas por toda la camiseta (el escudo y la marca van encima)
      const filas = [49, 75, 101, 127, 153, 179];
      const glifos: [number, number][] = [];
      filas.forEach((y, f) => {
        (f % 2 ? [68.5, 89.5, 110.5, 131.5] : [58, 79, 100, 121, 142]).forEach((x) => {
          glifos.push([x, y]);
        });
      });
      return (
        <g>
          {glifos.map(([x, y], i) => (
            <g key={`h${i}`} transform={`translate(${x - 20 * 0.4} ${y - 42 * 0.4}) scale(0.4)`} fill="none" stroke={col(0)} strokeWidth={6} strokeLinejoin="miter">
              <path d="M3 6 H20 Q20 17 10 27" />
              <line x1="29" y1="1" x2="29" y2="27" />
              <line x1="29" y1="14" x2="37" y2="14" />
              <circle cx="20" cy="35" r="6.3" />
            </g>
          ))}
          {cs[3] && <rect x={0} y={0} width={200} height={INICIO + 1} fill={cs[3]} />}
          {cs[1] && <rect x={0} y={INICIO} width={200} height={CORTE - INICIO} fill={cs[1]} />}
          {cs[4] && <rect x={88} y={0} width={24} height={CORTE} fill={cs[4]} />}
          {cs[2] && <rect x={0} y={CORTE} width={200} height={3} fill={cs[2]} />}
        </g>
      );
    }
    case 'estrella': {
      // una estrella grande de cinco puntas en el pecho: color 1 la estrella, color 2 su contorno grueso,
      // color 3 una estrella más chica adentro, color 4 cuatro estrellitas alrededor
      const estrella = (cx: number, cy: number, R: number, r: number, giro = 0) => Array.from({ length: 10 }, (_, k) => {
        const a = -Math.PI / 2 + giro + (k * Math.PI) / 5, rad = k % 2 ? r : R;
        return `${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`;
      }).join(' ');
      const CX = 100, CY = 108;
      return (
        <g>
          {/* estrellas concéntricas: el color 1 es la más chica y cada color nuevo agrega una más grande por detrás */}
          {(() => {
            const n = Math.min(3, Math.max(1, cs.length));
            return Array.from({ length: n }, (_, k) => n - 1 - k).map((k) => {
              const R = 58 - (n - 1 - k) * 18;
              return <polygon key={`s${k}`} fill={k === 0 ? col(0) : cs[k]} points={estrella(CX, CY, R, R * 0.42)} />;
            });
          })()}
          {cs[3] && (
            <>
              {/* medias estrellas que salen de los hombros: solo se ve la mitad inferior */}
              <clipPath id="estrellaMitadHombros"><rect x={0} y={22} width={200} height={60} /></clipPath>
              <g clipPath="url(#estrellaMitadHombros)">
                {[64, 136].map((x) => <polygon key={`h${x}`} fill={cs[3]} stroke={cs[4] ?? 'none'} strokeWidth={cs[4] ? 3.5 : 0} strokeLinejoin="miter" points={estrella(x, 22, 24, 24 * 0.42)} />)}
              </g>
            </>
          )}
        </g>
      );
    }
    case 'panelesLaterales': {
      // Paneles laterales: c1 cuñas que bajan del hombro por el costado, c2 filete de cintura, c3 triangulitos que salen del cuello, c4 relleno del hueco entre el color 1 y la línea del color 2, c5 relleno de todo lo que queda de la línea del color 2 para abajo
      const panel = (m: number) => {
        const X = (x: number) => (m === 1 ? x : 200 - x);
        return `M${X(59)} 69 L${X(50)} 84 L${X(74)} 145 Z`;
      };
      return (
        <g>
          {cs[4] && <rect x={0} y={148.5} width={200} height={80} fill={cs[4]} />}
          {cs[3] && [1, -1].map((m) => <path key={`h${m}`} d={m === 1 ? 'M44 84 L50 84 L60 100 L74 145 L74 149 L44 149 Z' : 'M156 84 L150 84 L140 100 L126 145 L126 149 L156 149 Z'} fill={cs[3]} />)}
          {[1, -1].map((m) => <path key={`p${m}`} d={panel(m)} fill={col(0)} />)}
          {cs[2] && [1, -1].map((m) => <path key={`t${m}`} d={m === 1 ? 'M80 12 L90 24 L69 38 Z' : 'M120 12 L110 24 L131 38 Z'} fill={cs[2]} />)}
          {cs[1] && [1, -1].map((m) => <rect key={`c${m}`} x={m === 1 ? 50 : 126} y={145} width={24} height={4} fill={cs[1]} />)}
        </g>
      );
    }
    default:
      return null;
  }
}

// Camuflaje tipo tigre: manchas alargadas de borde irregular, generadas siempre igual (semilla fija)
function camuflajeFormas() {
  let sem = 12345;
  const r = () => { sem = (sem * 1664525 + 1013904223) % 4294967296; return sem / 4294967296; };
  const mancha = (cx: number, cy: number, ang: number, len: number, w: number, onda: number) => {
    const N = 14, izq: string[] = [], der: string[] = [];
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    const fase = r() * 6.28;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const o = Math.sin(t * 6.28 * 1.1 + fase) * onda;
      const px = cx + Math.cos(ang) * len * (t - 0.5) + nx * o;
      const py = cy + Math.sin(ang) * len * (t - 0.5) + ny * o;
      const h = w * (0.2 + 0.8 * Math.sin(Math.PI * t)) ;
      const a = h * (0.6 + 0.8 * r()), b = h * (0.6 + 0.8 * r());
      izq.push(`${(px + nx * a).toFixed(1)} ${(py + ny * a).toFixed(1)}`);
      der.push(`${(px - nx * b).toFixed(1)} ${(py - ny * b).toFixed(1)}`);
    }
    return `M${izq.join(' L')} L${der.reverse().join(' L')} Z`;
  };
  const rejilla = (cols: number, filas: number, len: number, w: number, onda: number, ang: number, x0 = 42, x1 = 158, y0 = 22, y1 = 204) => {
    const out: string[] = [];
    for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
      const cx = x0 + ((c + 0.5 + (f % 2) * 0.5) / (cols + 0.5)) * (x1 - x0) + (r() - 0.5) * 10;
      const cy = y0 + ((f + 0.5) / filas) * (y1 - y0) + (r() - 0.5) * 10;
      out.push(mancha(cx, cy, ang + (r() - 0.5) * 0.5, len * (0.7 + 0.6 * r()), w * (0.7 + 0.6 * r()), onda));
    }
    return out;
  };
  const grandes = rejilla(3, 5, 46, 8.5, 4, -0.6);
  const medianas = rejilla(4, 7, 26, 4.6, 2.5, -0.55);
  const puntos: { x: number; y: number; rx: number; ry: number }[] = [];
  for (let i = 0; i < 70; i++) puntos.push({ x: 48 + r() * 104, y: 24 + r() * 176, rx: 0.5 + r() * 1.1, ry: 0.5 + r() * 1.1 });
  const tajos = rejilla(3, 6, 30, 1.9, 3, -0.5, 46, 154, 30, 200);
  return { grandes, medianas, puntos, tajos };
}
const CAMUFLAJE = camuflajeFormas();

// Cuello: banda con costura y un poco de luz; el polo lleva solapas y botones. Hasta 3 colores.
function Cuello(props: { estilo: EstiloCuello; colores: string[]; contorno: string }) {
  return <g transform={`translate(100 20) scale(${ESCALA_CUELLO}) translate(-100 -20)`}><CuelloBase {...props} /></g>;
}
function CuelloBase({ estilo, colores, contorno }: { estilo: EstiloCuello; colores: string[]; contorno: string }) {
  const n = colores.length;
  const c0 = colores[0];
  const c1 = colores[1] ?? c0;
  const c2 = colores[2] ?? c1;
  if (estilo === 'termica') {
    // cuello redondo y, por debajo, una remera térmica: tela que tapa el pecho y un cuellito parado alrededor del cuello.
    // Con 1 color todo es del mismo color; con 2 o 3 el último es el de la térmica y los demás son el cuello.
    const termica = n >= 2 ? colores[n - 1] : c0;
    const exterior = n >= 2 ? colores.slice(0, n - 1) : colores;
    return (
      <g strokeLinejoin="round">
        <path d="M74 22 L77 16.5 Q78 13.5 84 13.5 L116 13.5 Q122 13.5 123 16.5 L126 22 Z" fill={termica} stroke={contorno} strokeWidth={1} />
        <path d="M74 22 L77 16.5 Q78 13.5 84 13.5 L116 13.5 Q122 13.5 123 16.5 L126 22 Z" fill="rgba(0,0,0,0.1)" />
        <path d="M77.5 17 Q100 20 122.5 17" fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth={1} />
        <path d="M88 18 V22 M94 18.7 V22 M100 19 V22 M106 18.7 V22 M112 18 V22" stroke="rgba(0,0,0,0.12)" strokeWidth={0.8} />
        <path d="M74 20 Q100 60 126 20 Z" fill={termica} />
        <path d="M74 20 Q100 60 126 20 Z" fill="rgba(0,0,0,0.12)" />
        <CuelloBase estilo="redondo" colores={exterior} contorno={contorno} />
      </g>
    );
  }
  if (estilo === 'polo') {
    // solapas del color 1, tira central del color 2 y ribete del color 3
    return (
      <g strokeLinejoin="round" transform="translate(0 -4)">
        <path d="M80 15 L70 28 L97 44 L100 35 Z" fill={c0} stroke={contorno} strokeWidth={1} />
        <path d="M120 15 L130 28 L103 44 L100 35 Z" fill={c0} stroke={contorno} strokeWidth={1} />
        <path d="M80 15 L70 28 L97 44 L100 35 Z M120 15 L130 28 L103 44 L100 35 Z" fill="rgba(0,0,0,0.08)" />
        {n >= 3 && <path d="M73 27.5 L96.5 41.5 M127 27.5 L103.5 41.5" stroke={c2} strokeWidth={1.8} strokeLinecap="butt" fill="none" />}
        <path d="M100 36 L100 60" stroke={n >= 2 ? c1 : c0} strokeWidth={5.5} strokeLinecap="butt" />
        <path d="M97.6 38 L97.6 59 M102.4 38 L102.4 59" stroke="rgba(0,0,0,0.28)" strokeWidth={0.8} />
        <circle cx="100" cy="46" r="1.5" fill="rgba(0,0,0,0.5)" />
        <circle cx="100" cy="54" r="1.5" fill="rgba(0,0,0,0.5)" />
      </g>
    );
  }
  if (estilo === 'mao') {
    // cuello alto: una banda parada alrededor del cuello, con costura y un botón
    return (
      <g strokeLinejoin="round">
        <path d="M80 21 L82 8 Q100 13 118 8 L120 21 Q100 29 80 21 Z" fill={c0} stroke={contorno} strokeWidth={1} />
        <path d="M80 21 L82 8 Q100 13 118 8 L120 21 Q100 29 80 21 Z" fill="rgba(0,0,0,0.08)" />
        {n >= 2 && <path d="M80.4 18.5 Q100 26.5 119.6 18.5" fill="none" stroke={c1} strokeWidth={1.8} />}
        <path d="M82.6 11 Q100 16 117.4 11" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={1} />
        <circle cx="100" cy="20" r="1.5" fill={n >= 3 ? c2 : 'rgba(0,0,0,0.45)'} />
      </g>
    );
  }
  if (estilo === 'solapas') {
    // dos solapas curvas que bajan desde los hombros y se unen en el centro con una pieza chica
    const solapa = 'M70 15 Q93 19 102 37 L98.5 40.5 Q91 28 72 24 Z';
    return (
      <g strokeLinejoin="round">
        <polygon points="92,31 108,31 100,41" fill={c0} />
        {[0, 1].map((k) => (
          <g key={k} transform={k ? 'translate(200 0) scale(-1 1)' : undefined}>
            <path d={solapa} fill={c0} stroke="rgba(0,0,0,0.28)" strokeWidth={0.9} />
            <path d={solapa} fill="rgba(0,0,0,0.08)" />
            {n >= 3 && <path d="M72 22 Q92 26 99 39.5" fill="none" stroke={c2} strokeWidth={1.4} />}
          </g>
        ))}
        <rect x="94.5" y="36" width="11" height="5" rx="1" fill={n >= 2 ? c1 : c0} stroke="rgba(0,0,0,0.3)" strokeWidth={0.9} />
        <circle cx="100" cy="38.5" r="1.1" fill="rgba(0,0,0,0.45)" />
      </g>
    );
  }
  if (estilo === 'cruzado') {
    // dos tiras que se cruzan en V: la derecha pasa por encima y termina justo en el borde de la izquierda
    const tira = (x0: number, x1: number, y1: number, col: string, k: number, clip: string) => (
      <g key={k} clipPath={`url(#${clip})`}>
        <path d={`M${x0} 20 L${x1} ${y1}`} stroke="rgba(0,0,0,0.2)" strokeWidth={7.6} strokeLinecap="butt" />
        <path d={`M${x0} 20 L${x1} ${y1}`} stroke={col} strokeWidth={6.8} strokeLinecap="butt" />
        <path d={`M${x0} 20 L${x1} ${y1}`} stroke="rgba(0,0,0,0.1)" strokeWidth={6.8} strokeLinecap="butt" />
      </g>
    );
    return (
      <g fill="none">
        <defs>
          {/* la tira izquierda termina en el centro de la derecha (queda debajo) y la derecha en el borde inferior de la izquierda */}
          <clipPath id="cuello-cruz-i"><polygon points="136,5 80,65 40,65 40,5" /></clipPath>
          <clipPath id="cuello-cruz-d"><polygon points="64,13.3 114.5,67.3 150,67 150,0 64,0" /></clipPath>
        </defs>
        {tira(75, 104, 52, c0, 0, 'cuello-cruz-i')}
        {tira(125, 97.5, 50.5, n >= 2 ? c1 : c0, 1, 'cuello-cruz-d')}
      </g>
    );
  }
  const e = ESCOTE_BASE[estilo];
  const relleno = estilo === 'vRelleno'; // la V lleva un triángulo de tela adentro
  // Cada franja sigue el borde del escote pero con la misma salida y llegada en los hombros: se juntan en las puntas y no se pasan.
  const trazo = (dy: number) => (estilo === 'cuadrado' ? `M${e.xi - dy * 0.2} 20 L${e.xi - dy * 0.2} ${e.prof + dy} L${e.xd + dy * 0.2} ${e.prof + dy} L${e.xd + dy * 0.2} 20` : e.v ? `M${e.xi} 20 L100 ${e.prof + dy} L${e.xd} 20` : `M${e.xi} 20 Q100 ${e.prof + 2 * dy} ${e.xd} 20`);
  // Con varios colores la banda se divide en franjas paralelas (de afuera hacia adentro)
  const bandas = relleno ? colores.slice(1) : colores;
  const lista = bandas.length ? bandas : [c0];
  const ancho = 6.5 + 2.5 * (lista.length - 1);
  const w = ancho / lista.length;
  return (
    <g fill="none" strokeLinecap="butt" strokeLinejoin="miter">
      {relleno && (
        <>
          <path d={`M${e.xi} 20 L100 50 L${e.xd} 20 Z`} fill={c0} stroke={contorno} strokeWidth={1} strokeLinejoin="round" />
          <path d={`M${e.xi} 20 L100 50 L${e.xd} 20 Z`} fill="rgba(0,0,0,0.1)" />
        </>
      )}
      {lista.map((_, i) => <path key={`o${i}`} d={trazo((i - (lista.length - 1) / 2) * w)} stroke="rgba(0,0,0,0.2)" strokeWidth={w + 0.9} />)}
      {lista.map((col, i) => (
        <path key={i} d={trazo((i - (lista.length - 1) / 2) * w)} stroke={col} strokeWidth={w + (i < lista.length - 1 ? 0.4 : 0)} />
      ))}
      {estilo === 'henley' && (
        <>
          <path d="M100 33 L100 58" stroke={contorno} strokeWidth={7} />
          <path d="M100 33 L100 58" stroke={n >= 2 ? c1 : c0} strokeWidth={5.6} />
          <path d="M97.6 34 L97.6 57 M102.4 34 L102.4 57" stroke="rgba(0,0,0,0.28)" strokeWidth={0.8} />
          <circle cx="100" cy="42" r="1.5" fill="rgba(0,0,0,0.5)" />
          <circle cx="100" cy="51" r="1.5" fill="rgba(0,0,0,0.5)" />
        </>
      )}
      {estilo === 'cordones' && (
        <>
          <path d="M100 33 L100 58" stroke={contorno} strokeWidth={5.4} />
          <path d="M100 33 L100 58" stroke="rgba(0,0,0,0.35)" strokeWidth={4} />
          {[36, 42, 48, 53].map((y) => <path key={y} d={`M96.5 ${y} L103.5 ${y + 3} M103.5 ${y} L96.5 ${y + 3}`} stroke={n >= 2 ? c1 : '#f4f4f4'} strokeWidth={1.1} strokeLinecap="round" />)}
          <path d="M100 58 L98 63 M100 58 L102 63" stroke={n >= 2 ? c1 : '#f4f4f4'} strokeWidth={1.1} strokeLinecap="round" />
        </>
      )}
    </g>
  );
}

// La camiseta en un grupo de 200 x 200 (el contenedor pone el <svg>, el tamaño y la posición)
export function Jersey({ camiseta, escudo, nombre, clip, piel = '#e8c3a0', forma = 'plana', torso = 'recto', mangas = 'todas', sueltaT = 1 }: { camiseta: ConfigCamiseta; escudo: ConfigEscudo; nombre: string; clip: string; piel?: string; forma?: FormaCamiseta; torso?: FormaTorso; mangas?: 'todas' | 'ninguna' | 'izq' | 'der'; sueltaT?: number }) {
  const contorno = 'rgba(0,0,0,0.38)';
  const inicial = nombre.trim().charAt(0).toUpperCase() || '?';
  const m = mangasDe(camiseta.mangaLarga, forma, mangas === 'izq' || mangas === 'der' ? sueltaT : null);
  // los detalles que se sacaron (hombro, dos tonos, tres tercios) pasan a puño ancho en los clubes ya guardados
  const guardado: string = !camiseta.detalleManga || camiseta.detalleManga === 'lisa' ? 'franja' : camiseta.detalleManga;
  const detalle = guardado === 'hombro' || guardado === 'mitad' || guardado === 'tricolor' ? 'puntas' : guardado;
  const cMangas = coloresMangaDe(camiseta);
  const cuello = camiseta.estiloCuello ?? 'redondo';
  const capas = capasDe(camiseta);
  // color de los filetes del hombro del diseño (si lo tiene): el puño de la manga los sigue
  const cap0 = capas[0];
  const cFil = cap0 ? coloresDe(cap0)[cap0.diseno === 'filigrana' ? 4 : cap0.diseno === 'fuego' || cap0.diseno === 'hombrosZigzag' ? 3 : 99] : undefined;
  const CUERPO = cuerpoDe(cuello, forma, torso);
  const gTela = `${clip}-tela`; // luz y sombra suaves de la tela
  const gManga = `${clip}-manga`;
  const gPiel = `${clip}-piel`;
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={CUERPO} />
        </clipPath>
        <linearGradient id={gPiel} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.28" />
          <stop offset="1" stopColor="#000" stopOpacity="0.04" />
        </linearGradient>
        <linearGradient id={gTela} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.16" />
          <stop offset="0.2" stopColor="#000" stopOpacity="0" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.07" />
          <stop offset="0.8" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.16" />
        </linearGradient>
        <clipPath id={`${clip}-mi`}><path d={m.izq} /></clipPath>
        <clipPath id={`${clip}-md`}><path d={m.der} /></clipPath>
        <linearGradient id={gManga} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      {/* el escote deja ver el cuello y el pecho */}
      {forma !== 'jugador' && mangas !== 'izq' && mangas !== 'der' && <path d={aberturaDe(cuello)} fill={piel} />}
      {forma !== 'jugador' && <path d={aberturaDe(cuello)} fill={`url(#${gPiel})`} />}
      {/* mangas */}
      {[0, 1].filter((k) => mangas === 'todas' || (mangas === 'izq' && k === 0) || (mangas === 'der' && k === 1)).map((k) => {
        const cuff = m.punos[k];
        const hh = m.hombros[k];
        const mp = k === 0 ? m.izq : m.der;
        return (
          <g key={k}>
            <path d={mp} fill={cMangas[0]} />
            <linearGradient id={`${clip}-gm${k}`} gradientUnits="userSpaceOnUse" x1={hh[0]} y1={hh[1]} x2={(cuff[0] + cuff[2]) / 2} y2={(cuff[1] + cuff[3]) / 2}>
              <stop offset="0" stopColor={cMangas[0]} />
              <stop offset="1" stopColor={cMangas[1] ?? cMangas[0]} />
            </linearGradient>
            <DetalleMangaSvg detalle={detalle} cs={cMangas} extra={contrasteDe(cMangas[0])} p={cuff} h={hh} clipId={`${clip}-${k === 0 ? 'mi' : 'md'}`} grad={`${clip}-gm${k}`} />
            {detalle === 'puno' && cFil && (
              <g clipPath={`url(#${clip}-${k === 0 ? 'mi' : 'md'})`}>
                {[[52, 27, 12, 39.3], [51, 31, 11, 43.3]].map(([x1, y1, x2, y2], i) => <line key={i} x1={k ? 200 - x1 : x1} y1={y1} x2={k ? 200 - x2 : x2} y2={y2} stroke={cMangas[2] ?? cMangas[1] ?? contrasteDe(cMangas[0])} strokeWidth={1.5} />)}
              </g>
            )}
            <path d={mangas === 'todas' ? mp : bordeManga(mp)} fill="none" stroke={contorno} strokeWidth={1.4} strokeLinejoin="round" />
          </g>
        );
      })}
      {(mangas === 'todas' || mangas === 'ninguna') && (
      <>
      {/* cuerpo */}
      <path d={CUERPO} fill={camiseta.colorPrincipal} />
      <g clipPath={`url(#${clip})`}>
        {capas.slice(0, 1).map((capa, i) => (
          <Diseno key={i} capa={capa} uid={`${clip}${i}`} />
        ))}
        <rect x="40" y="0" width="120" height="200" fill={`url(#${gTela})`} />
        {/* bajo: dobladillo */}
        <path d="M40 172 Q100 178 160 172 L160 200 L40 200 Z" fill="rgba(0,0,0,0.12)" />
        <path d="M49 172 Q100 178 151 172" stroke="rgba(0,0,0,0.22)" strokeWidth={1} fill="none" />
        {/* sombra de la axila y pliegues suaves */}
        <path d="M50 70 Q58 82 52 108 M150 70 Q142 82 148 108" stroke="rgba(0,0,0,0.12)" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M78 96 Q84 130 80 166 M122 96 Q116 130 120 166" stroke="rgba(0,0,0,0.06)" strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
      <path d={CUERPO} fill="none" stroke={contorno} strokeWidth={1.4} strokeLinejoin="round" />
      {/* costuras de los hombros */}
      <path d={`M50 27 L${ESCOTE[cuello].xi} 20 M150 27 L${ESCOTE[cuello].xd} 20`} stroke="rgba(0,0,0,0.25)" strokeWidth={1} />
      {/* cuello */}
      <Cuello estilo={cuello} colores={coloresCuelloDe(camiseta)} contorno={contorno} />
      <g transform="translate(119 52) scale(0.17)">
        <EscudoContenido escudo={escudo} inicial={inicial} siglas={siglasDe(escudo, nombre)} />
      </g>
      <g
        transform="translate(72.5 62) scale(0.9)"
        fill={camiseta.colorMarca ?? contrasteDe(camiseta.colorPrincipal)}
        color={camiseta.colorMarca ?? contrasteDe(camiseta.colorPrincipal)}
        {...(camiseta.trazoMarca ? { stroke: camiseta.trazoMarca, strokeWidth: 1.2, strokeLinejoin: 'round' as const, paintOrder: 'stroke' } : {})}
      >
        <MarcaDibujo marca={camiseta.marca && camiseta.marca !== 'ninguna' ? camiseta.marca : 'flecha'} />
      </g>
      </>
      )}
    </g>
  );
}

interface Props {
  camiseta: ConfigCamiseta;
  escudo: ConfigEscudo;
  nombre: string;
  tamano?: number; // lado en píxeles
  vista?: 'completa' | 'cuello' | 'manga'; // 'cuello' y 'manga' acercan esa parte (para elegirla)
  ajustar?: boolean; // ocupa todo el ancho disponible del contenedor (en vez de un tamaño fijo)
}

const VISTAS = { completa: [0, 0, 200, 200], cuello: [44, 8, 112, 58], manga: [0, 14, 112, 132] } as const;

export function Camiseta({ camiseta, escudo, nombre, tamano = 160, vista = 'completa', ajustar = false }: Props) {
  const [vx, vy, vw, vh] = VISTAS[vista];
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const clip = `clip-camiseta-${id}`;
  return (
    <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} width={ajustar ? '100%' : (tamano * vw) / 200} height={ajustar ? undefined : (tamano * vh) / 200} style={ajustar ? { display: 'block', width: '100%', height: 'auto' } : undefined} role="img" aria-label={`Camiseta de ${nombre}`}>
      <Jersey camiseta={camiseta} escudo={escudo} nombre={nombre} clip={clip} />
    </svg>
  );
}
