import { useRef, useState, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import {
  ADORNOS_ESCUDO, CLUB_POR_DEFECTO, FIGURAS_CAPA, FORMAS_ESCUDO, GRUPOS_SIMBOLOS, PARAMS_CAPA, SIMBOLOS_ESCUDO, TIPOS_CAPA, capaNueva, capasDeEscudo,
  type AdornoEscudo, type CapaEscudo, type ConfigClub, type TipoCapa, type ConfigEscudo, type ExtraEscudo, type EfectoEscudo, type FormaEscudo, type SimboloEscudo,
} from '../club';
import { Escudo } from './Escudo';

type CampoColorProps = { etiqueta: string; valor: string; onChange: (v: string) => void };

interface Props {
  club: ConfigClub;
  onCambiar: (club: ConfigClub) => void;
  Color: ComponentType<CampoColorProps>; // el selector de color con paleta de recientes de la pantalla del club
}

// Valores por defecto de las opciones avanzadas (para volver a empezar limpio)
export const LIMPIO: Partial<ConfigEscudo> = {
  patron2: undefined, colorPatron2: undefined, grosorBorde: 4, bordeInterior: false, colorBorde2: undefined,
  estrellas: 0, posSimbolo: 'centro', tamSimbolo: 1, contornoSimbolo: false, siglas: undefined,
  textoBanda: '', colorBanda: undefined, colorTextoBanda: undefined, efecto: 'ninguno',
  rotSimbolo: 0, adorno: 'ninguno', colorAdorno: undefined, textoListon: '', extras: [], capas: undefined,
};

export const PLANTILLAS: { nombre: string; escudo: Partial<ConfigEscudo> }[] = [
  { nombre: 'Clásico', escudo: { forma: 'clasico', patron: 'mitades', simbolo: 'estrella', colorPrincipal: '#1d4ed8', colorSecundario: '#ffffff', colorSimbolo: '#ffd43b', colorBorde: '#0b1020' } },
  { nombre: 'Rojiblanco', escudo: { forma: 'redondeado', patron: 'franjas', simbolo: 'pelota', colorPrincipal: '#b91c1c', colorSecundario: '#ffffff', colorSimbolo: '#ffffff', colorBorde: '#111827', efecto: 'brillo' } },
  { nombre: 'Campeón', escudo: { forma: 'ingles', patron: 'aspa', simbolo: 'corona', colorPrincipal: '#166534', colorSecundario: '#14532d', colorSimbolo: '#fcd34d', colorBorde: '#052e16', estrellas: 3, bordeInterior: true, colorBorde2: '#fcd34d' } },
  { nombre: 'Felino', escudo: { forma: 'barroco', patron: 'liso', simbolo: 'felino', colorPrincipal: '#111827', colorSecundario: '#111827', colorSimbolo: '#f5c518', colorBorde: '#f5c518', grosorBorde: 5, bordeInterior: true, colorBorde2: '#f5c518' } },
  { nombre: 'Puerto', escudo: { forma: 'arco', patron: 'olas', simbolo: 'ancla', colorPrincipal: '#0c4a6e', colorSecundario: '#38bdf8', colorSimbolo: '#ffffff', colorBorde: '#082f49', posSimbolo: 'alto', textoBanda: 'PUERTO', colorBanda: '#082f49', contornoSimbolo: true } },
  { nombre: 'Sol', escudo: { forma: 'circular', patron: 'rayos', simbolo: 'sol', colorPrincipal: '#f59e0b', colorSecundario: '#fbbf24', colorSimbolo: '#7c2d12', colorBorde: '#7c2d12', grosorBorde: 6, efecto: 'brillo' } },
  { nombre: 'Moderno', escudo: { forma: 'moderno', patron: 'chevron', simbolo: 'siglas', colorPrincipal: '#111827', colorSecundario: '#ef4444', colorSimbolo: '#ffffff', colorBorde: '#ffffff', grosorBorde: 3, efecto: 'relieve' } },
  { nombre: 'Fortaleza', escudo: { forma: 'punta', patron: 'bordura', simbolo: 'castillo', colorPrincipal: '#7f1d1d', colorSecundario: '#fcd34d', colorSimbolo: '#fcd34d', colorBorde: '#450a0a', efecto: 'relieve' } },
  { nombre: 'Águila real', escudo: { forma: 'cumbre', patron: 'bandaCentral', simbolo: 'aguila', colorPrincipal: '#7f1d1d', colorSecundario: '#fcd34d', colorSimbolo: '#111827', colorBorde: '#fcd34d', grosorBorde: 5, adorno: 'alas', colorAdorno: '#fcd34d' } },
  { nombre: 'León', escudo: { forma: 'cumbre', patron: 'liso', simbolo: 'leon', colorPrincipal: '#1e3a8a', colorSecundario: '#1e3a8a', colorSimbolo: '#fbbf24', colorBorde: '#fbbf24', grosorBorde: 4, bordeInterior: true, colorBorde2: '#fbbf24', adorno: 'laureles', colorAdorno: '#fbbf24' } },
  { nombre: 'Toro', escudo: { forma: 'iberico', patron: 'mitadDiagonal', simbolo: 'toro', colorPrincipal: '#dc2626', colorSecundario: '#111827', colorSimbolo: '#ffffff', colorBorde: '#ffffff', grosorBorde: 4, contornoSimbolo: true, colorBorde2: '#ffffff' } },
  { nombre: 'Lobo', escudo: { forma: 'ingles', patron: 'diagonales', simbolo: 'lobo', colorPrincipal: '#1f2937', colorSecundario: '#374151', colorSimbolo: '#e5e7eb', colorBorde: '#9ca3af', grosorBorde: 5, efecto: 'relieve' } },
  { nombre: 'Corsarios', escudo: { forma: 'marco', patron: 'horizontales', simbolo: 'calavera', colorPrincipal: '#111827', colorSecundario: '#1f2937', colorSimbolo: '#f9fafb', colorBorde: '#f9fafb', grosorBorde: 3, adorno: 'liston', colorAdorno: '#dc2626', textoListon: 'CORSARIOS' } },
  { nombre: 'Búho', escudo: { forma: 'arco', patron: 'estrellado', simbolo: 'buho', colorPrincipal: '#312e81', colorSecundario: '#4338ca', colorSimbolo: '#fde68a', colorBorde: '#fde68a', grosorBorde: 4, posSimbolo: 'centro' } },
  { nombre: 'Tiburones', escudo: { forma: 'moderno', patron: 'olas', simbolo: 'tiburon', colorPrincipal: '#0369a1', colorSecundario: '#0ea5e9', colorSimbolo: '#f1f5f9', colorBorde: '#0c4a6e', contornoSimbolo: true, efecto: 'brillo' } },
  { nombre: 'Marinero', escudo: { forma: 'circular', patron: 'concentricos', simbolo: 'timon', colorPrincipal: '#0f172a', colorSecundario: '#1e3a8a', colorSimbolo: '#f8fafc', colorBorde: '#f8fafc', grosorBorde: 5, adorno: 'rayos', colorAdorno: '#38bdf8' } },
  { nombre: 'Industrial', escudo: { forma: 'marco', patron: 'panal', simbolo: 'engranaje', colorPrincipal: '#9a3412', colorSecundario: '#c2410c', colorSimbolo: '#fed7aa', colorBorde: '#431407', grosorBorde: 5, efecto: 'relieve' } },
  { nombre: 'Cohete', escudo: { forma: 'ovalo', patron: 'sierra', simbolo: 'cohete', colorPrincipal: '#111827', colorSecundario: '#ef4444', colorSimbolo: '#ffffff', colorBorde: '#ef4444', grosorBorde: 4, estrellas: 2 } },
  { nombre: 'Campeones', escudo: { forma: 'ingles', patron: 'liso', simbolo: 'copa', colorPrincipal: '#14532d', colorSecundario: '#14532d', colorSimbolo: '#fde047', colorBorde: '#fde047', grosorBorde: 4, estrellas: 3, adorno: 'laureles', colorAdorno: '#fde047' } },
  { nombre: 'Ajedrez', escudo: { forma: 'marco', patron: 'ajedrez', simbolo: 'corona', colorPrincipal: '#111827', colorSecundario: '#f8fafc', colorSimbolo: '#ef4444', colorBorde: '#111827', grosorBorde: 5, contornoSimbolo: true } },
];

const PALETAS_AL_AZAR: { p: string; s: string; sim: string; b: string }[] = [
  { p: '#1d4ed8', s: '#ffffff', sim: '#ffd43b', b: '#0b1020' }, { p: '#b91c1c', s: '#ffffff', sim: '#111827', b: '#111827' },
  { p: '#15803d', s: '#ffffff', sim: '#fde047', b: '#052e16' }, { p: '#111827', s: '#dc2626', sim: '#ffffff', b: '#ffffff' },
  { p: '#7c3aed', s: '#fbbf24', sim: '#ffffff', b: '#2e1065' }, { p: '#0e7490', s: '#ffffff', sim: '#fef3c7', b: '#083344' },
  { p: '#ea580c', s: '#111827', sim: '#ffffff', b: '#111827' }, { p: '#ffffff', s: '#1d4ed8', sim: '#dc2626', b: '#1e293b' },
  { p: '#facc15', s: '#111827', sim: '#111827', b: '#111827' }, { p: '#9f1239', s: '#fda4af', sim: '#ffffff', b: '#4c0519' },
  { p: '#0f172a', s: '#38bdf8', sim: '#f8fafc', b: '#38bdf8' }, { p: '#7f1d1d', s: '#fcd34d', sim: '#fcd34d', b: '#fcd34d' },
  { p: '#14532d', s: '#fde047', sim: '#fde047', b: '#052e16' }, { p: '#1e3a8a', s: '#fbbf24', sim: '#ffffff', b: '#fbbf24' },
  { p: '#be123c', s: '#111827', sim: '#fef2f2', b: '#fef2f2' }, { p: '#047857', s: '#f8fafc', sim: '#f8fafc', b: '#022c22' },
  { p: '#4c1d95', s: '#c4b5fd', sim: '#fde68a', b: '#fde68a' }, { p: '#9a3412', s: '#fed7aa', sim: '#fff7ed', b: '#431407' },
  { p: '#1f2937', s: '#f59e0b', sim: '#f59e0b', b: '#f59e0b' }, { p: '#0369a1', s: '#bae6fd', sim: '#ffffff', b: '#082f49' },
  { p: '#a21caf', s: '#fdf4ff', sim: '#fef08a', b: '#4a044e' }, { p: '#374151', s: '#e5e7eb', sim: '#f87171', b: '#111827' },
];

function hslAHex(h: number, s: number, l: number): string {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * c).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

const luminosidad = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};

