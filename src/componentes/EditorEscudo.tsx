import { useEffect, useRef, useState, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import {
  CLUB_POR_DEFECTO, FIGURAS_CAPA, FUENTES_TEXTO, FORMAS_ESCUDO, GRUPOS_SIMBOLOS, PARAMS_CAPA, SIMBOLOS_ESCUDO, TIPOS_CAPA, capaNueva, capasDeEscudo,
  type AdornoEscudo, type CapaEscudo, type ConfigClub, type TipoCapa, type ConfigEscudo, type ExtraEscudo, type TextoEscudo, type FuenteTexto, type EfectoEscudo, type FormaEscudo, type SimboloEscudo, type DivisionEscudo, type ZonaEscudo,
} from '../club';
import { Escudo, Simbolo } from './Escudo';
import { DIVISIONES, zonasPorDefecto } from './escudoZonas';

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
  rotSimbolo: 0, adorno: 'ninguno', colorAdorno: undefined, textoListon: '', extras: [], textos: undefined, capas: undefined,
  division: undefined, angDivision: undefined, posDivision: undefined, grosorDivision: undefined, zonas: undefined,
};

export const PLANTILLAS: { nombre: string; escudo: Partial<ConfigEscudo> }[] = [
  { nombre: 'Clásico', escudo: { forma: 'clasico', patron: 'mitades', simbolo: 'estrella', colorPrincipal: '#1d4ed8', colorSecundario: '#ffffff', colorSimbolo: '#ffd43b', colorBorde: '#0b1020' } },
  { nombre: 'Rojiblanco', escudo: { forma: 'redondeado', patron: 'franjas', simbolo: 'pelota', colorPrincipal: '#b91c1c', colorSecundario: '#ffffff', colorSimbolo: '#ffffff', colorBorde: '#111827', efecto: 'brillo' } },
  { nombre: 'Campeón', escudo: { forma: 'ingles', patron: 'aspa', simbolo: 'corona', colorPrincipal: '#166534', colorSecundario: '#14532d', colorSimbolo: '#fcd34d', colorBorde: '#052e16', estrellas: 3, bordeInterior: true, colorBorde2: '#fcd34d' } },
  { nombre: 'Felino', escudo: { forma: 'barroco', patron: 'liso', simbolo: 'felino', colorPrincipal: '#111827', colorSecundario: '#111827', colorSimbolo: '#f5c518', colorBorde: '#f5c518', grosorBorde: 5, bordeInterior: true, colorBorde2: '#f5c518' } },
  { nombre: 'Puerto', escudo: { forma: 'arco', patron: 'olas', simbolo: 'ancla', colorPrincipal: '#0c4a6e', colorSecundario: '#38bdf8', colorSimbolo: '#ffffff', colorBorde: '#082f49', posSimbolo: 'alto', textoBanda: 'PUERTO', colorBanda: '#082f49', contornoSimbolo: true } },
  { nombre: 'Sol', escudo: { forma: 'circular', patron: 'rayos', simbolo: 'sol', colorPrincipal: '#f59e0b', colorSecundario: '#fbbf24', colorSimbolo: '#7c2d12', colorBorde: '#7c2d12', grosorBorde: 6, efecto: 'brillo' } },
  { nombre: 'Moderno', escudo: { forma: 'moderno', patron: 'chevron', simbolo: 'rayo', colorPrincipal: '#111827', colorSecundario: '#ef4444', colorSimbolo: '#ffffff', colorBorde: '#ffffff', grosorBorde: 3, efecto: 'relieve' } },
  { nombre: 'Fortaleza', escudo: { forma: 'punta', patron: 'bordura', simbolo: 'castillo', colorPrincipal: '#7f1d1d', colorSecundario: '#fcd34d', colorSimbolo: '#fcd34d', colorBorde: '#450a0a', efecto: 'relieve' } },
  { nombre: 'Águila real', escudo: { forma: 'cumbre', patron: 'bandaCentral', simbolo: 'aguila', colorPrincipal: '#7f1d1d', colorSecundario: '#fcd34d', colorSimbolo: '#111827', colorBorde: '#fcd34d', grosorBorde: 5, adorno: 'alas', colorAdorno: '#fcd34d' } },
  { nombre: 'León', escudo: { forma: 'cumbre', patron: 'liso', simbolo: 'leon', colorPrincipal: '#1e3a8a', colorSecundario: '#1e3a8a', colorSimbolo: '#fbbf24', colorBorde: '#fbbf24', grosorBorde: 4, bordeInterior: true, colorBorde2: '#fbbf24', adorno: 'laureles', colorAdorno: '#fbbf24' } },
  { nombre: 'Bisonte', escudo: { forma: 'iberico', patron: 'mitadDiagonal', simbolo: 'bisonte', colorPrincipal: '#dc2626', colorSecundario: '#111827', colorSimbolo: '#ffffff', colorBorde: '#ffffff', grosorBorde: 4, contornoSimbolo: true, colorBorde2: '#ffffff' } },
  { nombre: 'Lobo', escudo: { forma: 'ingles', patron: 'diagonales', simbolo: 'lobo', colorPrincipal: '#1f2937', colorSecundario: '#374151', colorSimbolo: '#e5e7eb', colorBorde: '#9ca3af', grosorBorde: 5, efecto: 'relieve' } },
  { nombre: 'Corsarios', escudo: { forma: 'marco', patron: 'horizontales', simbolo: 'calavera', colorPrincipal: '#111827', colorSecundario: '#1f2937', colorSimbolo: '#f9fafb', colorBorde: '#f9fafb', grosorBorde: 3, adorno: 'liston', colorAdorno: '#dc2626', textoListon: 'CORSARIOS' } },
  { nombre: 'Marinero', escudo: { forma: 'circular', patron: 'concentricos', simbolo: 'timon', colorPrincipal: '#0f172a', colorSecundario: '#1e3a8a', colorSimbolo: '#f8fafc', colorBorde: '#f8fafc', grosorBorde: 5, adorno: 'rayos', colorAdorno: '#38bdf8' } },
  { nombre: 'Industrial', escudo: { forma: 'marco', patron: 'panal', simbolo: 'engranajeGrande', colorPrincipal: '#9a3412', colorSecundario: '#c2410c', colorSimbolo: '#fed7aa', colorBorde: '#431407', grosorBorde: 5, efecto: 'relieve' } },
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
    simbolos: ['leon', 'aguila', 'castillo', 'corona', 'espadas', 'flordelis', 'cruzMaltesa', 'caballo', 'lobo'],
    adornos: ['ninguno', 'ninguno', 'corona', 'laureles', 'liston'],
  },
  { // moderno
    formas: FORMAS_FUT,
    diseños: ['rayas', 'rayas', 'mitad', 'chevron', 'degradado', 'sierra', 'jefe'],
    simbolos: ['rayo', 'estrella', 'pelota', 'botin', 'diamante'],
    adornos: ['ninguno', 'ninguno', 'ninguno', 'liston'],
  },
  { // náutico
    formas: FORMAS_FUT,
    diseños: ['olas', 'rayas', 'concentricos', 'figuras', 'mitad'],
    simbolos: ['ancla', 'timon', 'velero', 'brujula', 'tridente'],
    adornos: ['ninguno', 'liston', 'laureles', 'rayos'],
  },
  { // fieras
    formas: FORMAS_FUT,
    diseños: ['rayos', 'rayas', 'mitad', 'figuras', 'sierra', 'chevron'],
    simbolos: ['felino', 'leon', 'lobo', 'aguila', 'caballo'],
    adornos: ['ninguno', 'alas', 'rayos', 'laureles'],
  },
  { // campeón
    formas: FORMAS_FUT,
    diseños: ['cruz', 'figuras', 'rayos', 'bordura', 'rayas', 'concentricos'],
    simbolos: ['copa', 'corona', 'estrella', 'sol', 'pelota', 'llama'],
    adornos: ['laureles', 'alas', 'rayos', 'corona', 'liston'],
    estrellas: true,
  },
  { // rebelde
    formas: FORMAS_FUT,
    diseños: ['rayas', 'mitad', 'cruz', 'sierra', 'figuras', 'cuarteles'],
    simbolos: ['calavera', 'espadas', 'bandera', 'llave', 'ojo', 'rayo', 'cruz', 'montana'],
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

type SeccionEscudo = 'plantillas' | 'forma' | 'zonas' | 'simbolos' | 'textos' | 'acabado';
const SECCIONES: { id: SeccionEscudo; etiqueta: string }[] = [
  { id: 'plantillas', etiqueta: 'Plantillas' },
  { id: 'forma', etiqueta: 'Forma' },
  { id: 'zonas', etiqueta: 'Zonas' },
  { id: 'simbolos', etiqueta: 'Símbolos' },
  { id: 'textos', etiqueta: 'Textos' },
  { id: 'acabado', etiqueta: 'Acabado' },
];

export function EditorEscudo({ club, onCambiar, Color }: Props) {
  const e = club.escudo;
  const vista = useRef<HTMLDivElement>(null);
  const [sec, setSec] = useState<SeccionEscudo>('plantillas');
  const poner = (parcial: Partial<ConfigEscudo>) => onCambiar({ ...club, escudo: { ...e, ...parcial } });
  const capas = capasDeEscudo(e);
  const ponerCapas = (c: CapaEscudo[]) => poner({ capas: c, patron: 'liso', patron2: undefined });
  // Miniatura limpia: sin banda ni estrellas para que se vea solo lo que se está eligiendo
  const mini = (parcial: Partial<ConfigEscudo>): ConfigEscudo => ({ ...e, textoBanda: '', estrellas: 0, adorno: 'ninguno', extras: [], textos: [], rotSimbolo: 0, patron: 'liso', patron2: undefined, capas: [], zonas: undefined, division: undefined, colorPrincipal: e.zonas?.[0]?.color ?? e.colorPrincipal, ...parcial });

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
      zonas: e.zonas?.map((z, i) => {
        const fondo = i % 2 === 0 ? c.p : c.s;
        return { ...z, color: fondo, colorBorde: c.sim, colorTexto: luminosidad(fondo) > 0.55 ? '#111827' : '#ffffff', capas: z.capas?.map((x) => ({ ...x, color: i % 2 === 0 ? c.s : c.p })) };
      }),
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

  // Editor de capas de diseño: sirve para el fondo (versión 1) y para cada zona (versión 2)
  const editorCapas = (capas: CapaEscudo[], ponerCapas: (c: CapaEscudo[]) => void, miniDe: (p: Partial<ConfigEscudo>) => ConfigEscudo, unico = false, colorNuevo = e.colorSecundario) => (
    <>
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
                <Escudo escudo={miniDe({ capas: [cp] })} nombre={club.nombre} tamano={42} />
                <b style={{ fontSize: 13 }}>Diseño {i + 1}: {m.etiqueta}</b>
                <Color etiqueta="Color" valor={cp.color} onChange={(v) => cambiar({ color: v })} />
                {!unico && <button type="button" onClick={() => mover(-1)} disabled={i === 0} title="Dibujar antes">↑</button>}
                {!unico && <button type="button" onClick={() => mover(1)} disabled={i === capas.length - 1} title="Dibujar después">↓</button>}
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
        {capas.length < 6 || unico ? (
          <>
            <b style={{ fontSize: 12 }}>{unico ? (capas.length ? 'Cambiar diseño' : 'Elegir diseño') : 'Agregar otro diseño'}</b>
            <div style={rejilla}>
              {TIPOS_CAPA.map((t) => (
                <button key={t} type="button" title={PARAMS_CAPA[t].etiqueta} style={caja(unico && capas[0]?.tipo === t)} onClick={() => ponerCapas(unico ? [capaNueva(t, capas[0]?.color ?? colorNuevo)] : [...capas, capaNueva(t, capas.length ? e.colorSimbolo : e.colorSecundario)])}>
                  <Escudo escudo={miniDe({ capas: [capaNueva(t, colorNuevo)] })} nombre={club.nombre} tamano={46} />
                  <div style={{ maxWidth: 58, textAlign: 'center' }}>{PARAMS_CAPA[t].etiqueta}</div>
                </button>
              ))}
              {unico && (
                <button type="button" title="Sin diseño: solo el color de fondo" style={caja(capas.length === 0)} onClick={() => ponerCapas([])}>
                  <Escudo escudo={miniDe({ capas: [] })} nombre={club.nombre} tamano={46} />
                  <div style={{ maxWidth: 58, textAlign: 'center' }}>Liso</div>
                </button>
              )}
            </div>
          </>
        ) : <p className="ayuda">Máximo 6 diseños.</p>}
        {!unico && capas.length > 0 && <button type="button" onClick={() => ponerCapas([])}>Quitar todo el diseño</button>}
    </>
  );


  // ---- Versión 2: zonas ----
  const enZonas = !!(e.zonas && e.zonas.length > 0);
  const [zonaSel, setZonaSel] = useState(0);
  const idxZona = Math.min(zonaSel, Math.max(0, (e.zonas?.length ?? 1) - 1));
  const zona = e.zonas?.[idxZona];
  const colorZona = (i: number) => (i % 2 ? e.colorSecundario : e.colorPrincipal);
  const ponerZona = (parcial: Partial<ZonaEscudo>) => poner({ zonas: (e.zonas ?? []).map((z, j) => (j === idxZona ? { ...z, ...parcial } : z)) });
  // El editor trabaja siempre por zonas: un escudo viejo (o una plantilla / "al azar") se convierte en una sola zona con su diseño
  const entrarZonas = () => {
    poner({ division: 'entero', zonas: [{ color: e.colorPrincipal, capas: capas.map((c) => ({ ...c })) }], capas: undefined, patron: 'liso', patron2: undefined });
  };
  useEffect(() => { if (!enZonas) entrarZonas(); }, [enZonas]); // eslint-disable-line react-hooks/exhaustive-deps
  const cambiarDivision = (division: DivisionEscudo) => {
    const n = zonasPorDefecto(division);
    const previas = e.zonas ?? [];
    setZonaSel(0);
    poner({
      division, angDivision: undefined, posDivision: undefined, grosorDivision: undefined,
      zonas: (() => {
        // las zonas nuevas se pintan con colores bien distintos entre sí, para que se note que hay que editarlas
        const usados = previas.slice(0, n).map((z) => z.color.toLowerCase());
        const paleta = ['#ffffff', '#dc2626', '#facc15', '#16a34a', '#111827', '#f97316', '#7c3aed'];
        const lista: ZonaEscudo[] = [];
        for (let i = 0; i < n; i++) {
          if (previas[i]) { lista.push(previas[i]); continue; }
          const libre = paleta.find((c) => !usados.includes(c) && !lista.some((z) => z.color.toLowerCase() === c)) ?? colorZona(i);
          usados.push(libre);
          lista.push({ color: i === 0 ? colorZona(0) : libre, capas: [] });
        }
        return lista;
      })(),
    });
  };
  const miniDivision = (division: DivisionEscudo): ConfigEscudo => ({
    ...mini({}), division,
    zonas: Array.from({ length: zonasPorDefecto(division) }, (_, i) => ({ color: ['#2563eb', '#facc15', '#dc2626', '#16a34a'][i] })), // un color distinto por zona para reconocerlas
  });
  const defDiv = DIVISIONES.find((d) => d.valor === (e.division ?? 'entero'));
  const bloqueZonas = enZonas && zona && (
    <Bloque titulo="Zonas" ayuda="Elegí cómo se divide el escudo y después trabajá cada zona por separado: su color, su diseño, su borde y su texto.">
      <div style={rejilla}>
        {DIVISIONES.filter((d) => d.valor !== 'jefe').map((d) => ( // la franja superior se logra con "Mitad" a 90°
          <button key={d.valor} type="button" title={d.ayuda} style={caja((e.division ?? 'entero') === d.valor)} onClick={() => cambiarDivision(d.valor)}>
            <Escudo escudo={miniDivision(d.valor)} nombre={club.nombre} tamano={46} />
            <div style={{ maxWidth: 58, textAlign: 'center' }}>{d.etiqueta}</div>
          </button>
        ))}
      </div>
      {defDiv && (defDiv.angulo || defDiv.posicion || defDiv.grosor) && (
        <div className="controles" style={{ alignItems: 'flex-end' }}>
          {defDiv.angulo && slider('Ángulo', e.angDivision ?? defDiv.angulo[3], defDiv.angulo[0], defDiv.angulo[1], defDiv.angulo[2], (v) => poner({ angDivision: v }), `${e.angDivision ?? defDiv.angulo[3]}°`)}
          {defDiv.posicion && slider('Posición', e.posDivision ?? defDiv.posicion[3], defDiv.posicion[0], defDiv.posicion[1], defDiv.posicion[2], (v) => poner({ posDivision: v }))}
          {defDiv.grosor && slider('Grosor', e.grosorDivision ?? defDiv.grosor[3], defDiv.grosor[0], defDiv.grosor[1], defDiv.grosor[2], (v) => poner({ grosorDivision: v }))}
        </div>
      )}

      {(e.zonas?.length ?? 0) > 1 && (
        <>
          <b style={{ fontSize: 12 }}>Zona a editar</b>
          <div style={rejilla}>
            {(e.zonas ?? []).map((z, i) => (
              <button key={i} type="button" style={{ ...caja(i === idxZona), flexDirection: 'row', gap: 6, padding: '6px 10px', fontSize: 12 }} onClick={() => setZonaSel(i)}>
                <span style={{ width: 16, height: 16, borderRadius: 4, background: z.color, border: '1px solid var(--borde)', display: 'inline-block' }} />
                Zona {i + 1}
              </button>
            ))}
          </div>
        </>
      )}

      <div style={{ border: '1px solid var(--borde)', borderRadius: 8, padding: 8, marginTop: 4 }}>
        <b style={{ fontSize: 13 }}>Zona {idxZona + 1}</b>
        <div className="controles" style={{ alignItems: 'flex-end' }}>
          <Color etiqueta="Color de fondo" valor={zona.color} onChange={(v) => ponerZona({ color: v })} />
        </div>

        <b style={{ fontSize: 12, display: 'block', marginTop: 8 }}>Diseño dentro de la zona</b>
        {editorCapas(zona.capas ?? [], (c) => ponerZona({ capas: c }), (p) => mini({ ...p, colorPrincipal: zona.color }), true, luminosidad(zona.color) > 0.55 ? '#111827' : '#ffffff')}

        <b style={{ fontSize: 12, display: 'block', marginTop: 8 }}>Borde de la zona</b>
        <div className="controles" style={{ alignItems: 'flex-end' }}>
          {slider('Grosor', zona.borde ?? 0, 0, 6, 1, (v) => ponerZona({ borde: v }), (zona.borde ?? 0) === 0 ? 'sin borde' : String(zona.borde))}
          {(zona.borde ?? 0) > 0 && <Color etiqueta="Color del borde" valor={zona.colorBorde ?? e.colorBorde} onChange={(v) => ponerZona({ colorBorde: v })} />}
        </div>

      </div>
    </Bloque>
  );

  // Símbolos: hasta 6, todos en `extras`. Un escudo viejo con símbolo principal lo pasa a la lista.
  const simbolos = (e.extras ?? []).slice(0, 6);
  const [simSel, setSimSel] = useState(0);
  const idxSim = Math.min(simSel, Math.max(0, simbolos.length - 1));
  const sim = simbolos[idxSim];
  const cambiarSim = (parcial: Partial<ExtraEscudo>) => poner({ extras: simbolos.map((x, j) => (j === idxSim ? { ...x, ...parcial } : x)) });
  const trazoSim = sim ? sim.trazo ?? (e.contornoSimbolo ? 3 : 0) : 0;
  // Textos libres: hasta 8
  const textos = (e.textos ?? []).slice(0, 8);
  const [txtSel, setTxtSel] = useState(0);
  const idxTxt = Math.min(txtSel, Math.max(0, textos.length - 1));
  const txt = textos[idxTxt];
  const cambiarTxt = (parcial: Partial<TextoEscudo>) => poner({ textos: textos.map((x, j) => (j === idxTxt ? { ...x, ...parcial } : x)) });
  const textoNuevo = (): TextoEscudo => ({
    texto: (club.nombre || 'CLUB').slice(0, 12), x: 0, y: 100, tam: 12, rot: 0,
    color: luminosidad(e.colorPrincipal) > 0.55 ? '#111827' : '#ffffff', peso: 800, fuente: 'moderna', espaciado: 0, curva: 0, trazo: 0, mayusculas: true,
  });
  const inicialClub = club.nombre.trim().charAt(0).toUpperCase() || '?';
  const siglasClub = (e.siglas || club.abreviatura || inicialClub).slice(0, 3);
  useEffect(() => {
    if (e.simbolo === 'ninguno') return;
    const base = e.posSimbolo === 'alto' ? 42 : e.posSimbolo === 'bajo' ? 78 : 60;
    const y = base + (e.estrellas ? 5 : 0) - ((e.textoBanda ?? '').trim() && e.posSimbolo !== 'bajo' ? 12 : 0);
    poner({
      simbolo: 'ninguno', tamSimbolo: 1, rotSimbolo: 0, posSimbolo: 'centro',
      extras: [{ simbolo: e.simbolo, x: 0, y, tam: e.tamSimbolo ?? 1, rot: e.rotSimbolo ?? 0, color: e.colorSimbolo }, ...(e.extras ?? [])].slice(0, 6),
    });
  }, [e.simbolo]); // eslint-disable-line react-hooks/exhaustive-deps

  const colorMini = luminosidad(sim?.color ?? e.colorSimbolo) < 0.15 ? '#e5e7eb' : (sim?.color ?? e.colorSimbolo);

  return (
    <section className="panel">
      <h2>Escudo</h2>

      <div className="club-vista-grande club-vista-fija" ref={vista} style={{ gap: 14, alignItems: 'flex-end' }}>
        <Escudo escudo={e} nombre={club.nombre} tamano={150} />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <Escudo escudo={e} nombre={club.nombre} tamano={64} />
          <Escudo escudo={e} nombre={club.nombre} tamano={32} />
          <span className="ayuda" style={{ fontSize: 10 }}>así se ve chico</span>
        </div>
      </div>

      <nav className="club-tabs club-subtabs" aria-label="Partes del escudo">
        {SECCIONES.map((x) => (
          <button key={x.id} type="button" className={`pestana ${sec === x.id ? 'pestana-activa' : ''}`} onClick={() => setSec(x.id)}>
            {x.etiqueta}
          </button>
        ))}
      </nav>
      {sec === 'plantillas' && (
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
      )}

      {sec === 'forma' && (
      <Bloque titulo="Forma">
        <div style={rejilla}>
          {FORMAS_ESCUDO.map((f) => (
            <button key={f.valor} type="button" title={f.etiqueta} style={caja(e.forma === f.valor)} onClick={() => poner({ forma: f.valor as FormaEscudo })}>
              <Escudo escudo={mini({ forma: f.valor, simbolo: 'ninguno' })} nombre={club.nombre} tamano={48} />
              <div>{f.etiqueta}</div>
            </button>
          ))}
        </div>
        <div className="controles" style={{ alignItems: 'flex-end' }}>
          <Color etiqueta="Color del borde" valor={e.colorBorde} onChange={(v) => poner({ colorBorde: v })} />
          {slider('Grosor del borde', e.grosorBorde ?? 4, 0, 10, 1, (v) => poner({ grosorBorde: v }))}
          <label className="casilla">
            <input type="checkbox" checked={!!e.bordeInterior} onChange={(ev) => poner({ bordeInterior: ev.target.checked })} />
            Línea interior
          </label>
          {e.bordeInterior && <Color etiqueta="Color de la línea" valor={e.colorBorde2 ?? e.colorSecundario} onChange={(v) => poner({ colorBorde2: v })} />}
        </div>
      </Bloque>
      )}

      {sec === 'zonas' && bloqueZonas}

      {/* color de las miniaturas de símbolos: el del símbolo, o claro/oscuro si se confundiría con el fondo del panel */}
      {sec === 'simbolos' && (
      <Bloque titulo="Símbolos" ayuda="Hasta 6 símbolos. Cada uno tiene su tamaño, giro y posición (horizontal y vertical). Íconos de animales: game-icons.net (CC BY 3.0).">
        <div className="controles" style={{ alignItems: 'center' }}>
          {simbolos.map((x, i) => (
            <button key={i} type="button" style={caja(i === idxSim)} onClick={() => setSimSel(i)} title={`Símbolo ${i + 1}`}>
              <svg width={34} height={34} viewBox="-26 -26 52 52" fill={x.color} color={x.color}>
                <Simbolo simbolo={x.simbolo} inicial={inicialClub} siglas={siglasClub} />
              </svg>
              <div>{i + 1}</div>
            </button>
          ))}
          {simbolos.length < 6 && (
            <button type="button" onClick={() => { poner({ extras: [...simbolos, { simbolo: 'estrella', x: 0, y: 60, tam: 0.8, rot: 0, color: e.colorSimbolo }] }); setSimSel(simbolos.length); }}>
              + Agregar símbolo
            </button>
          )}
        </div>
        {sim ? (
          <>
            <b style={{ fontSize: 12, display: 'block', marginTop: 6 }}>Símbolo {idxSim + 1}: {SIMBOLOS_ESCUDO.find((s0) => s0.valor === sim.simbolo)?.etiqueta}</b>
            <div className="controles" style={{ alignItems: 'flex-end' }}>
              <Color etiqueta="Color" valor={sim.color} onChange={(v) => cambiarSim({ color: v })} />
              {slider('Horizontal', sim.x, -45, 45, 1, (v) => cambiarSim({ x: v }))}
              {slider('Vertical', sim.y, 5, 115, 1, (v) => cambiarSim({ y: v }))}
              {slider('Tamaño', sim.tam, 0.2, 2.2, 0.05, (v) => cambiarSim({ tam: v }), `${Math.round(sim.tam * 100)}%`)}
              {slider('Giro', sim.rot, -180, 180, 5, (v) => cambiarSim({ rot: v }), `${sim.rot}°`)}
            </div>
            <div className="controles" style={{ alignItems: 'flex-end' }}>
              {slider('Trazo', trazoSim, 0, 6, 0.5, (v) => cambiarSim({ trazo: v }), trazoSim === 0 ? 'sin trazo' : String(trazoSim))}
              {trazoSim > 0 && <Color etiqueta="Color del trazo" valor={sim.colorTrazo ?? e.colorBorde} onChange={(v) => cambiarSim({ colorTrazo: v })} />}
              <button type="button" style={sim.espejoH ? { borderColor: 'var(--club)' } : undefined} onClick={() => cambiarSim({ espejoH: !sim.espejoH })}>↔ Invertir horizontal</button>
              <button type="button" style={sim.espejoV ? { borderColor: 'var(--club)' } : undefined} onClick={() => cambiarSim({ espejoV: !sim.espejoV })}>↕ Invertir vertical</button>
            </div>
            <div className="controles">
              <button type="button" onClick={() => { poner({ extras: simbolos.filter((_, j) => j !== idxSim) }); setSimSel(0); }}>Quitar este símbolo</button>
            </div>
            <b style={{ fontSize: 12 }}>Cambiar símbolo</b>
            {GRUPOS_SIMBOLOS.map((g) => (
              <div key={g.titulo}>
                <span className="ayuda" style={{ fontSize: 11 }}>{g.titulo}</span>
                <div style={rejilla}>
                  {g.valores.filter((v) => v !== 'ninguno').map((v) => {
                    const s0 = SIMBOLOS_ESCUDO.find((x) => x.valor === v);
                    if (!s0) return null;
                    return (
                      <button key={v} type="button" title={s0.etiqueta} style={caja(sim.simbolo === v)} onClick={() => cambiarSim({ simbolo: v })}>
                        <svg width={46} height={46} viewBox="-26 -26 52 52" fill={colorMini} color={colorMini}>
                          <Simbolo simbolo={v} inicial={inicialClub} siglas={siglasClub} />
                        </svg>
                        <div style={{ maxWidth: 56, textAlign: 'center' }}>{s0.etiqueta}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </>
        ) : <p className="ayuda">Sin símbolos. Agregá uno con el botón de arriba.</p>}
        <div className="controles" style={{ alignItems: 'flex-end' }}>
        </div>
      </Bloque>
      )}

      {sec === 'textos' && (
      <Bloque titulo="Textos" ayuda="Agregá una o varias cadenas de texto (hasta 8). Cada una tiene su fuente, grosor, color, trazo, curva y posición.">
        <div className="controles" style={{ alignItems: 'center' }}>
          {textos.map((x, i) => (
            <button key={i} type="button" style={caja(i === idxTxt)} onClick={() => setTxtSel(i)} title={x.texto}>
              <div style={{ maxWidth: 64, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 700 }}>{x.texto || '(vacío)'}</div>
              <div>{i + 1}</div>
            </button>
          ))}
          {textos.length < 8 && (
            <button type="button" onClick={() => { poner({ textos: [...textos, textoNuevo()] }); setTxtSel(textos.length); }}>+ Agregar texto</button>
          )}
        </div>
        {txt ? (
          <>
            <div className="controles" style={{ alignItems: 'flex-end' }}>
              <label style={{ fontSize: 12 }}>
                Texto
                <input type="text" maxLength={24} value={txt.texto} onChange={(ev) => cambiarTxt({ texto: ev.target.value })} />
              </label>
              <label style={{ fontSize: 12 }}>
                Tipografía
                <select value={txt.fuente} onChange={(ev) => cambiarTxt({ fuente: ev.target.value as FuenteTexto })}>
                  {FUENTES_TEXTO.map((f) => <option key={f.valor} value={f.valor}>{f.etiqueta}</option>)}
                </select>
              </label>
              <Color etiqueta="Color" valor={txt.color} onChange={(v) => cambiarTxt({ color: v })} />
              <label className="casilla">
                <input type="checkbox" checked={txt.mayusculas} onChange={(ev) => cambiarTxt({ mayusculas: ev.target.checked })} />
                Mayúsculas
              </label>
            </div>
            <div className="controles" style={{ alignItems: 'flex-end' }}>
              {slider('Tamaño', txt.tam, 4, 40, 1, (v) => cambiarTxt({ tam: v }))}
              {slider('Grosor', txt.peso, 400, 900, 100, (v) => cambiarTxt({ peso: v }), txt.peso >= 800 ? 'extra negrita' : txt.peso >= 700 ? 'negrita' : txt.peso >= 500 ? 'medio' : 'normal')}
              {slider('Espaciado', txt.espaciado, -1, 8, 0.5, (v) => cambiarTxt({ espaciado: v }))}
              {slider('Curva', txt.curva, -100, 100, 5, (v) => cambiarTxt({ curva: v }), txt.curva === 0 ? 'recto' : txt.curva > 0 ? `arco ↑ ${txt.curva}` : `arco ↓ ${-txt.curva}`)}
            </div>
            <div className="controles" style={{ alignItems: 'flex-end' }}>
              {slider('Horizontal', txt.x, -45, 45, 1, (v) => cambiarTxt({ x: v }))}
              {slider('Vertical', txt.y, 5, 115, 1, (v) => cambiarTxt({ y: v }))}
              {slider('Giro', txt.rot, -180, 180, 5, (v) => cambiarTxt({ rot: v }), `${txt.rot}°`)}
            </div>
            <div className="controles" style={{ alignItems: 'flex-end' }}>
              {slider('Trazo', txt.trazo, 0, 4, 0.5, (v) => cambiarTxt({ trazo: v }), txt.trazo === 0 ? 'sin trazo' : String(txt.trazo))}
              {txt.trazo > 0 && <Color etiqueta="Color del trazo" valor={txt.colorTrazo ?? '#000000'} onChange={(v) => cambiarTxt({ colorTrazo: v })} />}
              <button type="button" onClick={() => { poner({ textos: textos.filter((_, j) => j !== idxTxt) }); setTxtSel(0); }}>Quitar este texto</button>
            </div>
          </>
        ) : <p className="ayuda">Sin textos. Agregá uno con el botón de arriba.</p>}
      </Bloque>
      )}

      {sec === 'acabado' && (
      <Bloque titulo="Acabado">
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
      )}
    </section>
  );
}
