import { useId, type ReactElement } from 'react';
import type { ConfigClub } from '../club';
import { colorFachada2PorDefecto, colorFachadaPorDefecto, composicionLuces, MEJORAS_COMPLETO, type ColoresEstadio, type MejorasEstadio, type ModeloEstadio, type SectorEstadio } from '../estadio';
import { EscudoContenido, siglasDe } from './Escudo';

// Vista aérea del estadio en un lienzo de 600 x 400. Cada modelo es un estadio terminado:
// potrero · barrio · pista · tribuna principal · tazones cerrados (rectangular, ovalado, fachada, octogonal, coliseo, techado)
const PX0 = 180, PY0 = 125, PW = 240, PH = 150; // cancha (siempre en el centro)
const CX = 300, CY = 200;

interface Props {
  club: ConfigClub;
  modelo: ModeloEstadio;
  mejoras?: MejorasEstadio; // solo para las formas (rectangular, ovalado, octogonal, coliseo); sin esto se dibuja completo
  colores?: ColoresEstadio;
  seleccion?: SectorEstadio | null;
  hinchada?: boolean; // dibuja gente en las bandejas
  ancho?: number;
}

const rad = (g: number) => (g * Math.PI) / 180;
const punto = (g: number, rx: number, ry: number): [number, number] => [CX + rx * Math.cos(rad(g)), CY + ry * Math.sin(rad(g))];
// anillo entre dos elipses concéntricas (se rellena con evenodd)
const anillo = (rx1: number, ry1: number, rx2: number, ry2: number) =>
  `M${CX - rx2} ${CY} a${rx2} ${ry2} 0 1 0 ${2 * rx2} 0 a${rx2} ${ry2} 0 1 0 ${-2 * rx2} 0 Z M${CX - rx1} ${CY} a${rx1} ${ry1} 0 1 0 ${2 * rx1} 0 a${rx1} ${ry1} 0 1 0 ${-2 * rx1} 0 Z`;

// Formas de tazón: superelipse (p = 2 elipse; más alto = más rectangular) u octógono (c = cuánto se cortan las esquinas)
type Forma = { k: 'se'; p: number } | { k: 'oct'; c: number };
const se = (g: number, rx: number, ry: number, f: Forma): [number, number] => {
  const a = Math.abs(Math.cos(rad(g))) / rx;
  const b = Math.abs(Math.sin(rad(g))) / ry;
  const m = f.k === 'se' ? Math.pow(Math.pow(a, f.p) + Math.pow(b, f.p), 1 / f.p) : Math.max(a, b, (a + b) / f.c);
  const t = 1 / m;
  return [CX + t * Math.cos(rad(g)), CY + t * Math.sin(rad(g))];
};
const poli = (rx: number, ry: number, f: Forma, pasos = 360) => Array.from({ length: pasos }, (_, i) => se((i * 360) / pasos, rx, ry, f));
const dPoli = (pts: [number, number][]) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
interface Radio { rx: number; ry: number }
const anilloSE = (a: Radio, b: Radio, f: Forma) => dPoli(poli(b.rx, b.ry, f)) + dPoli(poli(a.rx, a.ry, f));

// Las formas de tazón: geometría base y tamaño de las bandejas. Lo demás (anillos, palcos, techo, luces, fachada) viene de las mejoras.
interface Tazon { forma: Forma; rx0: number; ry0: number; k: number; bajo: number; alto: number; palco: number; anchoPalcos: number }
const TAZONES: Partial<Record<ModeloEstadio, Tazon>> = {
  rectangular: { forma: { k: 'se', p: 4.6 }, rx0: 158, ry0: 108, k: 0.88, bajo: 30, alto: 24, palco: 8, anchoPalcos: 200 },
  ovalado: { forma: { k: 'se', p: 2 }, rx0: 168, ry0: 113, k: 0.88, bajo: 30, alto: 28, palco: 8, anchoPalcos: 200 },
  octogonal: { forma: { k: 'oct', c: 1.6 }, rx0: 160, ry0: 110, k: 0.88, bajo: 30, alto: 24, palco: 8, anchoPalcos: 200 },
  coliseo: { forma: { k: 'se', p: 2 }, rx0: 142, ry0: 142, k: 1, bajo: 14, alto: 18, palco: 4, anchoPalcos: 200 },
};

// Cómo se reparte un tazón según sus mejoras: capas de afuera hacia adentro (bandejas y anillos de palcos), fachada y techo.
// Lo usan la vista desde arriba y el corte lateral.
export function layoutTazon(modelo: ModeloEstadio, m: MejorasEstadio) {
  const cfg = TAZONES[modelo];
  if (!cfg) return null;
  const n = m.anillos;
  // grosor de cada bandeja: con tres anillos son más finas para que el estadio no se agrande de más
  const tam = n === 1 ? [cfg.bajo] : n === 2 ? [cfg.bajo, cfg.alto] : [Math.round(cfg.bajo * 0.75), Math.round(cfg.alto * 0.75), Math.round(cfg.alto * 0.7)];
  const extra = m.fachada !== 'ninguna' ? 'fachada' : null;
  const extraFach = extra === 'fachada' ? 19 : 0;
  // capas de afuera hacia adentro: bandejas (b) y anillos de palcos (v). Con 1 anillo los palcos son franjas aparte.
  const capas: { t: 'b' | 'v'; w: number }[] = [{ t: 'b', w: tam[0] }];
  if (n >= 2) {
    if (m.palcos >= 1) capas.push({ t: 'v', w: cfg.palco });
    capas.push({ t: 'b', w: tam[1] });
  }
  if (n === 3) {
    if (m.palcos === 2) capas.push({ t: 'v', w: cfg.palco });
    capas.push({ t: 'b', w: tam[2] });
  } else if (n === 2 && m.palcos === 2) capas.push({ t: 'v', w: cfg.palco });
  const d1 = tam[0];
  const d3 = capas.reduce((t, c) => t + c.w, 0);
  const dtecho = d3 + (m.techo === 'malla' ? 16 : m.techo === 'visera' ? 8 : 14);
  return { cfg, n, capas, d1, d3, extra, extraFach, dtecho };
}

// Punto del borde de un tazón (relativo al centro de la cancha), a un ángulo g y a una distancia d del borde de la explanada.
// Lo usa la vista isométrica.
export function puntoTazon(modelo: ModeloEstadio, g: number, d: number): [number, number] {
  const cfg = TAZONES[modelo];
  if (!cfg) return [0, 0];
  const [x, y] = se(g, cfg.rx0 + d, cfg.ry0 + d * cfg.k, cfg.forma);
  return [x - CX, y - CY];
}