const elegir = <T,>(lista: readonly T[]): T => lista[Math.floor(Math.random() * lista.length)];

type RangoN = [number, number, number, number];
const entre = (r: RangoN) => r[0] + Math.floor(Math.random() * ((r[1] - r[0]) / r[2] + 1)) * r[2];

function capaAlAzar(tipo: TipoCapa, color: string): CapaEscudo {
  const m = PARAMS_CAPA[tipo];
  const c = capaNueva(tipo, color);
  if (tipo === 'rayas') {
    c.cantidad = 1 + Math.floor(Math.random() * 5);
    c.angulo = elegir([0, 0, 0, 90, 90, 45, -45, 30]);
    c.grosor = Math.max(4, Math.round((100 / c.cantidad) * (0.35 + Math.random() * 0.3)));
    if (c.cantidad === 1) c.grosor = elegir([20, 26, 34]);
    return c;
  }
  if (m.cantidad) c.cantidad = entre(m.cantidad as RangoN);
  if (m.grosor) c.grosor = entre(m.grosor as RangoN);
  if (tipo === 'mitad') c.angulo = elegir([0, 90, -90, 180, 45, -45]);
  else if (tipo === 'cruz') c.angulo = elegir([0, 0, 45]);
  else if (tipo === 'figuras') { c.figura = elegir(FIGURAS_CAPA).valor; c.escala = 0.8 + Math.floor(Math.random() * 9) / 10; }
  else if (m.angulo && tipo !== 'degradado') c.angulo = entre(m.angulo as RangoN);
  return c;
}

