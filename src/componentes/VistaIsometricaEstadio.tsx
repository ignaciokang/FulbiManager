import { useId, type ReactElement } from 'react';
import type { ConfigClub } from '../club';
import { colorFachada2PorDefecto, colorFachadaPorDefecto, composicionLuces, MEJORAS_COMPLETO, type ColoresEstadio, type MejorasEstadio, type ModeloEstadio } from '../estadio';
import { EscudoContenido, siglasDe } from './Escudo';
import { layoutTazon, puntoTazon } from './VistaEstadio';

// Vista isométrica: el estadio en 3D, con las gradas en pendiente, los palcos como bloques, el techo y las luces con volumen.
// Se dibuja con el algoritmo del pintor: primero lo que está más lejos y al final lo más cercano.
const N = 72; // cuñas en las que se divide el tazón
const proy = (x: number, y: number, z: number): [number, number] => [(x - y) * 0.866, (x + y) * 0.5 - z];

interface Props {
  club: ConfigClub;
  modelo: ModeloEstadio;
  mejoras?: MejorasEstadio;
  colores?: ColoresEstadio;
  cortado?: boolean; // quita la mitad cercana del tazón para ver por dentro
  giro?: number; // 0 a 3: cuartos de vuelta con los que se mira el estadio
  nombre?: string; // nombre del estadio (letrero en la pared del costado)
  hinchada?: boolean; // dibuja gente en las tribunas
  ancho?: number;
}

function sombrear(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0');
  return `#${c((n >> 16) & 255)}${c((n >> 8) & 255)}${c(n & 255)}`;
}
const rad = (g: number) => (g * Math.PI) / 180;
const pts = (p: [number, number][]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

const mezclarHex = (a: string, b: string, t: number): string => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = (sh: number) => Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t).toString(16).padStart(2, '0');
  return `#${c(16)}${c(8)}${c(0)}`;
};
// recorta un polígono (u, v) a la franja 0 <= v <= 1
const recortarV = (poli: [number, number][]): [number, number][] => {
  const corte = (pp: [number, number][], dentro: (v: number) => boolean, lim: number) => {
    const r: [number, number][] = [];
    for (let k = 0; k < pp.length; k++) {
      const a = pp[k], b = pp[(k + 1) % pp.length];
      const da = dentro(a[1]), db = dentro(b[1]);
      if (da) r.push(a);
      if (da !== db) { const t = (lim - a[1]) / (b[1] - a[1]); r.push([a[0] + (b[0] - a[0]) * t, lim]); }
    }
    return r;
  };
  return corte(corte(poli, (v) => v >= 0, 0), (v) => v <= 1, 1);
};

