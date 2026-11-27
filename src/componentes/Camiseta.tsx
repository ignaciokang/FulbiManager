import { useId, type ReactElement } from 'react';
import { capasDe, coloresCuelloDe, coloresDe, coloresMangaDe, contrasteDe, type CapaCamiseta, type ConfigCamiseta, type ConfigEscudo, type EstiloCuello } from '../club';
import { EscudoContenido, siglasDe } from './Escudo';

// Lienzo de 200 x 200. Hombros caídos, costados apenas entallados y bajo curvo.
const CUERPO_BASE = 'L50 27 Q47 60 52 100 Q57 138 53 180 Q100 188 147 180 Q143 138 148 100 Q153 60 150 27';

// Borde del escote de cada cuello (de izquierda a derecha). La prenda se corta ahí: en V o en U se ve el pecho, no hay tela.
const ESCOTE: Record<EstiloCuello, { xi: number; xd: number; ida: string; vuelta: string; prof: number; v?: boolean }> = {
  redondo: { xi: 70, xd: 130, ida: 'Q100 40 130 20', vuelta: 'Q100 40 70 20', prof: 40 },
  ancho: { xi: 66, xd: 134, ida: 'Q100 38 134 20', vuelta: 'Q100 38 66 20', prof: 38 },
  u: { xi: 74, xd: 126, ida: 'Q100 60 126 20', vuelta: 'Q100 60 74 20', prof: 60 },
  v: { xi: 77, xd: 123, ida: 'L100 50 L123 20', vuelta: 'L100 50 L77 20', prof: 50, v: true },
  vRelleno: { xi: 77, xd: 123, ida: 'L100 50 L123 20', vuelta: 'L100 50 L77 20', prof: 50, v: true },
  polo: { xi: 80, xd: 120, ida: 'Q100 32 120 20', vuelta: 'Q100 32 80 20', prof: 32 },
};
// Silueta para el jugador de cuerpo completo: hombros redondeados, más cintura y mangas que cuelgan pegadas al brazo
export type FormaCamiseta = 'plana' | 'jugador';
export const cuerpoDe = (cuello: EstiloCuello = 'redondo', forma: FormaCamiseta = 'plana') => {
  const e = ESCOTE[cuello];
  if (forma === 'jugador') return `M${e.xi} 20 Q${e.xi - 12} 21 50 28 Q47 60 54 100 Q60 140 57 180 Q100 188 143 180 Q140 140 146 100 Q153 60 150 28 Q${e.xd + 12} 21 ${e.xd} 20 ${e.vuelta} Z`;
  return `M${e.xi} 20 ${CUERPO_BASE} L${e.xd} 20 ${e.vuelta} Z`;
};
// Hueco del escote (para mostrar la piel)
const aberturaDe = (cuello: EstiloCuello) => {
  const e = ESCOTE[cuello];
  return `M${e.xi} 20 ${e.ida} L${e.xd - 8} 11 L${e.xi + 8} 11 Z`;
};
const MANGA_IZQ_CORTA = 'M50 27 L38 32 Q22 48 9 72 L37 92 Q44 84 50 78 Z';
const MANGA_DER_CORTA = 'M150 27 L162 32 Q178 48 191 72 L163 92 Q156 84 150 78 Z';
const MANGA_IZQ_LARGA = 'M50 27 L38 32 Q20 80 12 128 L40 142 Q44 110 50 82 Z';
const MANGA_DER_LARGA = 'M150 27 L162 32 Q180 80 188 128 L160 142 Q156 110 150 82 Z';
// Extremo de la manga (donde van los puños y las franjas): [x1,y1,x2,y2] por lado
const PUNO_CORTA: [number, number, number, number][] = [[9, 72, 37, 92], [191, 72, 163, 92]];
const PUNO_LARGA: [number, number, number, number][] = [[12, 128, 40, 142], [188, 128, 160, 142]];
const MJ_IZQ_CORTA = 'M52 24 Q38 25 31 36 Q27 48 27 62 L28 88 Q40 92 54 88 L54 60 Z';
const MJ_DER_CORTA = 'M148 24 Q162 25 169 36 Q173 48 173 62 L172 88 Q160 92 146 88 L146 60 Z';
const MJ_IZQ_LARGA = 'M52 24 Q38 25 31 36 Q27 60 27 100 L28 172 Q40 176 54 172 L54 80 Z';
const MJ_DER_LARGA = 'M148 24 Q162 25 169 36 Q173 60 173 100 L172 172 Q160 176 146 172 L146 80 Z';
export const mangasDe = (larga?: boolean, forma: FormaCamiseta = 'plana') => forma === 'jugador'
  ? { izq: larga ? MJ_IZQ_LARGA : MJ_IZQ_CORTA, der: larga ? MJ_DER_LARGA : MJ_DER_CORTA, hombros: [[40, 24], [160, 24]] as [number, number][], punos: (larga
      ? [[27, 168, 55, 168], [173, 168, 145, 168]] : [[27, 84, 55, 84], [173, 84, 145, 84]]) as [number, number, number, number][] }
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
    case 'hombro': dibujo = [banda(L * 0.58, L, c2, 0), banda(L * 0.58 - 3.2, 3.2, c3, 1)]; break;
    case 'mitad': dibujo = [banda(0, L * 0.5, c2, 0), cs.length > 2 ? banda(L * 0.5 - 1.6, 3.2, c3, 1) : null].filter(Boolean) as ReactElement[]; break;
    case 'tricolor': dibujo = [banda(0, L / 3 + 1, c3, 0), banda(L / 3, L / 3 + 1, c2, 1)]; break;
    case 'aros': dibujo = [0, 1, 2, 3].map((i) => banda(i * (L / 5) + L / 10, L / 10, [c2, c3, c2, c3][i], i)); break;
    case 'lateral': {
      const tira = (o: number, w: number, fill: string, k: number) => (
        <polygon key={k} fill={fill} points={`${mx + ux * o - ux * w - vx * 4},${my + uy * o - uy * w - vy * 4} ${mx + ux * o + ux * w - vx * 4},${my + uy * o + uy * w - vy * 4} ${h[0] + ux * o + ux * w},${h[1] + uy * o + uy * w} ${h[0] + ux * o - ux * w},${h[1] + uy * o - uy * w}`} />
      );
      dibujo = cs.length > 2 ? [tira(0, 3.4, c2, 0), tira(-7.5, 1.6, c3, 1), tira(7.5, 1.6, c3, 2)] : [tira(0, 3.6, c2, 0)];
      break;
    }
    case 'degradado': dibujo = <path d="M-20 -20 H220 V220 H-20 Z" fill={`url(#${grad})`} />; break;
    default: dibujo = null;
  }
  return <g clipPath={`url(#${clipId})`}>{dibujo}</g>;
}