// Paleta curada o generada con colores armónicos
function paletaAlAzar(): { p: string; s: string; sim: string; b: string } {
  if (Math.random() < 0.6) return elegir(PALETAS_AL_AZAR);
  const h = Math.floor(Math.random() * 360);
  const p = hslAHex(h, 62 + Math.random() * 20, 30 + Math.random() * 14);
  const s = elegir(['#ffffff', '#f8fafc', hslAHex((h + 180) % 360, 70, 62), hslAHex((h + 30) % 360, 80, 70), '#fbbf24']);
  const sim = elegir(['#ffffff', '#fcd34d', '#111827', hslAHex((h + 150) % 360, 75, 68)]);
  return { p, s, sim, b: hslAHex(h, 55, 12) };
}

const FORMAS_FUT: FormaEscudo[] = FORMAS_ESCUDO.map((f) => f.valor);

// Cada receta es un "estilo" de escudo con sus propias formas, diseños, símbolos y adornos
const RECETAS: { formas: FormaEscudo[]; diseños: TipoCapa[]; simbolos: SimboloEscudo[]; adornos: AdornoEscudo[]; estrellas?: boolean }[] = [
  { // heráldico
    formas: FORMAS_FUT,
    diseños: ['cuarteles', 'cruz', 'bordura', 'jefe', 'pila', 'chevron', 'mitad', 'rayas', 'figuras'],
    simbolos: ['leon', 'aguila', 'castillo', 'corona', 'espadas', 'flordelis', 'casco', 'cruzMaltesa', 'toro', 'caballo', 'lobo'],
    adornos: ['ninguno', 'ninguno', 'corona', 'laureles', 'liston'],
  },
  { // moderno
    formas: FORMAS_FUT,
    diseños: ['rayas', 'rayas', 'mitad', 'chevron', 'degradado', 'sierra', 'jefe'],
    simbolos: ['siglas', 'inicial', 'rayo', 'estrella', 'pelota', 'engranaje', 'cohete', 'botin', 'ala', 'diamante'],
    adornos: ['ninguno', 'ninguno', 'ninguno', 'liston'],
  },
  { // náutico
    formas: FORMAS_FUT,
    diseños: ['olas', 'rayas', 'concentricos', 'figuras', 'mitad'],
    simbolos: ['ancla', 'timon', 'velero', 'tiburon', 'gaviota', 'ola', 'brujula', 'tridente'],
    adornos: ['ninguno', 'liston', 'laureles', 'rayos'],
  },
  { // fieras
    formas: FORMAS_FUT,
    diseños: ['rayos', 'rayas', 'mitad', 'figuras', 'sierra', 'chevron'],
    simbolos: ['felino', 'leon', 'lobo', 'toro', 'aguila', 'buho', 'tiburon', 'caballo'],
    adornos: ['ninguno', 'alas', 'rayos', 'laureles'],
  },
  { // campeón
    formas: FORMAS_FUT,
    diseños: ['cruz', 'figuras', 'rayos', 'bordura', 'rayas', 'concentricos'],
    simbolos: ['copa', 'corona', 'estrella', 'sol', 'pelota', 'ala', 'llama'],
    adornos: ['laureles', 'alas', 'rayos', 'corona', 'liston'],
    estrellas: true,
  },
  { // rebelde
    formas: FORMAS_FUT,
    diseños: ['rayas', 'mitad', 'cruz', 'sierra', 'figuras', 'cuarteles'],
    simbolos: ['calavera', 'espadas', 'martillos', 'bandera', 'llave', 'ojo', 'rayo', 'cruz', 'montana'],
    adornos: ['ninguno', 'ninguno', 'liston', 'alas'],
  },
];