// Oscurece un color #rrggbb multiplicándolo por un factor
function sombrear(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0');
  return `#${c((n >> 16) & 255)}${c((n >> 8) & 255)}${c(n & 255)}`;
}

export function VistaEstadio({ club, modelo, mejoras, colores = {}, seleccion = null, hinchada = false, ancho = 600 }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const e = club.escudo;
  const col = club.camisetaTitular.colorPrincipal;
  const col2 = club.camisetaTitular.colorSecundario;
  const cAsientos = colores.asientos ?? col;
  const cAsientosPor = [cAsientos, colores.asientos2 ?? cAsientos, colores.asientos3 ?? cAsientos]; // por bandeja
  const cH1 = colores.hinchada1 ?? col;
  const cH2 = colores.hinchada2 ?? col2;
  const cPalcos = colores.palcos ?? '#f5c542';
  const cCesped = colores.cesped ?? '#2f8f46';
  const cFachada = colores.fachada;
  const fachadaTipo = mejoras?.fachada ?? 'ninguna';
  const cFachadaBase = cFachada ?? colorFachadaPorDefecto(fachadaTipo, col);
  const cFachada2 = colores.fachada2 ?? colorFachada2PorDefecto(fachadaTipo, cFachadaBase, col2);
  const cespedEstilo = mejoras?.cesped ?? 'rayas';
  const atenuar = (s: SectorEstadio) => (seleccion && seleccion !== s ? 0.38 : 1);
  const resalte = (s: SectorEstadio) => (seleccion === s ? { stroke: '#ffffff', strokeWidth: 2.4 } : { stroke: 'rgba(0,0,0,0.5)', strokeWidth: 1 });
  const rel = (s: SectorEstadio, bandeja = 0) => `url(#${id}${s === 'populares' ? 'pop' : `pla${bandeja}`})`;

  const defs = (
    <defs>
      <pattern id={`${id}pop`} width="8" height="8" patternUnits="userSpaceOnUse">
        <rect width="8" height="8" fill="#363d4c" />
        <circle cx="1.6" cy="1.8" r="1.35" fill={cH1} />
        <circle cx="5.4" cy="1.4" r="1.35" fill="#f3f4f6" />
        <circle cx="3.4" cy="4.6" r="1.35" fill={cH2} />
        <circle cx="7" cy="5.2" r="1.35" fill={cH1} />
        <circle cx="1.4" cy="7" r="1.25" fill="#f3f4f6" />
        <circle cx="5.6" cy="7.4" r="1.25" fill={cH2} />
      </pattern>
      {cAsientosPor.map((ca, k) => (
        <pattern key={`pla${k}`} id={`${id}pla${k}`} width="6" height="5" patternUnits="userSpaceOnUse">
          <rect width="6" height="5" fill="#1f2531" />
          <rect x="0.6" y="0.8" width="4.8" height="3" rx="1" fill={ca} />
          <rect x="0.9" y="1" width="4.2" height="0.9" rx="0.4" fill="rgba(255,255,255,0.22)" />
        </pattern>
      ))}
      <pattern id={`${id}gente`} width="9" height="9" patternUnits="userSpaceOnUse">
        {[[1.6, 2.2, cH1, '#e0ac8a'], [5.6, 1.8, '#f3f4f6', '#c68642'], [3.4, 5.8, cH2, '#8d5524'], [7.4, 6.4, cH1, '#f1c27d']].map(([x, y, cam, piel], k) => (
          <g key={k}>
            <circle cx={Number(x)} cy={Number(y) + 1.1} r={1.5} fill={String(cam)} />
            <circle cx={Number(x)} cy={Number(y) - 0.7} r={0.9} fill={String(piel)} />
          </g>
        ))}
      </pattern>
      <pattern id={`${id}eh`} width="6" height="5" patternUnits="userSpaceOnUse">
        <rect width="6" height="1.1" fill="rgba(0,0,0,0.32)" />
      </pattern>
      <pattern id={`${id}ev`} width="5" height="6" patternUnits="userSpaceOnUse">
        <rect width="1.1" height="6" fill="rgba(0,0,0,0.32)" />
      </pattern>
      <pattern id={`${id}pas`} width="24" height="24" patternUnits="userSpaceOnUse">
        <rect width="24" height="12" fill={sombrear(cCesped, 0.86)} />
        <rect y="12" width="24" height="12" fill={sombrear(cCesped, 0.78)} />
      </pattern>
      <pattern id={`${id}rombo`} width={mejoras?.fachada === 'columnas' ? 16 : 12} height={mejoras?.fachada === 'ladrillo' ? 8 : 12} patternUnits="userSpaceOnUse">
        {fachadaTipo === 'ladrillo' ? (
          <>
            <rect width="12" height="8" fill={cFachadaBase} />
            <path d="M0 0.4 H12 M0 4.4 H12 M3 0.4 V4.4 M9 4.4 V8.4" stroke={cFachada2} strokeOpacity={0.7} strokeWidth={0.8} fill="none" />
          </>
        ) : fachadaTipo === 'vidrio' ? (
          <>
            <rect width="12" height="12" fill={cFachadaBase} />
            <rect width="6" height="12" fill="rgba(255,255,255,0.22)" />
            <path d="M0 0 V12 M6 0 V12" stroke={cFachada2} strokeOpacity={0.7} strokeWidth={0.8} />
          </>
        ) : fachadaTipo === 'columnas' ? (
          <>
            <rect width="16" height="12" fill={cFachada2} />
            <rect width="6" height="12" fill={cFachadaBase} />
          </>
        ) : fachadaTipo === 'franjas' ? (
          <>
            <rect width="12" height="12" fill={cFachadaBase} />
            <rect width="6" height="12" fill={cFachada2} />
          </>
        ) : fachadaTipo === 'tiras' ? (
          <>
            <rect width="12" height="12" fill={cFachadaBase} />
            <rect y="4" width="12" height="4" fill={cFachada2} />
          </>
        ) : fachadaTipo === 'escamas' ? (
          <>
            <rect width="12" height="12" fill={cFachadaBase} />
            {[[0, 0], [12, 0], [0, 12], [12, 12], [6, 6]].map(([x, y], k) => (
              <g key={k}>
                <circle cx={x} cy={y} r={6} fill={cFachadaBase} stroke={cFachada2} strokeOpacity={0.6} strokeWidth={0.8} />
                <circle cx={x} cy={y} r={3.2} fill={cFachada2} fillOpacity={0.16} />
              </g>
            ))}
          </>
        ) : fachadaTipo === 'zigzag' ? (
          <>
            <rect width="12" height="12" fill={cFachadaBase} />
            <path d="M0 3 L3 0 L6 3 L9 0 L12 3 M0 9 L3 6 L6 9 L9 6 L12 9" stroke={cFachada2} strokeWidth={2} fill="none" />
          </>
        ) : fachadaTipo === 'diagonales' ? (
          <>
            <rect width="12" height="12" fill={cFachadaBase} />
            <path d="M0 6 L6 0 L12 0 L0 12 Z M12 6 L12 12 L6 12 Z" fill={cFachada2} />
          </>
        ) : fachadaTipo === 'degrade' ? (
          <>
            <rect width="12" height="12" fill={cFachadaBase} />
            <rect width="12" height="6" fill={cFachada2} fillOpacity={0.5} />
          </>
        ) : fachadaTipo === 'mosaico' ? (
          <>
            <rect width="12" height="12" fill={cFachadaBase} />
            <rect width="6" height="6" fill={cFachada2} />
            <rect x="6" y="6" width="6" height="6" fill={cFachada2} />
          </>
        ) : (
          <>
            <rect width="12" height="12" fill={cFachadaBase} />
            <path d="M6 0 L12 6 L6 12 L0 6 Z" fill={cFachada2} fillOpacity={colores.fachada2 ? 0.7 : 0.16} stroke={cFachada2} strokeOpacity={0.5} strokeWidth={0.7} />
          </>
        )}
      </pattern>
      <filter id={`${id}sh`} x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000" floodOpacity="0.55" />
      </filter>
      <radialGradient id={`${id}luz`} cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#fff7c2" stopOpacity="0.28" />
        <stop offset="1" stopColor="#fff7c2" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}techo`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e5e7eb" stopOpacity="0.38" />
        <stop offset="1" stopColor="#9ca3af" stopOpacity="0.16" />
      </linearGradient>
      <clipPath id={`${id}campo`}><rect x={PX0} y={PY0} width={PW} height={PH} /></clipPath>
      <pattern id={`${id}rbo`} width="28" height="28" patternUnits="userSpaceOnUse" patternTransform={`rotate(45 ${CX} ${CY})`}>
        <rect width="28" height="28" fill="rgba(255,255,255,0.05)" />
        <rect width="14" height="14" fill="rgba(0,0,0,0.09)" />
        <rect x="14" y="14" width="14" height="14" fill="rgba(0,0,0,0.09)" />
      </pattern>
      <pattern id={`${id}burb`} width="14" height="14" patternUnits="userSpaceOnUse">
        <rect width="14" height="14" fill={cFachada ?? col} />
        <path d="M7 1 L13 7 L7 13 L1 7 Z" fill="rgba(255,255,255,0.28)" stroke="rgba(255,255,255,0.65)" strokeWidth={0.8} />
      </pattern>
      <clipPath id={`${id}cIzq`}><polygon points="0,0 300,200 0,400" /></clipPath>
      <clipPath id={`${id}cDer`}><polygon points="600,0 300,200 600,400" /></clipPath>
      <clipPath id={`${id}cArr`}><polygon points="0,0 600,0 300,200" /></clipPath>
      <clipPath id={`${id}cAba`}><polygon points="0,400 600,400 300,200" /></clipPath>
    </defs>
  );

  // Una tribuna: polígono con hinchada o asientos, escalones y borde; se resalta al elegir su sector
  const tribuna = (key: string, s: SectorEstadio, pts: string, esc: 'h' | 'v', oscuro = 0): ReactElement => (
    <g key={key} {...resalte(s)} opacity={atenuar(s)}>
      <polygon points={pts} fill={rel(s)} />
      <polygon points={pts} fill={`url(#${id}e${esc})`} stroke="none" />
      {oscuro > 0 && <polygon points={pts} fill={`rgba(0,0,0,${oscuro})`} stroke="none" />}
    </g>
  );

  // Tribuna redonda: un anillo repartido en cuatro cuñas (populares a los costados, plateas arriba y abajo)
  const anilloTribuna = (key: string, rx1: number, ry1: number, rx2: number, ry2: number, oscuro = 0): ReactElement[] => {
    const d = anillo(rx1, ry1, rx2, ry2);
    const cunas: [string, SectorEstadio, string][] = [['Izq', 'populares', 'izq'], ['Der', 'populares', 'der'], ['Arr', 'plateas', 'arr'], ['Aba', 'plateas', 'aba']];
    const escalones = [0.25, 0.5, 0.75].map((f) => (
      <ellipse key={`${key}e${f}`} cx={CX} cy={CY} rx={rx1 + (rx2 - rx1) * f} ry={ry1 + (ry2 - ry1) * f} fill="none" stroke="rgba(0,0,0,0.26)" strokeWidth={0.8} />
    ));
    const pasillos = Array.from({ length: 36 }, (_, i) => {
      const g = i * 10 + 5;
      const [xa, ya] = punto(g, rx1, ry1);
      const [xb, yb] = punto(g, rx2, ry2);
      return <line key={`${key}p${i}`} x1={xa} y1={ya} x2={xb} y2={yb} stroke="rgba(0,0,0,0.4)" strokeWidth={0.9} />;
    });
    return [
      ...cunas.map(([c, s, k]) => (
        <g key={`${key}${k}`} clipPath={`url(#${id}c${c})`} {...resalte(s)} opacity={atenuar(s)}>
          <path d={d} fillRule="evenodd" fill={rel(s)} />
          {oscuro > 0 && <path d={d} fillRule="evenodd" fill={`rgba(0,0,0,${oscuro})`} stroke="none" />}
        </g>
      )),
      ...(hinchada ? [<path key={`${key}gente`} d={d} fillRule="evenodd" fill={`url(#${id}gente)`} opacity={seleccion ? 0.4 : 1} />] : []),
      <g key={`${key}det`} opacity={seleccion ? 0.5 : 1}>{escalones}{pasillos}</g>,
    ];
  };

  const panelesPubli = (x0: number, x1: number, y: number): ReactElement => {
    const cant = Math.max(2, Math.floor((x1 - x0) / 16));
    const p = (x1 - x0) / cant;
    return (
      <g>
        {Array.from({ length: cant }, (_, i) => (
          <rect key={i} x={x0 + i * p + 0.8} y={y} width={p - 1.6} height={3.4} fill={['#e11d48', '#f8fafc', col, col2, '#facc15'][i % 5]} />
        ))}
      </g>
    );
  };

  // Cancha con líneas, publicidad en el borde, bancos de suplentes y el escudo en el círculo central
  const cancha = (extra: { pasto?: boolean } = {}): ReactElement => (
    <g>
      {extra.pasto && <rect x={PX0 - 10} y={PY0 - 10} width={PW + 20} height={PH + 20} fill={`url(#${id}pas)`} />}
      <rect x={PX0} y={PY0} width={PW} height={PH} fill={cCesped} />
      {cespedEstilo === 'rayas' && Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={PX0 + (i * PW) / 12} y={PY0} width={PW / 12} height={PH} fill={i % 2 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.05)'} />
      ))}
      {cespedEstilo === 'horizontal' && Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={PX0} y={PY0 + (i * PH) / 8} width={PW} height={PH / 8} fill={i % 2 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.05)'} />
      ))}
      {cespedEstilo === 'cuadros' && Array.from({ length: 8 * 12 }, (_, k) => {
        const i = k % 12, j = Math.floor(k / 12);
        return <rect key={k} x={PX0 + (i * PW) / 12} y={PY0 + (j * PH) / 8} width={PW / 12} height={PH / 8} fill={(i + j) % 2 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.05)'} />;
      })}
      {cespedEstilo === 'rombos' && <rect x={PX0} y={PY0} width={PW} height={PH} fill={`url(#${id}rbo)`} />}
      {cespedEstilo === 'circulos' && (
        <g clipPath={`url(#${id}campo)`}>
          {Array.from({ length: 10 }, (_, i) => (
            <circle key={i} cx={CX} cy={CY} r={150 - i * 15} fill={i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.09)'} />
          ))}
        </g>
      )}
      <g fill="none" stroke="rgba(255,255,255,0.88)" strokeWidth={1.4}>
        <rect x={PX0} y={PY0} width={PW} height={PH} />
        <line x1={CX} y1={PY0} x2={CX} y2={PY0 + PH} />
        <circle cx={CX} cy={CY} r={22} />
        <rect x={PX0} y={PY0 + 35} width={38} height={80} />
        <rect x={PX0 + PW - 38} y={PY0 + 35} width={38} height={80} />
        <rect x={PX0} y={PY0 + 55} width={14} height={40} />
        <rect x={PX0 + PW - 14} y={PY0 + 55} width={14} height={40} />
      </g>
      <g fill="rgba(255,255,255,0.95)">
        <rect x={PX0 - 3} y={CY - 7} width={3} height={14} />
        <rect x={PX0 + PW} y={CY - 7} width={3} height={14} />
        <circle cx={CX} cy={CY} r={1.6} />
      </g>
      {panelesPubli(PX0 + 4, PX0 + PW - 4, PY0 - 6)}
      {panelesPubli(PX0 + 4, PX0 + PW - 4, PY0 + PH + 2.6)}
      <rect x={CX - 52} y={PY0 + PH + 9} width={34} height={7} rx={2} fill="rgba(235,240,255,0.7)" stroke="rgba(0,0,0,0.4)" strokeWidth={0.6} />
      <rect x={CX + 18} y={PY0 + PH + 9} width={34} height={7} rx={2} fill="rgba(235,240,255,0.7)" stroke="rgba(0,0,0,0.4)" strokeWidth={0.6} />
      <g transform={`translate(${CX - 11} ${CY - 13}) scale(0.22)`} opacity={0.95}>
        <EscudoContenido escudo={e} inicial={club.nombre.trim().charAt(0).toUpperCase() || '?'} siglas={siglasDe(e, club.nombre)} />
      </g>
    </g>
  );

  const torreLuz = (x: number, y: number, k: string): ReactElement => (
    <g key={k}>
      <circle cx={x} cy={y} r={14} fill={`url(#${id}luz)`} />
      <circle cx={x} cy={y} r={3.4} fill="#fff4b0" stroke="#6b7280" strokeWidth={1} />
    </g>
  );

  const arbusto = (x: number, y: number, r = 10): ReactElement => (
    <g key={`${x}${y}`}>
      <circle cx={x + 2} cy={y + 3} r={r} fill="rgba(0,0,0,0.3)" />
      <circle cx={x} cy={y} r={r} fill="#2f6f3a" />
      <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.55} fill="#3f8a4b" />
    </g>
  );

  let fondo: ReactElement[] = [];
  let pie: ReactElement[] = [];

  if (modelo === 'potrero') {
    // POTRERO: alambrado, un terraplén de tierra abajo y arbustos; nada más
    fondo = [
      <ellipse key="tierra" cx={CX} cy={CY + 6} rx={230} ry={170} fill="#2a3a2a" opacity={0.55} />,
      <rect key="alambre" x={PX0 - 14} y={PY0 - 14} width={PW + 28} height={PH + 28} fill="none" stroke="#b09a6a" strokeWidth={1.6} strokeDasharray="1.5 4" />,
      ...[[PX0 - 14, PY0 - 14], [PX0 + PW + 14, PY0 - 14], [PX0 - 14, PY0 + PH + 14], [PX0 + PW + 14, PY0 + PH + 14]].map(([x, y]) => <rect key={`p${x}${y}`} x={x - 1.5} y={y - 1.5} width={3} height={3} fill="#7a6540" />),
    ];
    pie = [
      <g key="terraplen" filter={`url(#${id}sh)`}>
        {tribuna('pop', 'populares', `${PX0 + 8},${PY0 + PH + 24} ${PX0 + PW - 8},${PY0 + PH + 24} ${PX0 + PW + 2},${PY0 + PH + 42} ${PX0 - 2},${PY0 + PH + 42}`, 'h')}
      </g>,
      arbusto(132, 96, 12), arbusto(468, 92, 11), arbusto(124, 300, 13), arbusto(476, 312, 10),
      <rect key="casilla" x={PX0 + PW + 26} y={PY0 + 20} width={16} height={12} fill="#7a5d3a" stroke="rgba(0,0,0,0.5)" />,
    ];
  }

  if (modelo === 'barrio') {
    // CANCHA DE BARRIO: una tribuna techada abajo (platea) y un graderío de cemento detrás de un arco (populares)
    fondo = [
      <rect key="alambre" x={PX0 - 12} y={PY0 - 12} width={PW + 24} height={PH + 24} fill="none" stroke="#9aa3b2" strokeWidth={1.2} strokeDasharray="3 3" />,
      arbusto(104, 90, 12), arbusto(496, 96, 12), arbusto(500, 308, 11), arbusto(100, 312, 13),
    ];
    pie = [
      <g key="tr" filter={`url(#${id}sh)`}>
        {tribuna('pla', 'plateas', `${PX0 - 10},${PY0 + PH + 22} ${PX0 + PW + 10},${PY0 + PH + 22} ${PX0 + PW + 24},${PY0 + PH + 56} ${PX0 - 24},${PY0 + PH + 56}`, 'h')}
        {tribuna('pop', 'populares', `${PX0 - 28},${PY0 + 6} ${PX0 - 12},${PY0 + 6} ${PX0 - 12},${PY0 + PH - 6} ${PX0 - 28},${PY0 + PH - 6}`, 'v')}
        <polygon points={`${PX0 - 16},${PY0 + PH + 18} ${PX0 + PW + 16},${PY0 + PH + 18} ${PX0 + PW + 30},${PY0 + PH + 28} ${PX0 - 30},${PY0 + PH + 28}`} fill={`url(#${id}techo)`} stroke="rgba(255,255,255,0.4)" />
      </g>,
      torreLuz(PX0 - 22, PY0 - 14, 'l1'), torreLuz(PX0 + PW + 22, PY0 - 14, 'l2'),
    ];
  }

  if (modelo === 'pista') {
    // ESTADIO CON PISTA: pista de atletismo alrededor, dos tribunas rectas y los fondos más bajos
    fondo = [
      <rect key="pista" x={PX0 - 34} y={PY0 - 34} width={PW + 68} height={PH + 68} rx={44} fill="#b4533c" />,
      ...[0, 1, 2].map((i) => <rect key={`c${i}`} x={PX0 - 34 + 7 * (i + 1)} y={PY0 - 34 + 7 * (i + 1)} width={PW + 68 - 14 * (i + 1)} height={PH + 68 - 14 * (i + 1)} rx={44 - 7 * (i + 1)} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={0.9} />),
      <rect key="int" x={PX0 - 8} y={PY0 - 8} width={PW + 16} height={PH + 16} rx={8} fill="#2a6a38" />,
    ];
    const top = PY0 - 34, bot = PY0 + PH + 34;
    pie = [
      <g key="tr" filter={`url(#${id}sh)`}>
        {tribuna('pla1', 'plateas', `${PX0 - 40},${top - 4} ${PX0 + PW + 40},${top - 4} ${PX0 + PW + 52},${top - 40} ${PX0 - 52},${top - 40}`, 'h')}
        {tribuna('pla2', 'plateas', `${PX0 - 40},${bot + 4} ${PX0 + PW + 40},${bot + 4} ${PX0 + PW + 52},${bot + 40} ${PX0 - 52},${bot + 40}`, 'h')}
        {tribuna('pop1', 'populares', `${PX0 - 40},${PY0 + 6} ${PX0 - 62},${PY0 - 8} ${PX0 - 62},${PY0 + PH + 8} ${PX0 - 40},${PY0 + PH - 6}`, 'v')}
        {tribuna('pop2', 'populares', `${PX0 + PW + 40},${PY0 + 6} ${PX0 + PW + 62},${PY0 - 8} ${PX0 + PW + 62},${PY0 + PH + 8} ${PX0 + PW + 40},${PY0 + PH - 6}`, 'v')}
        <g {...resalte('palcos')} opacity={atenuar('palcos')}>
          <rect x={CX - 52} y={top - 52} width={104} height={12} fill="#1b2230" />
          {Array.from({ length: 6 }, (_, i) => <rect key={i} x={CX - 50 + i * 17} y={top - 50} width={13} height={8} rx={1.5} fill={cPalcos} opacity={0.92} />)}
        </g>
      </g>,
      torreLuz(PX0 - 70, top - 36, 'l1'), torreLuz(PX0 + PW + 70, top - 36, 'l2'), torreLuz(PX0 - 70, bot + 36, 'l3'), torreLuz(PX0 + PW + 70, bot + 36, 'l4'),
    ];
  }

  const apron = (f: Forma, rx: number, ry: number): ReactElement => <path key="ap" d={dPoli(poli(rx, ry, f))} fill={`url(#${id}pas)`} />;
  // tribuna de un tazón cerrado, repartida en cuatro cuñas (populares a los costados, plateas arriba y abajo)
  const bandeja = (key: string, f: Forma, a: Radio, b: Radio, oscuro = 0, nBandeja = 0): ReactElement[] => {
    const d = anilloSE(a, b, f);
    const cunas: [string, SectorEstadio, string][] = [['Izq', 'populares', 'izq'], ['Der', 'populares', 'der'], ['Arr', 'plateas', 'arr'], ['Aba', 'plateas', 'aba']];
    const escalones = [0.25, 0.5, 0.75].map((fr) => (
      <path key={`${key}e${fr}`} d={dPoli(poli(a.rx + (b.rx - a.rx) * fr, a.ry + (b.ry - a.ry) * fr, f))} fill="none" stroke="rgba(0,0,0,0.26)" strokeWidth={0.8} />
    ));
    const pasillos = Array.from({ length: 36 }, (_, i) => {
      const g = i * 10 + 5;
      const [xa, ya] = se(g, a.rx, a.ry, f);
      const [xb, yb] = se(g, b.rx, b.ry, f);
      return <line key={`${key}p${i}`} x1={xa} y1={ya} x2={xb} y2={yb} stroke="rgba(0,0,0,0.4)" strokeWidth={0.9} />;
    });
    return [
      ...cunas.map(([c, sec, k]) => (
        <g key={`${key}${k}`} clipPath={`url(#${id}c${c})`} {...resalte(sec)} opacity={atenuar(sec)}>
          <path d={d} fillRule="evenodd" fill={rel(sec, nBandeja)} />
          {oscuro > 0 && <path d={d} fillRule="evenodd" fill={`rgba(0,0,0,${oscuro})`} stroke="none" />}
        </g>
      )),
      ...(hinchada ? [<path key={`${key}gente`} d={d} fillRule="evenodd" fill={`url(#${id}gente)`} opacity={seleccion ? 0.4 : 1} />] : []),
      <g key={`${key}det`} opacity={seleccion ? 0.5 : 1}>{escalones}{pasillos}</g>,
    ];
  };

  const cfg = TAZONES[modelo];
  const esTazon = !!cfg;
  let escalaTazon = 1; // si el estadio crece demasiado, se achica todo para que entre en el lienzo
  if (cfg) {
    const m = mejoras ?? MEJORAS_COMPLETO;
    const f = cfg.forma;
    const R = (d: number): Radio => ({ rx: cfg.rx0 + d, ry: cfg.ry0 + d * cfg.k });
    const { n, capas, d1, d3, extra, extraFach, dtecho } = layoutTazon(modelo, m)!;
    const dLuces = dtecho + extraFach + 8;
    escalaTazon = Math.min(1, 192 / (cfg.ry0 + cfg.k * dLuces), 292 / (cfg.rx0 + dLuces));
    fondo = [<ellipse key="gl" cx={CX} cy={CY} rx={290} ry={198} fill={`url(#${id}luz)`} />, apron(f, cfg.rx0, cfg.ry0)];
    const elementos: ReactElement[] = [];
    let d = 0, nb = 0, nv = 0;
    for (const c of capas) {
      if (c.t === 'b') {
        elementos.push(...bandeja(`b${nb + 1}`, f, R(d), R(d + c.w), [0, 0.18, 0.28][nb], nb));
        nb++;
      } else {
        elementos.push(
          <g key={`vip${nv}`} {...resalte('palcos')} opacity={atenuar('palcos')}>
            <path d={anilloSE(R(d), R(d + c.w), f)} fillRule="evenodd" fill="#1b2230" />
            <path d={dPoli(poli(R(d + c.w / 2).rx, R(d + c.w / 2).ry, f))} fill="none" stroke={cPalcos} strokeWidth={Math.max(2, c.w - 2.6)} strokeDasharray="9 3" />
          </g>,
        );
        nv++;
      }
      d += c.w;
    }
    if (n === 1 && m.palcos >= 1) {
      // con un solo anillo, los palcos son franjas doradas en el borde alto (y en el bajo si son dos)
      (m.palcos === 2 ? ['Ar', 'Ab'] : ['Ar']).forEach((z) =>
        elementos.push(
          <g key={`vip${z}`} {...resalte('palcos')} opacity={atenuar('palcos')} clipPath={`url(#${id}palco${z})`}>
            <path d={dPoli(poli(R(d1).rx + 1.5, R(d1).ry + 1.4, f))} fill="none" stroke={cPalcos} strokeWidth={5.4} strokeDasharray="11 4" />
          </g>,
        ),
      );
    }
    if (extra === 'fachada') {
      elementos.push(
        <g key="fach">
          <path d={anilloSE(R(d3), R(d3 + 16), f)} fillRule="evenodd" fill={`url(#${id}rombo)`} stroke="rgba(255,255,255,0.55)" strokeWidth={1} />
          <path d={anilloSE(R(d3 + 16), R(d3 + 19), f)} fillRule="evenodd" fill="rgba(255,255,255,0.5)" />
        </g>,
      );
    }
    {
      // la entrada principal (todos los estadios la tienen): un portal con un cartel con el escudo, sobre la tribuna de abajo
      const rr = R(d3 + extraFach + 3);
      const [ex, ey] = se(90, rr.rx, rr.ry, f);
      const inicial = club.nombre.trim().charAt(0).toUpperCase() || '?';
      elementos.push(
        <g key="entrada">
          <rect x={ex - 17} y={ey - 3} width={34} height={11} rx={2.5} fill="#10151f" stroke="#e5e7eb" strokeWidth={1} />
          <rect x={ex - 17} y={ey - 3} width={34} height={3} rx={1.5} fill={colores.acento ?? col} />
          <g transform={`translate(${ex - 4.4} ${ey - 4.2}) scale(0.088)`}>
            <EscudoContenido escudo={club.escudo} inicial={inicial} siglas={siglasDe(club.escudo, club.nombre)} />
          </g>
        </g>,
      );
    }
    if (m.banderas !== 'ninguna') {
      const rb = R(d3 + extraFach + 4);
      const bandera = (x: number, y: number, k: string) => (
        <g key={k}>
          <line x1={x} y1={y} x2={x} y2={y - 8} stroke="#9ca3af" strokeWidth={0.8} />
          <polygon points={`${x},${y - 8} ${x + 6},${y - 6.5} ${x},${y - 5}`} fill={colores.bandera1 ?? col} />
          <polygon points={`${x},${y - 5} ${x + 6},${y - 3.5} ${x},${y - 2}`} fill={colores.bandera2 ?? col2} />
        </g>
      );
      if (m.banderas === 'entrada') {
        for (const gg of [90 - 19, 90 + 19]) { const [bx, by] = se(gg, rb.rx, rb.ry, f); elementos.push(bandera(bx, by, `be${gg}`)); }
      } else if (m.banderas === 'perimetro') {
        for (let q = 0; q < 12; q++) {
          const gg = q * 30 + 15;
          if (Math.abs(gg - 90) < 16) continue;
          const [bx, by] = se(gg, rb.rx, rb.ry, f);
          elementos.push(bandera(bx, by, `bp${q}`));
        }
      } else {
        const trazo = dPoli(poli(R(d3 + extraFach + 1.5).rx, R(d3 + extraFach + 1.5).ry, f));
        elementos.push(
          <g key="banderines" fill="none" strokeWidth={3.2}>
            <path d={trazo} stroke={colores.bandera1 ?? col} strokeDasharray="3 6" />
            <path d={trazo} stroke={colores.bandera2 ?? col2} strokeDasharray="3 6" strokeDashoffset={3} />
            <path d={trazo} stroke="#f3f4f6" strokeDasharray="3 6" strokeDashoffset={6} />
          </g>,
        );
      }
    }
    const techoElems: ReactElement[] = [];
    const vigasDe = (a: Radio, b: Radio, cant: number): ReactElement[] =>
      Array.from({ length: cant }, (_, i) => {
        const g = (i * 360) / cant;
        const [xa, ya] = se(g, a.rx, a.ry, f);
        const [xb, yb] = se(g, b.rx, b.ry, f);
        return <line key={i} x1={xa} y1={ya} x2={xb} y2={yb} stroke="rgba(255,255,255,0.45)" strokeWidth={0.9} />;
      });
    if (m.techo === 'completo') {
      techoElems.push(<path key="t" d={anilloSE(R(d3 + extraFach), R(dtecho + extraFach), f)} fillRule="evenodd" fill={`url(#${id}techo)`} stroke="rgba(255,255,255,0.5)" />, <g key="v">{vigasDe(R(d3 + extraFach), R(dtecho + extraFach), 48)}</g>);
    } else if (m.techo === 'visera') {
      // una visera fina que sobresale sobre la última bandeja
      techoElems.push(<path key="vis" d={anilloSE(R(d3 - 10), R(d3 + extraFach + 4), f)} fillRule="evenodd" fill={`url(#${id}techo)`} stroke="rgba(255,255,255,0.7)" strokeWidth={1.2} />);
    } else if (m.techo === 'burbujas') {
      // cubierta de almohadillas en los colores del club
      techoElems.push(
        <g key="burb" opacity={seleccion ? 0.5 : 0.92}>
          <path d={anilloSE(R(d3 + extraFach), R(dtecho + extraFach), f)} fillRule="evenodd" fill={`url(#${id}burb)`} stroke="rgba(255,255,255,0.7)" strokeWidth={1.2} />
        </g>,
      );
    } else if (m.techo === 'malla') {
      // cubre las tribunas y deja la cancha al aire
      const inner = R(10);
      const outer = R(dtecho);
      const rayos = vigasDe(inner, outer, 40);
      techoElems.push(
        <g key="malla" opacity={seleccion ? 0.5 : 1}>
          <path d={anilloSE(inner, outer, f)} fillRule="evenodd" fill={`url(#${id}malla)`} stroke="rgba(255,255,255,0.7)" strokeWidth={1.4} />
          {rayos}
          {[0.33, 0.66].map((fr) => <path key={fr} d={dPoli(poli(inner.rx + (outer.rx - inner.rx) * fr, inner.ry + (outer.ry - inner.ry) * fr, f))} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={0.9} />)}
          <path d={dPoli(poli(inner.rx, inner.ry, f))} fill="none" stroke="#ffffff" strokeWidth={2.4} opacity={0.85} />
        </g>,
      );
    } else if (m.techo === 'lados') {
      ['Arr', 'Aba'].forEach((z) => techoElems.push(<path key={`t${z}`} d={anilloSE(R(d3 + extraFach), R(dtecho + extraFach), f)} fillRule="evenodd" fill={`url(#${id}techo)`} stroke="rgba(255,255,255,0.45)" clipPath={`url(#${id}c${z})`} />));
    }
    const comp = composicionLuces(m);
    const luces: ReactElement[] = [];
    // las luces no se ponen delante de la entrada principal (ángulo 90°)
    const chocaEntrada = (g: number) => Math.abs((((g - 90) % 360) + 540) % 360 - 180) < 13;
    if (comp.anillo) {
      luces.push(
        <g key="aro">
          <path d={dPoli(poli(R(dtecho + extraFach + 4).rx, R(dtecho + extraFach + 4).ry, f))} fill="none" stroke="rgba(255,244,176,0.35)" strokeWidth={6} />
          <path d={dPoli(poli(R(dtecho + extraFach + 4).rx, R(dtecho + extraFach + 4).ry, f))} fill="none" stroke="#fff4b0" strokeWidth={2} />
        </g>,
      );
    }
    if (comp.puntos) {
      const rr = R(dtecho + extraFach + 8);
      for (let i = 0; i < 24; i++) {
        if (chocaEntrada((i * 360) / 24 + 360 / 24 / 2)) continue;
        const [x, y] = se((i * 360) / 24 + 360 / 24 / 2, rr.rx, rr.ry, f);
        luces.push(<circle key={`p${i}`} cx={x} cy={y} r={2.2} fill="#fff4b0" stroke="#6b7280" strokeWidth={0.6} />);
      }
    }
    if (comp.torres) {
      const rr = R(dtecho + extraFach + 6);
      for (let i = 0; i < comp.torres; i++) {
        const gT = comp.torres === 4 ? 45 + i * 90 : i * 45;
        if (chocaEntrada(gT)) continue;
        const [x, y] = se(gT, rr.rx, rr.ry, f);
        luces.push(torreLuz(x, y, `t${i}`));
      }
    }
    pie = [<g key="tr" filter={`url(#${id}sh)`}>{elementos}{techoElems}</g>, <g key="luces">{luces}</g>];
  }

  if (modelo === 'principal') {
    // TRIBUNA PRINCIPAL: dos anillos de gradas con esquinas en diagonal; el lado norte es la tribuna principal (palcos VIP + bandeja alta + cubierta)
    const x0 = PX0 - 10, y0 = PY0 - 10, x1 = PX0 + PW + 10, y1 = PY0 + PH + 10; // explanada de la cancha
    const aT = 34, aB = 24, aL = 30; // anillo bajo: norte, sur, costados
    const xi = x0 - aL, xd = x1 + aL, yN = y0 - aT, yS = y1 + aB; // borde exterior del anillo bajo
    const vip = 20, alta = 26, aL2 = 20, aB2 = 16; // anillo alto: palcos, bandeja alta norte, costados, sur
    const yV = yN - vip, yA = yV - alta; // arriba de los palcos y arriba de la bandeja alta
    const xi2 = xi - aL2, xd2 = xd + aL2, yS2 = yS + aB2;
    const m = aL2 / (vip + alta); // pendiente de la costura de las esquinas
    const xl = (y: number) => xi - (yN - y) * m;
    const xr = (y: number) => xd + (yN - y) * m;
    const banda = (ya: number, yb: number) => `${xl(ya)},${ya} ${xr(ya)},${ya} ${xr(yb)},${yb} ${xl(yb)},${yb}`;
    const cant = 20;
    const paso = (xd - xi) / cant;
    const nombreClub = club.nombre.trim().toUpperCase();
    fondo = [<rect key="pasto" x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={`url(#${id}pas)`} />];
    pie = [
      <g key="tr" filter={`url(#${id}sh)`}>
        {/* anillo bajo */}
        {tribuna('b1', 'plateas', `${x0},${y0} ${x1},${y0} ${xd},${yN} ${xi},${yN}`, 'h')}
        {tribuna('b2', 'plateas', `${x0},${y1} ${x1},${y1} ${xd},${yS} ${xi},${yS}`, 'h')}
        {tribuna('b3', 'populares', `${x0},${y0} ${x0},${y1} ${xi},${yS} ${xi},${yN}`, 'v')}
        {tribuna('b4', 'populares', `${x1},${y0} ${x1},${y1} ${xd},${yS} ${xd},${yN}`, 'v')}
        {/* túnel de vestuarios en la tribuna sur */}
        <g>
          <rect x={CX - 13} y={y1} width={26} height={aB} fill="#0e131c" stroke="rgba(255,255,255,0.35)" />
          <rect x={CX - 9} y={y1 + 2} width={18} height={aB - 4} fill="#1b2433" />
        </g>
        {/* anillo alto */}
        {tribuna('a1', 'plateas', banda(yV, yA), 'h', 0.14)}
        {tribuna('a2', 'plateas', `${xi},${yS} ${xd},${yS} ${xd2},${yS2} ${xi2},${yS2}`, 'h', 0.14)}
        {tribuna('a3', 'populares', `${xi},${yN} ${xi},${yS} ${xi2},${yS2} ${xl(yA)},${yA}`, 'v', 0.14)}
        {tribuna('a4', 'populares', `${xd},${yN} ${xd},${yS} ${xd2},${yS2} ${xr(yA)},${yA}`, 'v', 0.14)}
        {/* palcos VIP con cabinas vidriadas */}
        <g {...resalte('palcos')} opacity={atenuar('palcos')}>
          <polygon points={banda(yN, yV)} fill="#161c28" />
          {Array.from({ length: cant }, (_, i) => (
            <g key={i}>
              <rect x={xi + i * paso + 1.2} y={yV + 3} width={paso - 2.4} height={vip - 7} rx={1.6} fill={cPalcos} opacity={0.94} />
              <rect x={xi + i * paso + 2.4} y={yV + 4.4} width={paso - 4.8} height={2.2} rx={1} fill="rgba(255,255,255,0.55)" />
            </g>
          ))}
        </g>
        {/* escudo del club en mosaico y nombre en la tribuna sur */}
        {nombreClub && (
          <text x={CX} y={yS + 11.6} textAnchor="middle" fontSize={9} fontWeight={800} letterSpacing={1.5} fill="#ffffff" stroke="rgba(0,0,0,0.65)" strokeWidth={0.5} paintOrder="stroke" textLength={Math.min(nombreClub.length * 7.5, 200)} lengthAdjust="spacingAndGlyphs">
            {nombreClub}
          </text>
        )}
        {/* cubierta de la principal: estructura de cercha con borde blanco */}
        <g pointerEvents="none">
          <polygon points={`${xl(yA - 6)},${yA - 6} ${xr(yA - 6)},${yA - 6} ${xr(yV - 4)},${yV - 4} ${xl(yV - 4)},${yV - 4}`} fill={`url(#${id}techo)`} stroke="rgba(255,255,255,0.75)" strokeWidth={1.4} />
          {Array.from({ length: 26 }, (_, i) => {
            const t = (i + 0.5) / 26;
            const ya = yA - 6, yb = yV - 4;
            const xa = xl(ya) + (xr(ya) - xl(ya)) * t;
            const xb = xl(yb) + (xr(yb) - xl(yb)) * t;
            return <line key={i} x1={xa} y1={ya} x2={xb} y2={yb} stroke="rgba(255,255,255,0.28)" strokeWidth={0.7} />;
          })}
          <line x1={xl(yA - 6)} y1={yA - 6} x2={xr(yA - 6)} y2={yA - 6} stroke="rgba(255,255,255,0.9)" strokeWidth={2.2} />
        </g>
        <g pointerEvents="none" transform={`translate(${CX - 9} ${yA - 4}) scale(0.22)`} opacity={0.9}>
          <EscudoContenido escudo={e} inicial={club.nombre.trim().charAt(0).toUpperCase() || '?'} siglas={siglasDe(e, club.nombre)} />
        </g>
        {/* tablero electrónico */}
        <g>
          <rect x={xd2 + 6} y={CY - 24} width={13} height={48} rx={2} fill="#10151f" stroke="#6b7280" />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={xd2 + 8.5} y={CY - 20 + i * 8} width={8} height={4.5} rx={1} fill={i % 2 ? '#4ade80' : '#fde047'} opacity={0.9} />)}
        </g>
      </g>,
      <g key="luces">
        {torreLuz(xi2 - 8, yA - 4, 'l1')}
        {torreLuz(xd2 + 8, yA - 4, 'l2')}
        {torreLuz(xi2 - 8, yS2 + 6, 'l3')}
        {torreLuz(xd2 + 8, yS2 + 6, 'l4')}
      </g>,
    ];
  }

  // el anillo de palcos de los tazones sin anillo completo se recorta a la parte alta
  const anchoRecorte = cfg?.anchoPalcos ?? 200;
  const recorte = (
    <defs>
      <clipPath id={`${id}palcoAr`}><rect x={CX - anchoRecorte / 2} y={0} width={anchoRecorte} height={CY} /></clipPath>
      <clipPath id={`${id}palcoAb`}><rect x={CX - anchoRecorte / 2} y={CY} width={anchoRecorte} height={CY} /></clipPath>
      <pattern id={`${id}malla`} width="8" height="8" patternUnits="userSpaceOnUse">
        <rect width="8" height="8" fill="rgba(226,232,240,0.2)" />
        <path d="M0 0 L8 8 M8 0 L0 8" stroke="rgba(255,255,255,0.45)" strokeWidth="0.7" />
      </pattern>
    </defs>
  );

  const zoom = (modelo === 'potrero' ? 1.28 : modelo === 'barrio' ? 1.2 : modelo === 'pista' ? 1.12 : modelo === 'principal' ? 1.0 : 1) * escalaTazon;
  const desvio = modelo === 'potrero' ? 8 : modelo === 'barrio' ? 4 : modelo === 'principal' ? 14 : 0;

  return (
    <svg viewBox="0 0 600 400" width={ancho} height={(ancho * 400) / 600} role="img" aria-label={`Vista aérea del estadio ${modelo}`} style={{ maxWidth: '100%', height: 'auto', borderRadius: 10, background: '#18202e' }}>
      {defs}
      {recorte}
      <rect width="600" height="400" fill="#1a2332" />
      <g transform={`translate(${CX} ${CY + desvio}) scale(${zoom}) translate(${-CX} ${-CY})`}>
        {fondo}
        {!esTazon ? cancha({ pasto: false }) : null}
        {pie}
        {esTazon ? cancha() : null}
      </g>
    </svg>
  );
}