function Diseno({ capa, uid }: { capa: CapaCamiseta; uid: string }) {
  const cs = coloresDe(capa);
  const k = cs.length;
  const col = (i: number) => cs[i % k]; // los colores se reparten en ciclo entre las partes del diseño
  const extra = (i: number) => (k > i ? cs[i] : null); // color de acento i (solo si se eligió)
  const c1 = extra(1);
  const c2 = extra(2);
  switch (capa.diseno) {
    case 'franjas': {
      const n = Math.max(2, Math.min(k, 5));
      const w = n === 2 ? 19.2 : 96 / (2 * n + 1);
      return (<g>{Array.from({ length: n }, (_, i) => <rect key={i} x={n === 2 ? (i === 0 ? 71.2 : 109.6) : 52 + w * (1 + 2 * i)} y={0} width={w} height={200} fill={col(i)} />)}</g>);
    }
    case 'franjasFinas':
      return (<g>{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={52 + 16 * i} y={0} width={8} height={200} fill={col(i)} />)}</g>);
    case 'horizontales': {
      const n = Math.max(3, Math.min(k, 5));
      const h = 160 / (2 * n);
      return (<g>{Array.from({ length: n }, (_, i) => <rect key={i} x={0} y={20 + (2 * i + 1) * h} width={200} height={h} fill={col(i)} />)}</g>);
    }
    case 'mitades':
      return (<g><rect x="100" y="0" width="100" height="200" fill={col(0)} />{c1 && <rect x="0" y="0" width="100" height="200" fill={c1} />}{c2 && <rect x="95" y="0" width="10" height="200" fill={c2} />}</g>);
    case 'mitadInferior':
      return (<g><rect x="0" y="104" width="200" height="100" fill={col(0)} />{c1 && <rect x="0" y="0" width="200" height="104" fill={c1} />}{c2 && <rect x="0" y="98" width="200" height="12" fill={c2} />}</g>);
    case 'faja':
      return (<g>{c2 && <g fill={c2}><rect x="0" y="70" width="200" height="8" /><rect x="0" y="120" width="200" height="8" /></g>}<rect x="0" y="86" width="200" height="26" fill={col(0)} />{c1 && <g fill={c1}><rect x="0" y="78" width="200" height="8" /><rect x="0" y="112" width="200" height="8" /></g>}</g>);
    case 'banda':
      return (<g>{c2 && <g fill={c2}><polygon points="0,36 0,48 200,106 200,94" /><polygon points="0,104 0,116 200,174 200,162" /></g>}<polygon points="0,60 0,92 200,150 200,118" fill={col(0)} />{c1 && <g fill={c1}><polygon points="0,48 0,60 200,118 200,106" /><polygon points="0,92 0,104 200,162 200,150" /></g>}</g>);
    case 'bandaDoble': {
      const n = Math.max(2, Math.min(k, 5));
      const paso = n === 2 ? 44 : 34;
      const alto = n === 2 ? 20 : 16;
      return (<g>{Array.from({ length: n }, (_, i) => { const y = (n === 2 ? 40 : 14) + i * paso; return <polygon key={i} fill={col(i)} points={`0,${y} 0,${y + alto} 200,${y + 62 + alto} 200,${y + 62}`} />; })}</g>);
    }
    case 'cuartos':
      return (<g><rect x="0" y="0" width="100" height="100" fill={col(0)} /><rect x="100" y="100" width="100" height="100" fill={col(0)} />{c1 && <g fill={c1}><rect x="100" y="0" width="100" height="100" /><rect x="0" y="100" width="100" height="100" /></g>}{c2 && <g fill={c2}><rect x="95" y="0" width="10" height="200" /><rect x="0" y="95" width="200" height="10" /></g>}</g>);
    case 'franjaCentral':
      return (<g><rect x="86" y="0" width="28" height="200" fill={col(0)} />{cs.slice(1).map((c, i) => <g key={i} fill={c}><rect x={78 - i * 9} y="0" width="6" height="200" /><rect x={116 + i * 9} y="0" width="6" height="200" /></g>)}</g>);
    case 'franjaDoble':
      return (<g><rect x="84" y="0" width="9" height="200" fill={col(0)} /><rect x="107" y="0" width="9" height="200" fill={col(1)} />{c2 && <g><rect x="68" y="0" width="9" height="200" fill={c2} /><rect x="123" y="0" width="9" height="200" fill={extra(3) ?? c2} /></g>}</g>);
    case 'aros':
      return (<g>{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={0} y={30 + i * 20} width={200} height={9} fill={col(i)} />)}</g>);
    case 'diagonales':
      return (<g transform="rotate(-32 100 100)">{Array.from({ length: 14 }, (_, i) => <rect key={i} x={-60 + i * 22} y={-60} width={9} height={320} fill={col(i)} />)}</g>);
    case 'v':
      return (<g>{cs.map((c, i) => { const y = 44 + i * 22; return <polygon key={i} fill={c} points={`52,${y} 100,${y + 68} 148,${y} 148,${y + 16} 100,${y + 84} 52,${y + 16}`} />; })}</g>);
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
    default:
      return null;
  }
}