const caja = (activa: boolean): CSSProperties => ({
  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: 4, background: 'var(--bg-elev)',
  border: activa ? '2px solid var(--club)' : '1px solid var(--borde)', borderRadius: 8, cursor: 'pointer', color: 'var(--texto)', fontSize: 10,
});

function Bloque({ titulo, ayuda, children }: { titulo: string; ayuda?: string; children: ReactNode }) {
  return (
    <div style={{ borderTop: '1px solid var(--borde)', marginTop: 12, paddingTop: 10 }}>
      <h3 style={{ margin: '0 0 2px', fontSize: 14 }}>{titulo}</h3>
      {ayuda && <p className="ayuda" style={{ margin: '0 0 8px' }}>{ayuda}</p>}
      {children}
    </div>
  );
}

const rejilla: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: 6, margin: '6px 0' };

export function EditorEscudo({ club, onCambiar, Color }: Props) {
  const e = club.escudo;
  const vista = useRef<HTMLDivElement>(null);
  const poner = (parcial: Partial<ConfigEscudo>) => onCambiar({ ...club, escudo: { ...e, ...parcial } });
  const capas = capasDeEscudo(e);
  const ponerCapas = (c: CapaEscudo[]) => poner({ capas: c, patron: 'liso', patron2: undefined });
  // Miniatura limpia: sin banda ni estrellas para que se vea solo lo que se está eligiendo
  const mini = (parcial: Partial<ConfigEscudo>): ConfigEscudo => ({ ...e, textoBanda: '', estrellas: 0, adorno: 'ninguno', extras: [], rotSimbolo: 0, patron: 'liso', patron2: undefined, capas: [], ...parcial });

  // Historial para poder volver atrás después de un "al azar", una plantilla o un restablecer
  const [historial, setHistorial] = useState<ConfigEscudo[]>([]);
  const aplicar = (nuevo: ConfigEscudo) => {
    setHistorial((h) => [...h.slice(-29), e]);
    onCambiar({ ...club, escudo: nuevo });
  };
  const deshacer = () => {
    const ultimo = historial[historial.length - 1];
    if (!ultimo) return;
    setHistorial((h) => h.slice(0, -1));
    onCambiar({ ...club, escudo: ultimo });
  };

  const alAzar = () => {
    const c = paletaAlAzar();
    const r = elegir(RECETAS);
    const adorno = elegir(r.adornos);
    const simbolo = elegir(r.simbolos);
    const diseno = elegir(r.diseños);
    const capas: CapaEscudo[] = [capaAlAzar(diseno, c.s)];
    if (Math.random() < 0.28) capas.push(capaAlAzar(elegir<TipoCapa>(['bordura', 'rayas', 'cruz', 'jefe', 'chevron']), c.sim));
    const extras: ExtraEscudo[] = [];
    const sorteo = Math.random();
    if (sorteo < 0.18) {
      extras.push({ simbolo: 'estrella', x: -25, y: 30, tam: 0.38, rot: 0, color: c.sim }, { simbolo: 'estrella', x: 25, y: 30, tam: 0.38, rot: 0, color: c.sim });
    } else if (sorteo < 0.26) {
      extras.push({ simbolo: elegir<SimboloEscudo>(['pelota', 'estrella', 'rayo', 'corona']), x: 0, y: 92, tam: 0.5, rot: 0, color: c.s });
    }
    const conBanda = adorno !== 'liston' && Math.random() < 0.15;
    aplicar({
      ...e, ...LIMPIO,
      forma: elegir(r.formas),
      patron: 'liso', patron2: undefined, capas,
      simbolo,
      colorPrincipal: c.p, colorSecundario: c.s, colorSimbolo: c.sim, colorBorde: c.b,
      grosorBorde: elegir([3, 4, 5, 6]),
      bordeInterior: Math.random() < 0.3, colorBorde2: c.sim,
      estrellas: r.estrellas && Math.random() < 0.7 ? 1 + Math.floor(Math.random() * 3) : Math.random() < 0.12 ? 1 : 0,
      contornoSimbolo: Math.random() < 0.5,
      textoBanda: conBanda ? club.nombre.slice(0, 10).toUpperCase() : '', colorBanda: c.b, colorTextoBanda: luminosidad(c.sim) > 0.6 ? '#111827' : '#ffffff',
      adorno,
      colorAdorno: luminosidad(c.p) > 0.55 ? c.b : c.sim,
      textoListon: adorno === 'liston' ? club.nombre.slice(0, 12).toUpperCase() : '',
      extras,
      efecto: elegir<EfectoEscudo>(['ninguno', 'brillo', 'relieve']),
    });
  };

  // Cambia solo los colores y deja el diseño como está
  const soloColores = () => {
    const c = paletaAlAzar();
    aplicar({
      ...e,
      colorPrincipal: c.p, colorSecundario: c.s, colorSimbolo: c.sim, colorBorde: c.b,
      colorPatron2: c.sim, colorBorde2: c.sim, colorBanda: c.b,
      capas: capasDeEscudo(e).map((x, i) => ({ ...x, color: i === 0 ? c.s : c.sim })), patron: 'liso', patron2: undefined,
      colorAdorno: luminosidad(c.p) > 0.55 ? c.b : c.sim,
      colorTextoBanda: luminosidad(c.sim) > 0.6 ? '#111827' : '#ffffff',
      extras: (e.extras ?? []).map((x) => ({ ...x, color: c.sim })),
    });
  };

  const descargar = () => {
    const svg = vista.current?.querySelector('svg');
    if (!svg) return;
    const copia = svg.cloneNode(true) as SVGSVGElement;
    copia.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const blob = new Blob([new XMLSerializer().serializeToString(copia)], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `escudo-${(club.nombre || 'club').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const slider = (etiqueta: string, valor: number, min: number, max: number, paso: number, onChange: (v: number) => void, texto?: string) => (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 12, minWidth: 150 }}>
      {etiqueta}: <b>{texto ?? valor}</b>
      <input type="range" min={min} max={max} step={paso} value={valor} onChange={(ev) => onChange(Number(ev.target.value))} />
    </label>
  );

  return (
    <section className="panel" style={{ maxHeight: 'calc(100vh - 110px)', overflowY: 'auto' }}>
      <h2>Escudo</h2>

      <div className="club-vista-grande" ref={vista} style={{ gap: 14, alignItems: 'flex-end' }}>
        <Escudo escudo={e} nombre={club.nombre} tamano={200} />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <Escudo escudo={e} nombre={club.nombre} tamano={64} />
          <Escudo escudo={e} nombre={club.nombre} tamano={32} />
          <span className="ayuda" style={{ fontSize: 10 }}>así se ve chico</span>
        </div>
      </div>
      <div className="controles" style={{ marginTop: 8 }}>
        <button type="button" onClick={alAzar}>🎲 Al azar</button>
        <button type="button" onClick={soloColores}>🎨 Cambiar colores</button>
        <button type="button" onClick={deshacer} disabled={historial.length === 0}>↶ Deshacer</button>
        <button type="button" onClick={descargar}>⬇ Descargar SVG</button>
        <button type="button" onClick={() => aplicar({ ...CLUB_POR_DEFECTO.escudo })}>Restablecer escudo</button>
      </div>

      <Bloque titulo="Plantillas" ayuda="Puntos de partida: cambian todo el escudo, después podés retocarlo.">
        <div style={rejilla}>
          {PLANTILLAS.map((t) => (
            <button key={t.nombre} type="button" title={t.nombre} style={caja(false)} onClick={() => aplicar({ ...e, ...LIMPIO, ...t.escudo })}>
              <Escudo escudo={{ ...CLUB_POR_DEFECTO.escudo, ...LIMPIO, ...t.escudo }} nombre={club.nombre} tamano={56} />
              <div>{t.nombre}</div>
            </button>
          ))}
        </div>
      </Bloque>

      <Bloque titulo="Forma">
        <div style={rejilla}>
          {FORMAS_ESCUDO.map((f) => (
            <button key={f.valor} type="button" title={f.etiqueta} style={caja(e.forma === f.valor)} onClick={() => poner({ forma: f.valor as FormaEscudo })}>
              <Escudo escudo={mini({ forma: f.valor, simbolo: 'ninguno' })} nombre={club.nombre} tamano={48} />
              <div>{f.etiqueta}</div>
            </button>
          ))}
        </div>
        <div className="controles">
          <Color etiqueta="Color de fondo" valor={e.colorPrincipal} onChange={(v) => poner({ colorPrincipal: v })} />
        </div>
      </Bloque>

      <Bloque titulo="Diseño de fondo" ayuda="Armalo por capas: agregá rayas, cruces, figuras… y ajustá cantidad, grosor, ángulo y posición de cada una. Las capas de abajo se dibujan encima.">
        {capas.map((cp, i) => {
          const m = PARAMS_CAPA[cp.tipo];
          const cambiar = (parcial: Partial<CapaEscudo>) => ponerCapas(capas.map((x, j) => (j === i ? { ...x, ...parcial } : x)));
          const mover = (d: number) => {
            const k = i + d;
            if (k < 0 || k >= capas.length) return;
            const nueva = [...capas];
            [nueva[i], nueva[k]] = [nueva[k], nueva[i]];
            ponerCapas(nueva);
          };
          const par = (clave: 'cantidad' | 'grosor' | 'angulo' | 'posicion' | 'escala', etiqueta: string, sufijo = '') => {
            const r = m[clave];
            if (!r) return null;
            const v = cp[clave] ?? r[3];
            return slider(etiqueta, v, r[0], r[1], r[2], (x) => cambiar({ [clave]: x }), `${clave === 'escala' ? Math.round(v * 100) : v}${sufijo}`);
          };
          return (
            <div key={i} style={{ border: '1px solid var(--borde)', borderRadius: 8, padding: 8, marginBottom: 8 }}>
              <div className="controles" style={{ alignItems: 'center' }}>
                <Escudo escudo={mini({ capas: [cp] })} nombre={club.nombre} tamano={42} />
                <b style={{ fontSize: 13 }}>Capa {i + 1}: {m.etiqueta}</b>
                <Color etiqueta="Color" valor={cp.color} onChange={(v) => cambiar({ color: v })} />
                <button type="button" onClick={() => mover(-1)} disabled={i === 0} title="Dibujar antes">↑</button>
                <button type="button" onClick={() => mover(1)} disabled={i === capas.length - 1} title="Dibujar después">↓</button>
                <button type="button" onClick={() => ponerCapas(capas.filter((_, j) => j !== i))}>Quitar</button>
              </div>
              <p className="ayuda" style={{ margin: '2px 0 4px' }}>{m.ayuda}</p>
              {m.figura && (
                <div style={rejilla}>
                  {FIGURAS_CAPA.map((f) => (
                    <button key={f.valor} type="button" style={caja((cp.figura ?? 'rombos') === f.valor)} onClick={() => cambiar({ figura: f.valor })}>{f.etiqueta}</button>
                  ))}
                </div>
              )}
              <div className="controles" style={{ alignItems: 'flex-end' }}>
                {par('cantidad', 'Cantidad')}
                {par('grosor', 'Grosor')}
                {par('angulo', 'Ángulo', '°')}
                {par('posicion', 'Posición')}
                {par('escala', 'Tamaño', '%')}
              </div>
            </div>
          );
        })}
        {capas.length < 4 ? (
          <>
            <b style={{ fontSize: 12 }}>Agregar capa</b>
            <div style={rejilla}>
              {TIPOS_CAPA.map((t) => (
                <button key={t} type="button" title={PARAMS_CAPA[t].etiqueta} style={caja(false)} onClick={() => ponerCapas([...capas, capaNueva(t, capas.length ? e.colorSimbolo : e.colorSecundario)])}>
                  <Escudo escudo={mini({ capas: [capaNueva(t, e.colorSecundario)] })} nombre={club.nombre} tamano={46} />
                  <div style={{ maxWidth: 58, textAlign: 'center' }}>{PARAMS_CAPA[t].etiqueta}</div>
                </button>
              ))}
            </div>
          </>
        ) : <p className="ayuda">Máximo 4 capas.</p>}
        {capas.length > 0 && <button type="button" onClick={() => ponerCapas([])}>Quitar todo el diseño</button>}
      </Bloque>

      <Bloque titulo="Símbolo" ayuda={`${SIMBOLOS_ESCUDO.length} símbolos en 5 grupos.`}>
        {GRUPOS_SIMBOLOS.map((g) => (
          <div key={g.titulo}>
            <b style={{ fontSize: 12 }}>{g.titulo}</b>
            <div style={rejilla}>
              {g.valores.map((v) => {
                const s0 = SIMBOLOS_ESCUDO.find((x) => x.valor === v);
                if (!s0) return null;
                return (
                  <button key={v} type="button" title={s0.etiqueta} style={caja(e.simbolo === v)} onClick={() => poner({ simbolo: v })}>
                    <Escudo escudo={mini({ simbolo: v, posSimbolo: 'centro', tamSimbolo: 1, rotSimbolo: 0 })} nombre={club.nombre} tamano={46} />
                    <div style={{ maxWidth: 56, textAlign: 'center' }}>{s0.etiqueta}</div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <div className="controles" style={{ alignItems: 'flex-end' }}>
          <Color etiqueta="Color del símbolo" valor={e.colorSimbolo} onChange={(v) => poner({ colorSimbolo: v })} />
          {slider('Tamaño', e.tamSimbolo ?? 1, 0.6, 1.6, 0.1, (v) => poner({ tamSimbolo: v }), `${Math.round((e.tamSimbolo ?? 1) * 100)}%`)}
          {slider('Giro', e.rotSimbolo ?? 0, -180, 180, 15, (v) => poner({ rotSimbolo: v }), `${e.rotSimbolo ?? 0}°`)}
          {e.simbolo === 'siglas' && (
            <label style={{ fontSize: 12 }}>
              Siglas (hasta 3 letras)
              <input type="text" maxLength={3} value={e.siglas ?? ''} placeholder={club.abreviatura} onChange={(ev) => poner({ siglas: ev.target.value.toUpperCase() })} />
            </label>
          )}
        </div>
        <div className="controles">
          <span style={{ fontSize: 12 }}>Posición:</span>
          {(['alto', 'centro', 'bajo'] as const).map((pos) => (
            <label key={pos} className="casilla">
              <input type="radio" name="pos-simbolo" checked={(e.posSimbolo ?? 'centro') === pos} onChange={() => poner({ posSimbolo: pos })} />
              {pos === 'alto' ? 'Arriba' : pos === 'centro' ? 'Centro' : 'Abajo'}
            </label>
          ))}
          <label className="casilla">
            <input type="checkbox" checked={!!e.contornoSimbolo} onChange={(ev) => poner({ contornoSimbolo: ev.target.checked })} />
            Contorno
          </label>
        </div>
      </Bloque>

      <Bloque titulo="Adorno alrededor" ayuda="Decoración que rodea al escudo. El escudo se achica un poco para darle lugar.">
        <div style={rejilla}>
          {ADORNOS_ESCUDO.map((a2) => (
            <button key={a2.valor} type="button" title={a2.etiqueta} style={caja((e.adorno ?? 'ninguno') === a2.valor)} onClick={() => poner({ adorno: a2.valor, colorAdorno: e.colorAdorno ?? e.colorSimbolo })}>
              <Escudo escudo={mini({ adorno: a2.valor, colorAdorno: e.colorAdorno ?? e.colorSimbolo, textoListon: '', extras: [] })} nombre={club.nombre} tamano={56} />
              <div>{a2.etiqueta}</div>
            </button>
          ))}
        </div>
        {(e.adorno ?? 'ninguno') !== 'ninguno' && (
          <div className="controles" style={{ alignItems: 'flex-end' }}>
            <Color etiqueta="Color del adorno" valor={e.colorAdorno ?? e.colorSimbolo} onChange={(v) => poner({ colorAdorno: v })} />
            {e.adorno === 'liston' && (
              <>
                <label style={{ fontSize: 12 }}>
                  Texto del listón
                  <input type="text" maxLength={14} value={e.textoListon ?? ''} placeholder="(sin texto)" onChange={(ev) => poner({ textoListon: ev.target.value })} />
                </label>
                <Color etiqueta="Color del texto" valor={e.colorTextoBanda ?? '#ffffff'} onChange={(v) => poner({ colorTextoBanda: v })} />
              </>
            )}
          </div>
        )}
      </Bloque>

      <Bloque titulo="Símbolos extra" ayuda="Hasta 3 símbolos más: estrellas en los costados, una pelota abajo, lo que quieras. Podés moverlos, achicarlos y girarlos.">
        {(e.extras ?? []).map((x, i) => {
          const cambiar = (parcial: Partial<ExtraEscudo>) => poner({ extras: (e.extras ?? []).map((y, j) => (j === i ? { ...y, ...parcial } : y)) });
          return (
            <div key={i} style={{ border: '1px solid var(--borde)', borderRadius: 8, padding: 8, marginBottom: 8 }}>
              <div className="controles" style={{ alignItems: 'flex-end' }}>
                <label style={{ fontSize: 12 }}>
                  Símbolo {i + 1}
                  <select value={x.simbolo} onChange={(ev) => cambiar({ simbolo: ev.target.value as SimboloEscudo })}>
                    {SIMBOLOS_ESCUDO.filter((s0) => s0.valor !== 'ninguno').map((s0) => <option key={s0.valor} value={s0.valor}>{s0.etiqueta}</option>)}
                  </select>
                </label>
                <Color etiqueta="Color" valor={x.color} onChange={(v) => cambiar({ color: v })} />
                <button type="button" onClick={() => poner({ extras: (e.extras ?? []).filter((_, j) => j !== i) })}>Quitar</button>
              </div>
              <div className="controles" style={{ alignItems: 'flex-end' }}>
                {slider('Horizontal', x.x, -40, 40, 1, (v) => cambiar({ x: v }))}
                {slider('Vertical', x.y, 10, 112, 1, (v) => cambiar({ y: v }))}
                {slider('Tamaño', x.tam, 0.2, 1.2, 0.05, (v) => cambiar({ tam: v }), `${Math.round(x.tam * 100)}%`)}
                {slider('Giro', x.rot, -180, 180, 15, (v) => cambiar({ rot: v }), `${x.rot}°`)}
              </div>
            </div>
          );
        })}
        {(e.extras ?? []).length < 3 && (
          <button type="button" onClick={() => poner({ extras: [...(e.extras ?? []), { simbolo: 'estrella', x: 0, y: 90, tam: 0.5, rot: 0, color: e.colorSimbolo }] })}>
            + Agregar símbolo
          </button>
        )}
      </Bloque>

      <Bloque titulo="Estrellas y banda de texto" ayuda="Las estrellas sirven para mostrar títulos. La banda lleva el nombre u otro texto corto.">
        <div className="controles" style={{ alignItems: 'flex-end' }}>
          {slider('Estrellas', e.estrellas ?? 0, 0, 5, 1, (v) => poner({ estrellas: v }))}
          <label style={{ fontSize: 12 }}>
            Texto de la banda
            <input type="text" maxLength={12} value={e.textoBanda ?? ''} placeholder="(sin banda)" onChange={(ev) => poner({ textoBanda: ev.target.value })} />
          </label>
        </div>
        {(e.textoBanda ?? '').trim() && (
          <div className="controles">
            <Color etiqueta="Fondo de la banda" valor={e.colorBanda ?? e.colorBorde} onChange={(v) => poner({ colorBanda: v })} />
            <Color etiqueta="Color del texto" valor={e.colorTextoBanda ?? '#ffffff'} onChange={(v) => poner({ colorTextoBanda: v })} />
          </div>
        )}
      </Bloque>

      <Bloque titulo="Borde y acabado">
        <div className="controles" style={{ alignItems: 'flex-end' }}>
          <Color etiqueta="Color del borde" valor={e.colorBorde} onChange={(v) => poner({ colorBorde: v })} />
          {slider('Grosor del borde', e.grosorBorde ?? 4, 0, 10, 1, (v) => poner({ grosorBorde: v }))}
          <label className="casilla">
            <input type="checkbox" checked={!!e.bordeInterior} onChange={(ev) => poner({ bordeInterior: ev.target.checked })} />
            Línea interior
          </label>
          {e.bordeInterior && <Color etiqueta="Color de la línea" valor={e.colorBorde2 ?? e.colorSecundario} onChange={(v) => poner({ colorBorde2: v })} />}
        </div>
        <div className="controles">
          <span style={{ fontSize: 12 }}>Efecto:</span>
          {([['ninguno', 'Plano'], ['brillo', 'Brillo'], ['relieve', 'Relieve']] as const).map(([v, txt]) => (
            <label key={v} className="casilla">
              <input type="radio" name="efecto-escudo" checked={(e.efecto ?? 'ninguno') === v} onChange={() => poner({ efecto: v })} />
              {txt}
            </label>
          ))}
        </div>
      </Bloque>
    </section>
  );
}