export function VistaIsometricaEstadio({ club, modelo, mejoras, colores = {}, cortado = true, giro = 0, nombre = '', hinchada = false, ancho = 600 }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const m = mejoras ?? MEJORAS_COMPLETO;
  const L = layoutTazon(modelo, m);
  const col = club.camisetaTitular.colorPrincipal;
  const cAcento = colores.acento ?? col; // marquesinas, franja y cartel
  const col2 = club.camisetaTitular.colorSecundario;
  const cAsientos = colores.asientos ?? col;
  const cAsientosPor = [cAsientos, colores.asientos2 ?? cAsientos, colores.asientos3 ?? cAsientos]; // por bandeja
  const cH1 = colores.hinchada1 ?? col;
  const cH2 = colores.hinchada2 ?? col2;
  const cBan1 = colores.bandera1 ?? col, cBan2 = colores.bandera2 ?? col2; // banderas y banderines
  const cPalcos = colores.palcos ?? '#f5c542';
  const cCesped = colores.cesped ?? '#2f8f46';
  const cFachada = colores.fachada;
  const cBaseFach = cFachada ?? colorFachadaPorDefecto(m.fachada, col);
  const cDetalle = colores.fachada2 ?? colorFachada2PorDefecto(m.fachada, cBaseFach, col2);

  const marco = (hijos: ReactElement, vb = '0 0 600 400') => (
    <svg viewBox={vb} width={ancho} height={(ancho * 400) / 600} role="img" aria-label={`Vista isométrica del estadio ${modelo}`} style={{ maxWidth: '100%', height: 'auto', borderRadius: 10, background: '#18202e' }}>
      <defs>
        <linearGradient id={`${id}cielo`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#151c29" />
          <stop offset="1" stopColor="#26344a" />
        </linearGradient>
        <radialGradient id={`${id}luz`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff7c2" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff7c2" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="600" height="400" fill={`url(#${id}cielo)`} />
      {hijos}
    </svg>
  );
  if (!L) return marco(<text x={300} y={200} textAnchor="middle" fill="#9ca3af" fontSize={14}>Este estadio no tiene vista isométrica.</text>);

  const { cfg, n, extra, extraFach } = L;
  // con un solo anillo y palcos, la tira de palcos va como una capa más, por afuera de la bandeja
  const capas = n === 1 && m.palcos >= 1 ? [...L.capas, { t: 'v' as const, w: cfg.palco }] : L.capas;
  const d3 = capas.reduce((t, c) => t + c.w, 0);
  const dtecho = L.dtecho + (d3 - L.d3);
  const dw = d3 + extraFach; // pared exterior
  const dOut = dtecho + extraFach; // hasta donde sale el techo
  // pared escalonada: un escalón hacia afuera por anillo (en altura decreciente), con cornisa
  const niveles = m.perfilPared === 'escalonada' ? Math.max(1, Math.min(3, n)) : 0;
  const nivInv = m.perfilPared === 'invertida' ? Math.max(1, Math.min(3, n)) : 0; // invertida: cada nivel sobresale más que el de abajo
  const pasoNiv = 3.5, pasoInv = 5.5, pasoAn = 2.6;
  const dLuz = dOut + 8 + Math.max(niveles * pasoNiv, nivInv * pasoInv, m.perfilPared === 'zocalo' ? 5 : 0, m.perfilPared === 'porAnillos' ? Math.max(0, capas.length - 1) * pasoAn : 0);

  // alturas de las gradas, de la cancha hacia afuera
  interface Capa { t: 'b' | 'v'; da: number; db: number; za: number; zb: number; idx: number }
  // con un solo anillo los palcos son una tira solo en las tribunas largas; hacia las cabeceras la tira se angosta
  // y su lugar lo ocupa grada, así no hay un escalón en la esquina. p = 1 es tira completa, p = 0 no hay tira.
  const armar = (p: number): Capa[] => {
    const r: Capa[] = [];
    let dd = 0, zz = 3, bb = 0;
    const poner = (t: 'b' | 'v', w: number, idx: number) => {
      const zb = t === 'b' ? zz + w : zz + 14 * (n === 1 ? p : 1);
      r.push({ t, da: dd, db: dd + w, za: zz, zb, idx });
      zz = zb;
      dd += w;
    };
    for (const c of capas) {
      if (c.t === 'v' && n === 1 && p < 0.98) {
        if (p < 0.08) { poner('b', c.w, Math.max(0, bb - 1)); continue; }
        poner('b', c.w * (1 - p), Math.max(0, bb - 1));
        poner('v', c.w * p, -1);
      } else if (c.t === 'b') poner('b', c.w, bb++);
      else poner('v', c.w, -1);
    }
    return r;
  };
  const zTop = Math.max(...[0, 1].map((p) => { const t = armar(p); return t[t.length - 1].zb; }));
  const zW = zTop + 4;
  const hNiv = (k: number) => zW * (niveles === 1 ? 0.34 : 0.5 - (0.3 * k) / Math.max(1, niveles - 1)); // k = 0 es el escalón pegado a la pared (el más alto)
  const zR = zW + 6; // altura del techo en su borde exterior
  // niveles de la pared "por anillos": los cortes caen donde terminan las bandejas (y las tiras de palcos)
  const zsAn: number[] = (() => {
    if (m.perfilPared !== 'porAnillos') return [0, zW];
    const t = armar(1);
    const zs = [0];
    t.forEach((c, k) => {
      const z = k === t.length - 1 ? zW : (c.zb * zW) / t[t.length - 1].zb;
      if (z - zs[zs.length - 1] >= 0.14 * zW || k === t.length - 1) zs.push(z);
    });
    if (zs.length > 2 && zW - zs[zs.length - 2] < 0.14 * zW) zs.splice(zs.length - 2, 1);
    return zs;
  })();
  const cobertura = m.techo === 'lados' ? 0.35 : m.techo === 'visera' ? 0.55 : m.techo === 'malla' ? 1 : 0.85;
  const dIn = m.techo === 'malla' ? Math.min(10, d3) : d3 * (1 - cobertura);

  // giro de la cámara: se rota el mundo en cuartos de vuelta
  const gir = ((Math.round(giro) % 4) + 4) % 4 * 90;
  const cosT = Math.cos(rad(gir)), sinT = Math.sin(rad(gir));
  const rot = ([x, y]: [number, number]): [number, number] => [x * cosT - y * sinT, x * sinT + y * cosT];
  const cerc = (g: number) => (Math.cos(rad(g + gir)) + Math.sin(rad(g + gir))) / Math.SQRT2; // > 0: del lado de la cámara

  // encuadre: se mide el contorno completo y se ajusta al lienzo
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let g = 0; g < 360; g += 6) {
    for (const [dd, zz] of [[0, 0], [dLuz, 0], [dLuz, zR + 6], [dLuz, zTop + 60]] as const) {
      const [x, y] = proy(...rot(puntoTazon(modelo, g, dd)), zz);
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
  }
  const k = Math.min(570 / (maxX - minX), 360 / (maxY - minY));
  const tx = 300 - k * ((minX + maxX) / 2);
  const ty = 200 - k * ((minY + maxY) / 2);
  const sw = (v: number) => v / k;

  const P = (g: number, dd: number, zz: number): [number, number] => proy(...rot(puntoTazon(modelo, g, dd)), zz);
  const prof = (g: number, dd: number) => { const [x, y] = rot(puntoTazon(modelo, g, dd)); return x + y; }; // profundidad: más grande = más cerca

  // ---- suelo, explanada y cancha
  const suelo: ReactElement[] = [];
  const contorno = (dd: number) => Array.from({ length: 180 }, (_, i) => P(i * 2, dd, 0));
  suelo.push(<polygon key="base" points={pts(contorno(dLuz + 6))} fill="#1d2620" />);
  suelo.push(<polygon key="apron" points={pts(contorno(0))} fill={sombrear(cCesped, 0.72)} />);
  const Fz = (x: number, y: number, z: number): [number, number] => proy(...rot([x, y]), z);
  const F = (x: number, y: number): [number, number] => Fz(x, y, 0);
  const rect = (x0: number, y0: number, x1: number, y1: number) => pts([F(x0, y0), F(x1, y0), F(x1, y1), F(x0, y1)]);
  const cespedEstilo = m.cesped;
  suelo.push(<polygon key="campo" points={rect(-120, -75, 120, 75)} fill={cCesped} />);
  if (cespedEstilo === 'circulos') {
    // círculos concéntricos desde el centro, recortados por la cancha (como en la vista desde arriba)
    suelo.push(
      <clipPath key="ccl" id={`${id}cesp`}>
        <polygon points={rect(-120, -75, 120, 75)} />
      </clipPath>,
    );
    suelo.push(
      <g key="circ" clipPath={`url(#${id}cesp)`}>
        {Array.from({ length: 10 }, (_, i) => {
          const r = 150 - i * 15;
          const poli = Array.from({ length: 64 }, (_, q) => F(r * Math.cos((q * 2 * Math.PI) / 64), r * Math.sin((q * 2 * Math.PI) / 64)));
          return <polygon key={i} points={pts(poli)} fill={i % 2 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.16)'} />;
        })}
      </g>,
    );
  } else if (cespedEstilo === 'rayas') {
    for (let i = 0; i < 12; i++) suelo.push(<polygon key={`r${i}`} points={rect(-120 + i * 20, -75, -100 + i * 20, 75)} fill={i % 2 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.05)'} />);
  } else if (cespedEstilo === 'horizontal') {
    for (let i = 0; i < 8; i++) suelo.push(<polygon key={`r${i}`} points={rect(-120, -75 + i * 18.75, 120, -56.25 + i * 18.75)} fill={i % 2 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.05)'} />);
  } else if (cespedEstilo === 'cuadros' || cespedEstilo === 'rombos') {
    for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) suelo.push(<polygon key={`c${i}${j}`} points={rect(-120 + i * 20, -75 + j * 18.75, -100 + i * 20, -56.25 + j * 18.75)} fill="rgba(0,0,0,0.09)" />);
  }
  const lineas = 'rgba(255,255,255,0.88)';
  suelo.push(
    <g key="lin" fill="none" stroke={lineas} strokeWidth={sw(1.2)}>
      <polygon points={rect(-120, -75, 120, 75)} />
      <polyline points={pts([F(0, -75), F(0, 75)])} />
      <polygon points={rect(-120, -40, -82, 40)} />
      <polygon points={rect(82, -40, 120, 40)} />
      <polygon points={rect(-120, -20, -106, 20)} />
      <polygon points={rect(106, -20, 120, 20)} />
      <polygon points={pts(Array.from({ length: 40 }, (_, i) => F(22 * Math.cos((i * 2 * Math.PI) / 40), 22 * Math.sin((i * 2 * Math.PI) / 40))))} />
    </g>,
  );
  // arcos
  for (const sg of [-1, 1]) {
    suelo.push(<polyline key={`arco${sg}`} points={pts([Fz(sg * 120, -7, 0), Fz(sg * 120, -7, 8), Fz(sg * 120, 7, 8), Fz(sg * 120, 7, 0)])} fill="none" stroke="#ffffff" strokeWidth={sw(1.6)} />);
  }

  // ---- piezas que se ordenan por profundidad
  interface Pieza { clave: number; el: ReactElement }
  const piezas: Pieza[] = [];
  const escalar = (hex: string, f: number) => sombrear(hex, f);

  for (let i = 0; i < N; i++) {
    const g0 = (i * 360) / N, g1 = ((i + 1) * 360) / N, gm = (g0 + g1) / 2;
    const cx = Math.cos(rad(gm)), sy = Math.sin(rad(gm));
    const cerca = cerc(gm); // > 0: del lado de la cámara
    const oculta = cortado && cerca > 0.35; // en el corte se saca la mitad del frente (tribunas y pared) y todo el techo
    if (oculta) continue;
    const lateral = Math.abs(sy) * 1.5 > Math.abs(cx); // tribunas de arriba y abajo (plateas); las otras son las populares
    const u = Math.max(0, Math.min(1, (Math.abs(sy) * 1.5 - Math.abs(cx) + 0.25) / 0.6));
    const pPalco = n === 1 ? u * u * (3 - 2 * u) : 1;
    const mira = Math.max(0.55, Math.min(1.1, 0.85 - cerca * 0.3)); // las que miran a la cámara se ven más claras
    const clave = prof(gm, d3 / 2);
    const nodos: ReactElement[] = [];

    // pared exterior (o fachada)
    const pintarPared = (dw: number, zLo = 0, zH = zW): ReactElement[] => {
      const P2 = (g: number, d: number, z: number): [number, number] => P(g, d, zLo + z);
      const pared: ReactElement[] = [];
      const q = pts([P2(g0, dw, 0), P2(g1, dw, 0), P2(g1, dw, zH), P2(g0, dw, zH)]);
      const PU = (u: number, v: number) => P2(g0 + u * (g1 - g0), dw, zH * v); // punto de la cuña: u a lo ancho, v a lo alto
      if (extra === 'fachada') {
        const luzF = 0.7 + 0.3 * Math.max(0, cerca + 0.4);
        const banda = (a: number, b: number, fill: string, k: string, ins = 0) =>
          pared.push(<polygon key={k} points={pts([P2(g0 + ins, dw, zH * a), P2(g1 - ins, dw, zH * a), P2(g1 - ins, dw, zH * b), P2(g0 + ins, dw, zH * b)])} fill={fill} />);
        const tipo = m.fachada;
        if (tipo === 'ladrillo') {
          // hileras: 8 filas de ladrillos que alternan apenas de tono, con juntas finas y vertical desfasadas
          const filas = 8;
          pared.push(<polygon key="w" points={q} fill={escalar(cDetalle, luzF)} />);
          for (let r = 0; r < filas; r++) {
            const v0 = r / filas, v1 = (r + 1) / filas, e = 0.014;
            const tono = escalar(cBaseFach, luzF * (r % 2 ? 0.94 : 1.04));
            pared.push(<polygon key={`m${r}`} points={pts([PU(0, v0 + e), PU(1, v0 + e), PU(1, v1 - e), PU(0, v1 - e)])} fill={tono} />);
            for (const u of [r % 2 ? 0.25 : 0.75]) pared.push(<polygon key={`j${r}`} points={pts([PU(u - 0.02, v0 + e), PU(u + 0.02, v0 + e), PU(u + 0.02, v1 - e), PU(u - 0.02, v1 - e)])} fill={escalar(cDetalle, luzF)} />);
          }
        } else if (tipo === 'vidrio') {
          pared.push(<polygon key="w" points={q} fill={escalar(cBaseFach, luzF * (i % 2 ? 0.9 : 1.08))} stroke={cDetalle} strokeWidth={sw(0.6)} />);
          banda(0.5, 1, `rgba(255,255,255,${0.14 * luzF})`, 'br');
        } else if (tipo === 'columnas') {
          if (i % 3 === 0) pared.push(<polygon key="w" points={q} fill={escalar(cBaseFach, luzF)} />);
          else {
            pared.push(<polygon key="w" points={q} fill={escalar(cDetalle, luzF)} />);
            banda(0.3, 0.7, `rgba(147,197,253,${0.22 * luzF})`, 'vt', 0.9);
          }
        } else if (tipo === 'franjas') {
          pared.push(<polygon key="w" points={q} fill={escalar(i % 2 ? cDetalle : cBaseFach, luzF)} />);
        } else if (tipo === 'tiras') {
          banda(0, 1 / 3, escalar(cBaseFach, luzF), 'ta');
          banda(1 / 3, 2 / 3, escalar(cDetalle, luzF), 'tb');
          banda(2 / 3, 1, escalar(cBaseFach, luzF), 'tc');
        } else if (tipo === 'escamas') {
          // almohadillas en forma de rombo, como las del Allianz Arena
          pared.push(<polygon key="w" points={q} fill={escalar(cBaseFach, luzF * 0.8)} />);
          for (const [a0, a1] of [[0, 0.5], [0.5, 1]] as const) {
            const rombo = pts([P2((g0 + g1) / 2, dw, zH * a0), P2(g1, dw, zH * (a0 + a1) / 2), P2((g0 + g1) / 2, dw, zH * a1), P2(g0, dw, zH * (a0 + a1) / 2)]);
            pared.push(<polygon key={`e${a0}`} points={rombo} fill={escalar(cBaseFach, luzF * (i % 2 ? 1.12 : 1.0))} stroke={cDetalle} strokeOpacity={0.55} strokeWidth={sw(0.5)} />);
          }
        } else if (tipo === 'zigzag') {
          pared.push(<polygon key="w" points={q} fill={escalar(cBaseFach, luzF)} />);
          const a = 0.1, aL = i % 2 ? a : 0, aR = i % 2 ? 0 : a;
          for (const [c, t] of [[0.25, 0.1], [0.6, 0.1], [0.9, 0.06]] as const) {
            const poli = recortarV([[0, c - t / 2 + aL], [1, c - t / 2 + aR], [1, c + t / 2 + aR], [0, c + t / 2 + aL]]);
            if (poli.length >= 3) pared.push(<polygon key={`z${c}`} points={pts(poli.map(([x, y]) => PU(x, y)))} fill={escalar(cDetalle, luzF)} />);
          }
        } else if (tipo === 'diagonales') {
          pared.push(<polygon key="w" points={q} fill={escalar(cBaseFach, luzF)} />);
          const sl = 0.18, per = 0.5, gr = 0.22;
          const o = ((i * sl) % per + per) % per;
          for (let k = -2; k < 3; k++) {
            const v0 = o + k * per;
            const poli = recortarV([[0, v0], [1, v0 + sl], [1, v0 + sl + gr], [0, v0 + gr]]);
            if (poli.length >= 3) pared.push(<polygon key={`d${k}`} points={pts(poli.map(([x, y]) => PU(x, y)))} fill={escalar(cDetalle, luzF)} />);
          }
        } else if (tipo === 'degrade') {
          const NB = 8;
          for (let b = 0; b < NB; b++) {
            pared.push(<polygon key={`g${b}`} points={pts([PU(0, b / NB), PU(1, b / NB), PU(1, (b + 1) / NB + 0.002), PU(0, (b + 1) / NB + 0.002)])} fill={escalar(mezclarHex(cBaseFach, cDetalle, (b + 0.5) / NB), luzF)} />);
          }
        } else if (tipo === 'mosaico') {
          for (let b = 0; b < 3; b++) banda(b / 3, (b + 1) / 3, escalar((i + b) % 2 ? cDetalle : cBaseFach, luzF), `mo${b}`);
        } else {
          pared.push(<polygon key="w" points={q} fill={escalar(cBaseFach, (i % 2 ? 0.92 : 1.05) * luzF)} stroke="rgba(255,255,255,0.4)" strokeWidth={sw(0.5)} />);
          pared.push(<polygon key="w2" points={pts([P2(g0 + 0.8, dw, zH * 0.3), P2(g1 - 0.8, dw, zH * 0.3), P2(g1 - 0.8, dw, zH * 0.7), P2(g0 + 0.8, dw, zH * 0.7)])} fill={cDetalle} fillOpacity={colores.fachada2 ? 0.6 : 0.18} />);
        }
      } else {
        const luz = 0.7 + 0.3 * Math.max(0, cerca + 0.4);
        pared.push(<polygon key="w" points={q} fill={escalar('#2c3547', luz)} stroke="rgba(255,255,255,0.15)" strokeWidth={sw(0.4)} />);
        // franja con el color del club en lo alto de la pared y una moldura clara debajo
        pared.push(<polygon key="fr" points={pts([P2(g0, dw, zH * 0.72), P2(g1, dw, zH * 0.72), P2(g1, dw, zH * 0.9), P2(g0, dw, zH * 0.9)])} fill={escalar(cAcento, luz)} />);
        pared.push(<polygon key="mo" points={pts([P2(g0, dw, zH * 0.66), P2(g1, dw, zH * 0.66), P2(g1, dw, zH * 0.72), P2(g0, dw, zH * 0.72)])} fill={`rgba(229,231,235,${0.35 * luz})`} />);
        // ventanas altas, una de cada dos cuñas
        if (i % 2 === 0) pared.push(<polygon key="vt" points={pts([P2(g0 + 0.9, dw, zH * 0.3), P2(g1 - 0.9, dw, zH * 0.3), P2(g1 - 0.9, dw, zH * 0.56), P2(g0 + 0.9, dw, zH * 0.56)])} fill={`rgba(147,197,253,${0.28 * luz})`} stroke="rgba(255,255,255,0.18)" strokeWidth={sw(0.4)} />);
      }
      return pared;
    };
    const nivAn = zsAn.length - 1;
    const conNiveles = m.perfilPared === 'porAnillos' && nivAn >= 2 && i % 9 !== 4 && Math.abs(gm - 90) > 12.5;
    const pared: ReactElement[] = conNiveles ? [] : pintarPared(dw);
    // la misma textura de la fachada sobre otra cara de la pared (escalones, voladizos, zócalo), recortada a esa cara
    const conPatron = (cara: [number, number][], dist: number, tag: string) => (
      <g key={tag}>
        <clipPath id={`${id}cp${i}${tag}`}><polygon points={pts(cara)} /></clipPath>
        <g clipPath={`url(#${id}cp${i}${tag})`}>{pintarPared(dist)}</g>
      </g>
    );
    {
      // puertas de acceso: 8 repartidas por todo el perímetro
      if (i % 9 === 4) {
        pared.push(<polygon key="pu" points={pts([P(g0 - 0.4, dw, 0), P(g1 + 0.4, dw, 0), P(g1 + 0.4, dw, zW * 0.5), P(g0 - 0.4, dw, zW * 0.5)])} fill="#0b0f17" stroke="#e5e7eb" strokeWidth={sw(0.7)} />);
        pared.push(<polygon key="pl" points={pts([P(g0 - 0.4, dw, zW * 0.5), P(g1 + 0.4, dw, zW * 0.5), P(g1 + 0.4, dw, zW * 0.58), P(g0 - 0.4, dw, zW * 0.58)])} fill={cAcento} stroke="#e5e7eb" strokeWidth={sw(0.5)} />);
      }
      // escalones de la pared: se interrumpen en las puertas y en la entrada para que no tapen el acceso
      if (niveles > 0 && cerca > -0.2 && i % 9 !== 4 && Math.abs(gm - 90) > 12.5) {
        const luzB = 0.7 + 0.3 * Math.max(0, cerca + 0.4);
        for (let k = 0; k < niveles; k++) {
          const dk = dw + pasoNiv * (k + 1), dp = dw + pasoNiv * k, hk = hNiv(k);
          const cara: [number, number][] = [P(g0, dk, 0), P(g1, dk, 0), P(g1, dk, hk), P(g0, dk, hk)];
          pared.push(conPatron(cara, dk, `ef${k}`));
          pared.push(<polygon key={`eo${k}`} points={pts(cara)} fill={`rgba(0,0,0,${0.07 + 0.05 * k})`} stroke="rgba(255,255,255,0.2)" strokeWidth={sw(0.4)} />);
          pared.push(<polygon key={`et${k}`} points={pts([P(g0, dp, hk), P(g1, dp, hk), P(g1, dk, hk), P(g0, dk, hk)])} fill={escalar('#cbd2dc', luzB)} />);
        }
      }
      // pared invertida: niveles que arrancan desde el piso y sobresalen cada vez más hacia arriba (el de abajo es la pared misma)
      if (nivInv > 0 && cerca > -0.2 && Math.abs(gm - 90) > 14) {
        const luzB = 0.7 + 0.3 * Math.max(0, cerca + 0.4);
        const tot = nivInv + 1; // la pared misma más un nivel por anillo
        for (let k = 1; k <= nivInv; k++) {
          const dk = dw + pasoInv * k, dp = dw + pasoInv * (k - 1), a = (zW * k) / tot, b = (zW * (k + 1)) / tot;
          pared.push(<polygon key={`is${k}`} points={pts([P(g0, dp, a - 6), P(g1, dp, a - 6), P(g1, dp, a), P(g0, dp, a)])} fill="rgba(0,0,0,0.3)" />);
          const cara: [number, number][] = [P(g0, dk, a), P(g1, dk, a), P(g1, dk, b), P(g0, dk, b)];
          pared.push(conPatron(cara, dk, `if${k}`));
          pared.push(<polygon key={`io${k}`} points={pts(cara)} fill={`rgba(0,0,0,${0.04 * k})`} stroke="rgba(255,255,255,0.3)" strokeWidth={sw(0.5)} />);
        }
        pared.push(<polygon key="it" points={pts([P(g0, dw, zW), P(g1, dw, zW), P(g1, dw + pasoInv * nivInv, zW), P(g0, dw + pasoInv * nivInv, zW)])} fill={escalar('#cbd2dc', luzB)} />);
      }
      // pared por anillos: un nivel por bandeja, cada uno con su textura completa; el de abajo es el más ancho
      if (conNiveles) {
        const luzB = 0.7 + 0.3 * Math.max(0, cerca + 0.4);
        for (let k = 0; k < nivAn; k++) {
          const dk = dw + pasoAn * (nivAn - 1 - k);
          pared.push(<g key={`an${k}`}>{pintarPared(dk, zsAn[k], zsAn[k + 1] - zsAn[k])}</g>);
          if (k < nivAn - 1) {
            const z = zsAn[k + 1], dn = dk - pasoAn;
            pared.push(<polygon key={`ar${k}`} points={pts([P(g0, dn, z), P(g1, dn, z), P(g1, dk, z), P(g0, dk, z)])} fill={escalar('#cbd2dc', luzB)} />);
            pared.push(<polyline key={`al${k}`} points={pts([P(g0, dk, z), P(g1, dk, z)])} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={sw(0.6)} />);
          }
        }
      }
      // zócalo inclinado: la base de la pared se ensancha en pendiente
      if (m.perfilPared === 'zocalo' && cerca > -0.2 && Math.abs(gm - 90) > 12.5 && i % 9 !== 4) {
        const h = zW * 0.3;
        const cara: [number, number][] = [P(g0, dw + 5, 0), P(g1, dw + 5, 0), P(g1, dw, h), P(g0, dw, h)];
        pared.push(conPatron(cara, dw + 2.5, 'zq'));
        pared.push(<polygon key="zo" points={pts(cara)} fill="rgba(0,0,0,0.2)" stroke="rgba(255,255,255,0.22)" strokeWidth={sw(0.4)} />);
        pared.push(<polyline key="zl" points={pts([P(g0, dw, h), P(g1, dw, h)])} fill="none" stroke="rgba(229,231,235,0.6)" strokeWidth={sw(0.8)} />);
      }
      if (extra) pared.push(<polygon key="rim" points={pts([P(g0, d3, zW), P(g1, d3, zW), P(g1, dw, zW), P(g0, dw, zW)])} fill="rgba(229,231,235,0.55)" />);
    }

    // gradas y palcos
    const gradas: ReactElement[] = [];
    armar(pPalco).forEach((c, ti) => {
      if (c.t === 'b') {
        const base = lateral ? cAsientosPor[Math.min(2, c.idx)] : i % 2 ? cH1 : cH2;
        const f = mira * (c.idx === 0 ? 1 : c.idx === 1 ? 0.82 : 0.68);
        gradas.push(<polygon key={`b${ti}`} points={pts([P(g0, c.da, c.za), P(g1, c.da, c.za), P(g1, c.db, c.zb), P(g0, c.db, c.zb)])} fill={escalar(base, f)} stroke="rgba(0,0,0,0.45)" strokeWidth={sw(0.5)} />);
        for (const fr of [1 / 3, 2 / 3]) {
          gradas.push(<polyline key={`s${ti}${fr}`} points={pts([P(g0, c.da + (c.db - c.da) * fr, c.za + (c.zb - c.za) * fr), P(g1, c.da + (c.db - c.da) * fr, c.za + (c.zb - c.za) * fr)])} fill="none" stroke="rgba(0,0,0,0.32)" strokeWidth={sw(0.6)} />);
        }
        if (!lateral) gradas.push(<polygon key={`h${ti}`} points={pts([P(g0, c.da + (c.db - c.da) * 0.15, c.za + (c.zb - c.za) * 0.15), P(g1, c.da + (c.db - c.da) * 0.15, c.za + (c.zb - c.za) * 0.15), P(g1, c.da + (c.db - c.da) * 0.3, c.za + (c.zb - c.za) * 0.3), P(g0, c.da + (c.db - c.da) * 0.3, c.za + (c.zb - c.za) * 0.3)])} fill={i % 3 ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.28)'} />);
        if (hinchada) {
          // la gente: una camiseta y una cabeza, repartidas en tres filas por bandeja
          const camisetas = [cH1, cH2, '#f3f4f6'], pieles = ['#e0ac8a', '#c68642', '#8d5524', '#f1c27d'];
          for (const fr of [0.18, 0.5, 0.82]) {
            for (let pe = 0; pe < 3; pe++) {
              const h = Math.abs(Math.imul(i * 73 + ti * 19 + Math.round(fr * 100) * 7 + pe * 131, 2654435761) >>> 8);
              if (h % 100 < 14) continue; // algunos asientos quedan vacíos
              const ang = g0 + (g1 - g0) * ((pe + 0.5) / 3 + ((h % 7) - 3) / 60);
              const dd = c.da + (c.db - c.da) * fr, zz = c.za + (c.zb - c.za) * fr + 0.6;
              const [gx, gy] = P(ang, dd, zz);
              gradas.push(
                <g key={`g${ti}${fr}${pe}`}>
                  <circle cx={gx} cy={gy} r={sw(1.45)} fill={camisetas[h % 3]} />
                  <circle cx={gx} cy={gy - sw(1.9)} r={sw(0.9)} fill={pieles[(h >> 3) % 4]} />
                </g>,
              );
            }
          }
        }
      } else {
        gradas.push(<polygon key={`vc${ti}`} points={pts([P(g0, c.da, c.za), P(g1, c.da, c.za), P(g1, c.da, c.zb), P(g0, c.da, c.zb)])} fill={escalar(i % 2 ? cPalcos : '#1b2230', mira)} stroke="rgba(0,0,0,0.5)" strokeWidth={sw(0.5)} />);
        gradas.push(<polygon key={`vt${ti}`} points={pts([P(g0, c.da, c.zb), P(g1, c.da, c.zb), P(g1, c.db, c.zb), P(g0, c.db, c.zb)])} fill="#161c28" />);
      }
    });

    // techo
    const techo: ReactElement[] = [];
    const hayTecho = m.techo !== 'ninguno' && !(m.techo === 'lados' && !lateral);
    if (hayTecho) {
      const relleno = m.techo === 'burbujas' ? escalar(cFachada ?? col, i % 2 ? 0.85 : 1.05) : m.techo === 'malla' ? 'rgba(226,232,240,0.28)' : escalar('#cfd6e0', 0.8 + 0.2 * mira);
      techo.push(<polygon key="r" points={pts([P(g0, dOut, zR), P(g1, dOut, zR), P(g1, dIn, zR - 8), P(g0, dIn, zR - 8)])} fill={relleno} stroke="rgba(255,255,255,0.6)" strokeWidth={sw(0.6)} />);
      techo.push(<polygon key="c" points={pts([P(g0, dIn, zR - 8), P(g1, dIn, zR - 8), P(g1, dIn, zR - 11), P(g0, dIn, zR - 11)])} fill="rgba(70,78,92,0.9)" />);
      if (m.techo === 'completo' || m.techo === 'malla') techo.push(<polyline key="v" points={pts([P(g0, dOut, zR), P(g0, dIn, zR - 8)])} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={sw(0.6)} />);
      if (i % 6 === 0) techo.unshift(<polyline key="col" points={pts([P(g0, d3, zTop), P(g0, d3, zR)])} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={sw(1.4)} />);
    }
    // cerca de la cámara la pared tapa las gradas: se dibuja al final
    // orden: paredes lejanas, gradas (de lejos a cerca), paredes cercanas y al final los techos (siempre por encima de las gradas)
    const lejos = cerca <= 0;
    if (!oculta) {
      piezas.push({ clave: (lejos ? -1e6 : 1e6) + clave, el: <g key={`w${i}`}>{pared}</g> });
      nodos.push(...gradas);
    }
    piezas.push({ clave, el: <g key={`s${i}`}>{nodos}</g> });
    if (!cortado) piezas.push({ clave: 3e6 + clave, el: <g key={`t${i}`}>{techo}</g> });
  }

  // luces
  const comp = composicionLuces(m);
  // las luces no se ponen delante de la entrada principal (está en el ángulo 90°)
  const chocaEntrada = (g: number) => Math.abs((((g - 90) % 360) + 540) % 360 - 180) < 13;
  const sinTecho = m.techo === 'ninguno' || cortado; // en el corte no se dibuja el techo, así que las luces del borde bajan a la pared
  const hLuz = sinTecho ? zW + 2 : zR + 2;
  const dBorde = sinTecho ? dw + 4 : dOut + 2;
  for (let q = 0; q < comp.torres; q++) {
    const g = comp.torres === 4 ? 45 + q * 90 : q * 45;
    if (chocaEntrada(g)) continue;
    const cerca = cerc(g);
    if (cortado && cerca > 0.35) continue;
    const [bx, by] = P(g, dLuz, 0);
    const [tx0, ty0] = P(g, dLuz, zTop + 55);
    piezas.push({
      clave: (cerca > 0 ? 4e6 : -2e6) + prof(g, dLuz),
      el: (
        <g key={`t${q}`}>
          <line x1={bx} y1={by} x2={tx0} y2={ty0} stroke="#6b7280" strokeWidth={sw(3)} />
          <circle cx={tx0} cy={ty0} r={sw(22)} fill={`url(#${id}luz)`} />
          <rect x={tx0 - sw(9)} y={ty0 - sw(6)} width={sw(18)} height={sw(9)} rx={sw(1.5)} fill="#10151f" stroke="#9ca3af" strokeWidth={sw(0.8)} />
          {[-5, 0, 5].map((dx) => <circle key={dx} cx={tx0 + sw(dx)} cy={ty0 - sw(1.5)} r={sw(1.7)} fill="#fff4b0" />)}
        </g>
      ),
    });
  }
  if (comp.puntos) {
    for (let q = 0; q < 24; q++) {
      const g = (q * 360) / 24 + 7.5;
      if (chocaEntrada(g)) continue;
      const cerca = cerc(g);
      if (cortado && cerca > 0.35) continue;
      const [x, y] = P(g, dBorde, hLuz);
      piezas.push({ clave: 3e6 + (cerca > 0 ? 1e6 : 0) + prof(g, dOut) + 0.5, el: <circle key={`l${q}`} cx={x} cy={y} r={sw(2.4)} fill="#fff4b0" stroke="#6b7280" strokeWidth={sw(0.6)} /> });
    }
  }
  if (comp.anillo) {
    for (let q = 0; q < N; q++) {
      const g0 = (q * 360) / N, g1 = ((q + 1) * 360) / N, gm = (g0 + g1) / 2;
      const cerca = cerc(gm);
      if (cortado && cerca > 0.35) continue;
      const a = P(g0, dBorde, hLuz), b = P(g1, dBorde, hLuz);
      piezas.push({
        clave: 3e6 + (cerca > 0 ? 1e6 : 0) + prof(gm, dOut) + 0.5,
        el: (
          <g key={`a${q}`}>
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="rgba(255,244,176,0.3)" strokeWidth={sw(6)} strokeLinecap="round" />
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#fff4b0" strokeWidth={sw(2)} strokeLinecap="round" />
          </g>
        ),
      });
    }
  }

  // entrada principal: portal en el medio de la pared (ángulo 90°), con una marquesina y un cartel con el escudo.
  // Solo se ve si esa pared da hacia la cámara.
  if (cerc(90) > 0.05 && !(cortado && cerc(90) > 0.35)) {
    const gC = 90, gp = 10; // gp: medio ancho del portal, en grados
    const dEnt = dw + 1.5;
    const perGrado = Math.hypot(P(gC + 0.5, dEnt, 0)[0] - P(gC - 0.5, dEnt, 0)[0], P(gC + 0.5, dEnt, 0)[1] - P(gC - 0.5, dEnt, 0)[1]);
    const zA = zW * 0.62, zB = zW + 36; // alto del cartel
    const medio = ((zB - zA) * 100) / 120 / perGrado / 2; // medio ancho del cartel para que el escudo no se deforme
    // el eje horizontal del cartel va de izquierda a derecha en la pantalla, sin importar el giro
    const aIzq = P(gC + medio, dEnt, zB)[0] < P(gC - medio, dEnt, zB)[0] ? gC + medio : gC - medio;
    const aDer = aIzq === gC + medio ? gC - medio : gC + medio;
    const o = P(aIzq, dEnt, zB), xa = P(aDer, dEnt, zB), ya = P(aIzq, dEnt, zA);
    const esc = Math.hypot(xa[0] - o[0], xa[1] - o[1]) / 100; // unidades de pantalla por unidad del escudo
    const mat = [(xa[0] - o[0]) / 100, (xa[1] - o[1]) / 100, (ya[0] - o[0]) / 120, (ya[1] - o[1]) / 120, o[0], o[1]].map((v) => v.toFixed(4)).join(' ');
    const puerta = (g0: number, g1: number, z1: number, fill: string, k: string) => <polygon key={k} points={pts([P(g0, dw, 0), P(g1, dw, 0), P(g1, dw, z1), P(g0, dw, z1)])} fill={fill} stroke="#e5e7eb" strokeWidth={sw(0.8)} />;
    const grosor = sw(1.4) / esc;
    piezas.push({
      clave: 6e6, // el cartel queda por delante de todo (aro de luz, focos)
      el: (
        <g key="entrada">
          {puerta(gC + gp, gC - gp, zW * 0.52, '#0b0f17', 'pu')}
          <polyline points={pts([P(gC, dw, 0), P(gC, dw, zW * 0.52)])} fill="none" stroke="rgba(229,231,235,0.7)" strokeWidth={sw(0.7)} />
          <polygon points={pts([P(gC + gp + 2, dw, zW * 0.58), P(gC - gp - 2, dw, zW * 0.58), P(gC - gp - 2, dEnt + 7, zW * 0.58), P(gC + gp + 2, dEnt + 7, zW * 0.58)])} fill={cAcento} stroke="#e5e7eb" strokeWidth={sw(0.8)} />
          <g transform={`matrix(${mat})`}>
            <rect x={-7} y={-7} width={114} height={134} rx={6} fill="#10151f" stroke={cAcento} strokeWidth={grosor} />
            <EscudoContenido escudo={club.escudo} inicial={club.nombre.trim().charAt(0).toUpperCase() || '?'} siglas={siglasDe(club.escudo, club.nombre)} />
          </g>
        </g>
      ),
    });
  }

  // nombre del estadio (opcional): solo letras pintadas en las paredes de los dos costados (0° y 180°), legibles de izquierda a derecha
  const textoNombre = nombre.trim().toUpperCase();
  const cTexto = colores.textoNombre ?? '#f3f4f6';
  if (m.nombreEnEntrada && textoNombre.length > 0) {
    for (const gN of [0, 180]) {
      if (!(cerc(gN) > 0.05) || (cortado && cerc(gN) > 0.35)) continue;
      const gs = 14, dN = dw + 0.8 + pasoInv * nivInv; // con pared invertida va sobre el nivel de arriba, que es el que sobresale
      const zA = m.perfilPared === 'porAnillos' && zsAn.length > 2 ? zsAn[zsAn.length - 2] + zW * 0.04 : nivInv ? zW * (nivInv / (nivInv + 1) + 0.05) : zW * (niveles ? hNiv(0) / zW + 0.06 : 0.3), zB = zW * (nivInv || (m.perfilPared === 'porAnillos' && zsAn.length > 2) ? 0.96 : 0.78);
      const aIzq = P(gN + gs, dN, zB)[0] < P(gN - gs, dN, zB)[0] ? gN + gs : gN - gs;
      const aDer = aIzq === gN + gs ? gN - gs : gN + gs;
      const o = P(aIzq, dN, zB), xa = P(aDer, dN, zB), ya = P(aIzq, dN, zA);
      const anchoP = Math.hypot(xa[0] - o[0], xa[1] - o[1]), altoP = Math.hypot(ya[0] - o[0], ya[1] - o[1]);
      const W0 = 200, H0 = Math.max(30, Math.min(90, (W0 * altoP) / anchoP));
      const mat = [(xa[0] - o[0]) / W0, (xa[1] - o[1]) / W0, (ya[0] - o[0]) / H0, (ya[1] - o[1]) / H0, o[0], o[1]].map((v) => v.toFixed(4)).join(' ');
      piezas.push({
        clave: 5e6,
        el: (
          <g key={`nombre-estadio${gN}`} transform={`matrix(${mat})`}>
            <text x={W0 / 2} y={H0 * 0.66} textAnchor="middle" fontSize={H0 * 0.5} fontWeight={800} fill={cTexto} stroke="rgba(0,0,0,0.35)" strokeWidth={H0 * 0.015} paintOrder="stroke" fontFamily="system-ui, sans-serif" textLength={Math.min(W0 * 0.9, Math.max(W0 * 0.3, textoNombre.length * H0 * 0.38))} lengthAdjust="spacingAndGlyphs">{textoNombre}</text>
          </g>
        ),
      });
    }
  }

  // banderas
  const ban = m.banderas;
  const bandera = (g: number, dd: number, z0: number, alto: number, k: string, lejos: boolean) => {
    const [bx, by] = P(g, dd, z0);
    const [tx1, ty1] = P(g, dd, z0 + alto);
    const w = sw(15), h = sw(9);
    const pico = (dy: number) => `${(tx1 + w).toFixed(1)},${(ty1 + dy).toFixed(1)}`;
    return {
      clave: (lejos ? -1.5e6 : 4e6) + prof(g, dd),
      el: (
        <g key={k}>
          <line x1={bx} y1={by} x2={tx1} y2={ty1} stroke="#9ca3af" strokeWidth={sw(1.2)} />
          <polygon points={`${tx1.toFixed(1)},${ty1.toFixed(1)} ${(tx1 + w * 0.5).toFixed(1)},${(ty1 + sw(1.6)).toFixed(1)} ${pico(0)} ${pico(h / 2)} ${(tx1 + w * 0.5).toFixed(1)},${(ty1 + h / 2 + sw(1.6)).toFixed(1)} ${tx1.toFixed(1)},${(ty1 + h / 2).toFixed(1)}`} fill={cBan1} />
          <polygon points={`${tx1.toFixed(1)},${(ty1 + h / 2).toFixed(1)} ${(tx1 + w * 0.5).toFixed(1)},${(ty1 + h / 2 + sw(1.6)).toFixed(1)} ${pico(h / 2)} ${pico(h)} ${(tx1 + w * 0.5).toFixed(1)},${(ty1 + h + sw(1.6)).toFixed(1)} ${tx1.toFixed(1)},${(ty1 + h).toFixed(1)}`} fill={cBan2} />
        </g>
      ),
    };
  };
  if (ban === 'entrada' && cerc(90) > 0.05 && !(cortado && cerc(90) > 0.35)) {
    for (const g of [90 - 19, 90 + 19]) piezas.push(bandera(g, dw + 3, 0, zW + 34, `be${g}`, false));
  } else if (ban === 'perimetro') {
    for (let q = 0; q < 12; q++) {
      const g = q * 30 + 15;
      if (Math.abs(g - 90) < 16) continue; // no tapa la entrada
      const c = cerc(g);
      if (cortado && c > 0.35) continue;
      piezas.push(bandera(g, dw + 2, zW, 26, `bp${q}`, c <= 0));
    }
  } else if (ban === 'banderines') {
    const colores3 = [cBan1, cBan2, '#f3f4f6'];
    for (let q = 0; q < N; q++) {
      const g0 = (q * 360) / N, g1 = ((q + 1) * 360) / N, gm = (g0 + g1) / 2;
      const c = cerc(gm);
      if (cortado && c > 0.35) continue;
      const tri: ReactElement[] = [];
      for (let t = 0; t < 2; t++) {
        const ga = g0 + ((t + 0.03) * (g1 - g0)) / 2, gb = g0 + ((t + 0.97) * (g1 - g0)) / 2, gc = (ga + gb) / 2;
        const z0 = zW + 3;
        tri.push(<polygon key={t} points={pts([P(ga, dw + 5, z0 + 8), P(gb, dw + 5, z0 + 8), P(gc, dw + 5, z0 - 26)])} fill={colores3[(q * 2 + t) % 3]} stroke="rgba(0,0,0,0.45)" strokeWidth={sw(0.6)} strokeLinejoin="round" />);
      }
      piezas.push({ clave: (c <= 0 ? -1e6 : 1e6) + prof(gm, dw) + 0.5, el: <g key={`bf${q}`}>{tri}</g> });
    }
  }

  piezas.sort((a, b) => a.clave - b.clave);

  return marco(
    <g transform={`translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k.toFixed(4)})`}>
      {suelo}
      {piezas.map((p) => p.el)}
    </g>,
  );
}