// Cuello: banda con costura y un poco de luz; el polo lleva solapas y botones. Hasta 3 colores.
function Cuello({ estilo, colores, contorno }: { estilo: EstiloCuello; colores: string[]; contorno: string }) {
  const n = colores.length;
  const c0 = colores[0];
  const c1 = colores[1] ?? c0;
  const c2 = colores[2] ?? c1;
  if (estilo === 'polo') {
    // solapas del color 1, tira central del color 2 y ribete del color 3
    return (
      <g strokeLinejoin="round">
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
  const e = ESCOTE[estilo];
  const relleno = estilo === 'vRelleno'; // la V lleva un triángulo de tela adentro
  // Cada franja sigue el borde del escote pero con la misma salida y llegada en los hombros: se juntan en las puntas y no se pasan.
  const trazo = (dy: number) => (e.v ? `M${e.xi} 20 L100 ${e.prof + dy} L${e.xd} 20` : `M${e.xi} 20 Q100 ${e.prof + 2 * dy} ${e.xd} 20`);
  // Con varios colores la banda se divide en franjas paralelas (de afuera hacia adentro)
  const bandas = relleno ? colores.slice(1) : colores;
  const lista = bandas.length ? bandas : [c0];
  const ancho = (estilo === 'ancho' ? 12 : 6.5) + 2.5 * (lista.length - 1);
  const w = ancho / lista.length;
  return (
    <g fill="none" strokeLinecap="butt" strokeLinejoin="miter">
      {relleno && (
        <>
          <path d={`M${e.xi} 20 L100 50 L${e.xd} 20 Z`} fill={c0} stroke={contorno} strokeWidth={1} strokeLinejoin="round" />
          <path d={`M${e.xi} 20 L100 50 L${e.xd} 20 Z`} fill="rgba(0,0,0,0.1)" />
          <path d={`M${e.xi + 5} 21.5 L100 43 L${e.xd - 5} 21.5`} stroke="rgba(0,0,0,0.28)" strokeWidth={0.9} strokeDasharray="2.2 2" />
        </>
      )}
      <path d={trazo(0)} stroke={contorno} strokeWidth={ancho + 1.6} />
      {lista.map((col, i) => (
        <path key={i} d={trazo((i - (lista.length - 1) / 2) * w)} stroke={col} strokeWidth={w + (i < lista.length - 1 ? 0.4 : 0)} />
      ))}
      <path d={trazo(-ancho / 2 + 1)} stroke="rgba(255,255,255,0.22)" strokeWidth={1.2} />
      <path d={trazo(ancho / 2 - 1.2)} stroke="rgba(0,0,0,0.3)" strokeWidth={0.9} strokeDasharray="2.2 2" />
    </g>
  );
}

// La camiseta en un grupo de 200 x 200 (el contenedor pone el <svg>, el tamaño y la posición)
export function Jersey({ camiseta, escudo, nombre, clip, piel = '#e8c3a0', forma = 'plana' }: { camiseta: ConfigCamiseta; escudo: ConfigEscudo; nombre: string; clip: string; piel?: string; forma?: FormaCamiseta }) {
  const contorno = 'rgba(0,0,0,0.38)';
  const inicial = nombre.trim().charAt(0).toUpperCase() || '?';
  const m = mangasDe(camiseta.mangaLarga, forma);
  const detalle = camiseta.detalleManga ?? 'lisa';
  const cMangas = coloresMangaDe(camiseta);
  const cuello = camiseta.estiloCuello ?? 'redondo';
  const capas = capasDe(camiseta);
  const CUERPO = cuerpoDe(cuello, forma);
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
      {forma !== 'jugador' && <path d={aberturaDe(cuello)} fill={piel} />}
      {forma !== 'jugador' && <path d={aberturaDe(cuello)} fill={`url(#${gPiel})`} />}
      {/* mangas */}
      <path d={m.izq} fill={cMangas[0]} />
      <path d={m.der} fill={cMangas[0]} />
      {[0, 1].map((k) => {
        const cuff = m.punos[k];
        const hh = m.hombros[k];
        return (
          <g key={k}>
            <linearGradient id={`${clip}-gm${k}`} gradientUnits="userSpaceOnUse" x1={hh[0]} y1={hh[1]} x2={(cuff[0] + cuff[2]) / 2} y2={(cuff[1] + cuff[3]) / 2}>
              <stop offset="0" stopColor={cMangas[0]} />
              <stop offset="1" stopColor={cMangas[1] ?? cMangas[0]} />
            </linearGradient>
            <DetalleMangaSvg detalle={detalle} cs={cMangas} extra={contrasteDe(cMangas[0])} p={cuff} h={hh} clipId={`${clip}-${k === 0 ? 'mi' : 'md'}`} grad={`${clip}-gm${k}`} />
          </g>
        );
      })}
      <path d={m.izq} fill={`url(#${gManga})`} stroke={contorno} strokeWidth={1.4} strokeLinejoin="round" />
      <path d={m.der} fill={`url(#${gManga})`} stroke={contorno} strokeWidth={1.4} strokeLinejoin="round" />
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
      {camiseta.mostrarEscudo && (
        <g transform="translate(64 52) scale(0.17)">
          <EscudoContenido escudo={escudo} inicial={inicial} siglas={siglasDe(escudo, nombre)} />
        </g>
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
}

const VISTAS = { completa: [0, 0, 200, 200], cuello: [44, 8, 112, 58], manga: [0, 14, 112, 132] } as const;

export function Camiseta({ camiseta, escudo, nombre, tamano = 160, vista = 'completa' }: Props) {
  const [vx, vy, vw, vh] = VISTAS[vista];
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const clip = `clip-camiseta-${id}`;
  return (
    <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} width={(tamano * vw) / 200} height={(tamano * vh) / 200} role="img" aria-label={`Camiseta de ${nombre}`}>
      <Jersey camiseta={camiseta} escudo={escudo} nombre={nombre} clip={clip} />
    </svg>
  );
}
