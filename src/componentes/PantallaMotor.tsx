import { useEffect, useMemo, useRef, useState } from 'react';
import type { ConfigClub } from '../club';
import { generarEquipo } from '../../engine/equiposDemo';
import { crearMundo, avanzar, type EntradaEquipo } from '../../engine/espacial/mundo';
import { ANCHO, DT, LARGO, type EventoSim, type JugSim, type Mundo } from '../../engine/espacial/tipos';
import type { Estilo, Formacion } from '../../engine/tipos';
import AnalisisPartido from './AnalisisPartido';
import { instruccionesDe, type Instrucciones } from '../../engine/espacial/estilos';
import { FORMACIONES, celdasDeFormacion, slotsDeCeldas } from '../formaciones';
import { barrasAExtra, type Barras } from '../../engine/espacial/barras';
import { PanelBarras } from './PanelBarras';
import { RelatoPartido, colorLegible } from './RelatoPartido';
import { generarRelato } from '../relato';

interface Props {
  club: ConfigClub;
  misEquipos?: { id: string; nombre: string; equipo: EntradaEquipo }[]; // las posturas armadas en Tácticas (solo las completas)
}

const VELOCIDADES = [1, 2, 4, 8, 16];
const MARGEN = 14; // píxeles alrededor de la cancha
const ESTADOS: Record<JugSim['estado'], string> = {
  ancla: 'En su posición',
  presiona: 'Presiona',
  cubre: 'Cubre',
  porta: 'Lleva la pelota',
  apoya: 'Ofrece apoyo',
  recibe: 'Espera el pase',
  intercepta: 'Intenta cortar la pelota',
  persigue: 'Va por la pelota suelta',
  saca: 'Va a sacar (saque, lateral, córner)',
  desmarca: 'Se desmarca (busca espacio a la espalda)',
};

const NOMBRE_EVENTO: Record<string, string> = {
  gol: '¡GOL!',
  corner: 'Córner',
  lateral: 'Lateral',
  tiroArco: 'Saque de arco',
  saque: 'Saque de centro',
  falta: 'Falta',
  tiroLibre: 'Tiro libre',
  penal: '¡Penal!',
  amarilla: 'Amarilla',
  roja: '¡Roja!',
  fueraDeJuego: 'Fuera de juego',
};

const PERILLAS: { k: keyof Instrucciones; nombre: string }[] = [
  { k: 'linea', nombre: 'Línea' },
  { k: 'presion', nombre: 'Presión' },
  { k: 'ataque', nombre: 'Posesión↔Directo' },
  { k: 'compacidad', nombre: 'Abierto↔Compacto' },
  { k: 'transicion', nombre: 'Transición' },
];

function entrada(nombre: string, nivel: number, f: Formacion, semilla: number, estilo: Estilo, ajuste: Partial<Instrucciones>, barras: Record<number, Barras>): EntradaEquipo {
  const hayBarras = Object.keys(barras).length > 0;
  const slots = slotsDeCeldas(celdasDeFormacion(f));
  return {
    individuales: hayBarras ? Array.from({ length: 11 }, (_, i) => (barras[i] ? barrasAExtra(barras[i]) : undefined)) : undefined,
    equipo: generarEquipo(nombre, nivel, f, estilo, semilla, { estrellas: true }),
    instrucciones: ajuste,
    slots,
  };
}

// Jugada destacada para la línea de tiempo
interface Marca {
  t: number;
  tipo: 'gol' | 'chance' | 'penal' | 'amarilla' | 'roja' | 'fuera';
  equipo: 0 | 1;
  texto: string;
}
const DURACION = 90 * 60;
const COLOR_MARCA: Record<Marca['tipo'], string> = {
  gol: '#16a34a',
  chance: '#f59e0b',
  penal: '#7c3aed',
  amarilla: '#eab308',
  roja: '#dc2626',
  fuera: '#0ea5e9',
};

function textoEvento(ev: EventoSim, m: Mundo | undefined): string {
  const nombre = m ? m.jug[ev.jugador]?.nombre : '';
  if (ev.tipo === 'gol') return `¡GOL! ${nombre}`;
  if (ev.tipo === 'falta') return `Falta de ${nombre}`;
  if (ev.tipo === 'remate') {
    const r: Record<string, string> = { gol: 'al arco', atajada: 'atajado', desviado: 'afuera', bloqueado: 'bloqueado' };
    return `Remate de ${nombre} (${r[ev.detalle ?? ''] ?? ''}${ev.xg !== undefined ? `, xG ${ev.xg.toFixed(2)}` : ''})`;
  }
  return `${NOMBRE_EVENTO[ev.tipo] ?? ev.tipo}`;
}

const fmtTiempo = (t: number) => {
  const min = Math.floor(t / 60);
  const seg = Math.floor(t % 60);
  return `${String(min).padStart(2, '0')}:${String(seg).padStart(2, '0')}`;
};

export default function PantallaMotor({ club, misEquipos }: Props) {
  const [usarMio, setUsarMio] = useState(true);
  const [posturaId, setPosturaId] = useState('estandar');
  const miEquipo = misEquipos?.find((p) => p.id === posturaId)?.equipo ?? misEquipos?.[0]?.equipo ?? null;
  const mio = usarMio && miEquipo ? miEquipo : null;
  const [formLocal, setFormLocal] = useState<Formacion>('4-4-2');
  const [formVisita, setFormVisita] = useState<Formacion>('4-3-3');
  const [nivel, setNivel] = useState(65);
  const estLocal: Estilo = 'equilibrado'; // sin estilos predefinidos: todo se ajusta con los sliders
  const estVisita: Estilo = 'equilibrado';
  const [ajLocal, setAjLocal] = useState<Partial<Instrucciones>>({});
  const [ajVisita, setAjVisita] = useState<Partial<Instrucciones>>({});
  const [barrasLocal, setBarrasLocal] = useState<Record<number, Barras>>({});
  const [barrasVisita, setBarrasVisita] = useState<Record<number, Barras>>({});
  const [semilla, setSemilla] = useState(1);
  const [jugando, setJugando] = useState(true);
  const [velocidad, setVelocidad] = useState(4);
  const [verAnclas, setVerAnclas] = useState(true);
  const [verVectores, setVerVectores] = useState(true);
  const [verObjetivos, setVerObjetivos] = useState(false);
  const [verNombres, setVerNombres] = useState(false);
  const [verRastro, setVerRastro] = useState(false);
  const [seleccionado, setSeleccionado] = useState<number | null>(null);
  const [, setTick] = useState(0); // fuerza redibujar el panel de datos
  const [final, setFinal] = useState<Mundo | null>(null); // partido completo para el análisis
  const [marcas, setMarcas] = useState<Marca[]>([]); // jugadas destacadas del partido completo (línea de tiempo)
  // Resumen: reproduce solo las jugadas de gol (cada una desde unos segundos antes)
  const [resumen, setResumen] = useState<{ clips: { ini: number; fin: number }[]; i: number } | null>(null);
  const [finResumen, setFinResumen] = useState(false);

  const colorLocal = club.camisetaTitular.colorPrincipal;
  const alt = club.camisetaAlternativa.colorPrincipal.toLowerCase();
  const colorVisita =
    alt === colorLocal.toLowerCase() || ['#fff', '#ffffff', '#fafafa', '#f5f5f5'].includes(alt) ? '#dc2626' : alt;

  // Colores del relato: fondo = color principal de la camiseta, texto = el secundario (si se lee bien)
  const coloresRelato: [{ fondo: string; texto: string }, { fondo: string; texto: string }] = [
    { fondo: colorLocal, texto: colorLegible(colorLocal, club.camisetaTitular.colorSecundario) },
    { fondo: colorVisita, texto: colorLegible(colorVisita, club.camisetaAlternativa.colorSecundario) },
  ];
  const nombresEquipo: [string, string] = [mio ? club.nombre : 'Local', 'Visita'];
  const lineasRelato = useMemo(() => (final ? generarRelato(final, nombresEquipo) : []), [final, mio, club.nombre]); // eslint-disable-line react-hooks/exhaustive-deps

  const equipos = useMemo(
    () => ({
      local: mio ?? entrada('Local', nivel, formLocal, 11, estLocal, ajLocal, barrasLocal),
      visita: entrada('Visita', mio ? nivel : nivel - 5, formVisita, 22, estVisita, ajVisita, barrasVisita),
    }),
    [mio, nivel, formLocal, formVisita, estLocal, estVisita, ajLocal, ajVisita, barrasLocal, barrasVisita],
  );

  // Varios partidos seguidos con los equipos que se ven en pantalla (~1 s cada uno), de a uno para no trabar la página
  const [simN, setSimN] = useState(20);
  const [simCorriendo, setSimCorriendo] = useState<{ hechos: number; total: number } | null>(null);
  const [simRes, setSimRes] = useState<{ partidos: number; v: number; e: number; d: number; gf: number; gc: number; remates: number; rematesRival: number; posesion: number; precision: number } | null>(null);
  async function simularVarios() {
    if (simCorriendo) return;
    const n = Math.min(200, Math.max(1, simN));
    const acc = { partidos: 0, v: 0, e: 0, d: 0, gf: 0, gc: 0, remates: 0, rematesRival: 0, posesion: 0, precision: 0 };
    setSimRes(null);
    for (let i = 0; i < n; i++) {
      setSimCorriendo({ hechos: i, total: n });
      await new Promise((r) => setTimeout(r, 0));
      const mm = crearMundo(equipos.local, equipos.visita, 5000 + i);
      for (let p = 0; p < Math.round(5400 / DT); p++) avanzar(mm);
      const [x, y] = mm.stats;
      if (x.goles > y.goles) acc.v++;
      else if (x.goles < y.goles) acc.d++;
      else acc.e++;
      acc.gf += x.goles;
      acc.gc += y.goles;
      acc.remates += x.remates;
      acc.rematesRival += y.remates;
      acc.posesion += (x.tPosesion / Math.max(1, x.tPosesion + y.tPosesion)) * 100;
      acc.precision += x.pases ? (x.pasesOk / x.pases) * 100 : 0;
      acc.partidos++;
    }
    setSimCorriendo(null);
    const k = acc.partidos;
    setSimRes({ partidos: k, v: (acc.v / k) * 100, e: (acc.e / k) * 100, d: (acc.d / k) * 100, gf: acc.gf / k, gc: acc.gc / k, remates: acc.remates / k, rematesRival: acc.rematesRival / k, posesion: acc.posesion / k, precision: acc.precision / k });
  }

  const mundoRef = useRef<Mundo>(null as unknown as Mundo);
  const prevRef = useRef<{ x: number; y: number }[]>([]);
  const rastroRef = useRef<{ x: number; y: number }[][]>([]);
  const acumRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cajaRef = useRef<HTMLDivElement>(null);
  const estado = useRef({ jugando, velocidad, verAnclas, verVectores, verObjetivos, verNombres, verRastro, seleccionado });
  estado.current = { jugando, velocidad, verAnclas, verVectores, verObjetivos, verNombres, verRastro, seleccionado };

  // Salta a un instante: el partido es determinista, así que se rearma y se avanza hasta ahí.
  function saltar(t: number) {
    const m = crearMundo(equipos.local, equipos.visita, semilla);
    const meta = Math.max(0, Math.min(DURACION, t));
    while (m.t < meta) avanzar(m, DT);
    mundoRef.current = m;
    prevRef.current = m.jug.map((j) => ({ x: j.x, y: j.y }));
    rastroRef.current = m.jug.map(() => []);
    acumRef.current = 0;
    setTick((x) => x + 1);
  }

  const saltarRef = useRef(saltar);
  saltarRef.current = saltar;
  function iniciarResumen() {
    const goles = marcas.filter((mk) => mk.tipo === 'gol');
    if (goles.length === 0) return;
    const clips: { ini: number; fin: number }[] = [];
    for (const g of goles) {
      const ini = Math.max(0, g.t - 15);
      const fin = Math.min(DURACION, g.t + 9);
      const ult = clips[clips.length - 1];
      if (ult && ini <= ult.fin) ult.fin = Math.max(ult.fin, fin);
      else clips.push({ ini, fin });
    }
    setFinResumen(false);
    setResumen({ clips, i: 0 });
    saltar(clips[0].ini);
    setJugando(true);
  }
  // Mientras dura el resumen, al terminar cada jugada se pasa a la siguiente
  useEffect(() => {
    if (!resumen) return;
    const id = setInterval(() => {
      const mm = mundoRef.current;
      if (!mm) return;
      const clip = resumen.clips[resumen.i];
      if (mm.t >= clip.fin) {
        if (resumen.i + 1 < resumen.clips.length) {
          const sig = resumen.i + 1;
          saltarRef.current(resumen.clips[sig].ini);
          setResumen({ clips: resumen.clips, i: sig });
        } else {
          setJugando(false);
          setResumen(null);
          setFinResumen(true);
        }
      }
    }, 150);
    return () => clearInterval(id);
  }, [resumen]);

  // Nuevo partido cuando cambia algo que lo define
  useEffect(() => {
    mundoRef.current = crearMundo(equipos.local, equipos.visita, semilla);
    prevRef.current = mundoRef.current.jug.map((j) => ({ x: j.x, y: j.y }));
    rastroRef.current = mundoRef.current.jug.map(() => []);
    acumRef.current = 0;
    setMarcas([]);
    setFinal(null);
    setResumen(null);
    setFinResumen(false);
    // Se juega una copia entera aparte para conocer las jugadas destacadas (tarda ~0,6 s)
    const id = setTimeout(() => {
      const full = crearMundo(equipos.local, equipos.visita, semilla);
      while (full.t < DURACION) avanzar(full, DT);
      const nom = (i: number) => full.jug[i]?.nombre ?? '';
      const out: Marca[] = [];
      for (const ev of full.eventos) {
        const base = { t: ev.t, equipo: ev.equipo };
        if (ev.tipo === 'gol') out.push({ ...base, tipo: 'gol', texto: `¡Gol de ${nom(ev.jugador)}!` });
        else if (ev.tipo === 'remate' && ev.detalle !== 'gol' && (ev.xg ?? 0) >= 0.2)
          out.push({ ...base, tipo: 'chance', texto: `Ocasión de ${nom(ev.jugador)} (xG ${(ev.xg ?? 0).toFixed(2)}, ${ev.detalle})` });
        else if (ev.tipo === 'penal') out.push({ ...base, tipo: 'penal', texto: 'Penal' });
        else if (ev.tipo === 'amarilla') out.push({ ...base, tipo: 'amarilla', texto: `Amarilla a ${nom(ev.jugador)}` });
        else if (ev.tipo === 'roja') out.push({ ...base, tipo: 'roja', texto: `Roja a ${nom(ev.jugador)}` });
        else if (ev.tipo === 'fueraDeJuego') out.push({ ...base, tipo: 'fuera', texto: `Fuera de juego de ${nom(ev.jugador)}` });
      }
      setMarcas(out);
      setFinal(full);
    }, 30);
    return () => clearTimeout(id);
  }, [equipos, semilla]);

  useEffect(() => {
    let raf = 0;
    let ultimo = performance.now();
    let ticks = 0;

    const dibujar = (alfa: number) => {
      const canvas = canvasRef.current;
      const caja = cajaRef.current;
      const m = mundoRef.current;
      if (!canvas || !caja || !m) return;
      const W = caja.clientWidth;
      const H = Math.round(((W - MARGEN * 2) * ANCHO) / LARGO + MARGEN * 2);
      const dpr = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        canvas.style.width = `${W}px`;
        canvas.style.height = `${H}px`;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const esc = (W - MARGEN * 2) / LARGO;
      const px = (x: number) => MARGEN + x * esc;
      const py = (y: number) => MARGEN + y * esc;
      const e = estado.current;

      // Césped con franjas
      ctx.fillStyle = '#2f7d3a';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 15; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.035)';
        ctx.fillRect(px((LARGO / 15) * i), py(0), (LARGO / 15) * esc, ANCHO * esc);
      }
      // Líneas
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px(0), py(0), LARGO * esc, ANCHO * esc);
      ctx.beginPath();
      ctx.moveTo(px(LARGO / 2), py(0));
      ctx.lineTo(px(LARGO / 2), py(ANCHO));
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px(LARGO / 2), py(ANCHO / 2), 9.15 * esc, 0, Math.PI * 2);
      ctx.stroke();
      for (const lado of [0, 1]) {
        const x0 = lado === 0 ? 0 : LARGO;
        const s = lado === 0 ? 1 : -1;
        ctx.strokeRect(lado === 0 ? px(0) : px(LARGO - 16.5), py((ANCHO - 40.3) / 2), 16.5 * esc, 40.3 * esc);
        ctx.strokeRect(lado === 0 ? px(0) : px(LARGO - 5.5), py((ANCHO - 18.3) / 2), 5.5 * esc, 18.3 * esc);
        ctx.strokeRect(lado === 0 ? px(-2) : px(LARGO), py((ANCHO - 7.32) / 2), 2 * esc, 7.32 * esc);
        ctx.beginPath();
        ctx.arc(px(x0 + s * 11), py(ANCHO / 2), 0.4 * esc, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px(x0 + s * 11), py(ANCHO / 2), 9.15 * esc, lado === 0 ? -0.93 : Math.PI - 0.93, lado === 0 ? 0.93 : Math.PI + 0.93);
        ctx.stroke();
      }

      const lerp = (a: number, b: number) => a + (b - a) * alfa;
      const pos = m.jug.map((j, i) => ({
        x: lerp(prevRef.current[i]?.x ?? j.x, j.x),
        y: lerp(prevRef.current[i]?.y ?? j.y, j.y),
      }));

      // Rastros
      if (e.verRastro) {
        m.jug.forEach((j, i) => {
          const r = rastroRef.current[i];
          if (!r || r.length < 2) return;
          ctx.strokeStyle = j.equipo === 0 ? `${colorLocal}66` : `${colorVisita}66`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          r.forEach((p, k) => (k === 0 ? ctx.moveTo(px(p.x), py(p.y)) : ctx.lineTo(px(p.x), py(p.y))));
          ctx.stroke();
        });
      }

      // Anclas y objetivos
      m.jug.forEach((j, i) => {
        const color = j.equipo === 0 ? colorLocal : colorVisita;
        if (e.verAnclas) {
          ctx.strokeStyle = color;
          ctx.globalAlpha = 0.55;
          ctx.setLineDash([3, 3]);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px(pos[i].x), py(pos[i].y));
          ctx.lineTo(px(j.ancla.x), py(j.ancla.y));
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.arc(px(j.ancla.x), py(j.ancla.y), 3.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        if (e.verObjetivos && j.estado !== 'ancla') {
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(px(pos[i].x), py(pos[i].y));
          ctx.lineTo(px(j.objetivo.x), py(j.objetivo.y));
          ctx.stroke();
          ctx.strokeRect(px(j.objetivo.x) - 3, py(j.objetivo.y) - 3, 6, 6);
        }
      });

      // Jugadores
      const radio = Math.max(7, 1.05 * esc);
      m.jug.forEach((j, i) => {
        const color = j.equipo === 0 ? colorLocal : colorVisita;
        const x = px(pos[i].x);
        const y = py(pos[i].y);
        if (e.verVectores) {
          const v = Math.hypot(j.vx, j.vy);
          if (v > 0.3) {
            ctx.strokeStyle = 'rgba(255,255,255,0.9)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + j.vx * esc * 0.6, y + j.vy * esc * 0.6);
            ctx.stroke();
          }
        }
        // sombra
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.beginPath();
        ctx.ellipse(x + 1.5, y + 2, radio, radio * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, radio, 0, Math.PI * 2);
        ctx.fill();
        const estadoBorde =
          j.estado === 'porta'
            ? '#fde047'
            : j.estado === 'presiona'
              ? '#fb923c'
              : j.estado === 'intercepta'
                ? '#a78bfa'
                : i === e.seleccionado
                  ? '#38bdf8'
                  : 'rgba(255,255,255,0.9)';
        ctx.lineWidth = ['porta', 'presiona', 'intercepta'].includes(j.estado) || i === e.seleccionado ? 2.5 : 1.2;
        ctx.strokeStyle = estadoBorde;
        ctx.stroke();
        // energía (arco)
        ctx.strokeStyle = j.energia > 60 ? '#4ade80' : j.energia > 35 ? '#facc15' : '#f87171';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, radio + 3, -Math.PI / 2, -Math.PI / 2 + (j.energia / 100) * Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = `bold ${Math.round(radio * 1.05)}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(j.num), x, y + 0.5);
        if (e.verNombres) {
          ctx.font = '10px system-ui, sans-serif';
          ctx.fillStyle = 'rgba(0,0,0,0.65)';
          const w = ctx.measureText(j.nombre).width + 6;
          ctx.fillRect(x - w / 2, y + radio + 4, w, 13);
          ctx.fillStyle = '#fff';
          ctx.fillText(j.nombre, x, y + radio + 11);
        }
      });

      // Pelota
      const b = m.pelota;
      if ((b.tipo === 'pase' && e.verObjetivos) || (b.tipo === 'tiro' && b.plan)) {
        const d = b.tipo === 'tiro' && b.plan ? b.plan.destino : b.destino;
        ctx.strokeStyle = b.tipo === 'tiro' ? '#f87171' : 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(px(b.x), py(b.y));
        ctx.lineTo(px(d.x), py(d.y));
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const bx = px(b.x);
      const by = py(b.y);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(bx + 1.5, by + 2, 4.5, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };

    const bucle = (ahora: number) => {
      const dtReal = Math.min(0.1, (ahora - ultimo) / 1000);
      ultimo = ahora;
      const m = mundoRef.current;
      if (m) {
        const e = estado.current;
        if (e.jugando && m.t < DURACION) {
          acumRef.current += dtReal * e.velocidad;
          let pasos = 0;
          while (acumRef.current >= DT && pasos < 160) {
            prevRef.current = m.jug.map((j) => ({ x: j.x, y: j.y }));
            avanzar(m, DT);
            acumRef.current -= DT;
            pasos++;
            if (e.verRastro && Math.round(m.t * 10) % 5 === 0) {
              m.jug.forEach((j, i) => {
                const r = rastroRef.current[i];
                r.push({ x: j.x, y: j.y });
                if (r.length > 120) r.shift();
              });
            }
          }
          if (pasos === 160) acumRef.current = 0;
        }
        dibujar(e.jugando ? Math.min(1, acumRef.current / DT) : 1);
        ticks++;
        if (ticks % 6 === 0) setTick((t) => t + 1);
      }
      raf = requestAnimationFrame(bucle);
    };
    raf = requestAnimationFrame(bucle);
    return () => cancelAnimationFrame(raf);
  }, [colorLocal, colorVisita]);

  function clickCanvas(ev: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const m = mundoRef.current;
    if (!canvas || !m) return;
    const r = canvas.getBoundingClientRect();
    const esc = (r.width - MARGEN * 2) / LARGO;
    const cx = (ev.clientX - r.left - MARGEN) / esc;
    const cy = (ev.clientY - r.top - MARGEN) / esc;
    let mejor = -1;
    let dMejor = 2.5;
    m.jug.forEach((j, i) => {
      const d = Math.hypot(j.x - cx, j.y - cy);
      if (d < dMejor) {
        dMejor = d;
        mejor = i;
      }
    });
    setSeleccionado(mejor >= 0 ? mejor : null);
  }

  const m = mundoRef.current;
  const sel = m && seleccionado !== null ? m.jug[seleccionado] : null;
  const datosSel = sel
    ? (sel.equipo === 0 ? equipos.local : equipos.visita).equipo.jugadores[sel.idx]
    : null;
  const stats = m
    ? [0, 1].map((eq) => {
        const campo = m.jug.filter((j) => j.equipo === eq && j.posicion !== 'POR');
        const prof = campo.map((j) => (eq === 0 ? j.x : LARGO - j.x));
        return {
          km: campo.reduce((a, j) => a + j.distancia, 0) / campo.length / 1000,
          energia: campo.reduce((a, j) => a + j.energia, 0) / campo.length,
          alto: Math.max(...prof) - Math.min(...prof),
        };
      })
    : [];

  const filasStats: [string, string, string][] = m
    ? (() => {
        const [a, b] = m.stats;
        const tot = Math.max(1, a.tPosesion + b.tPosesion);
        const pct = (x: number, y: number) => (y > 0 ? `${Math.round((x / y) * 100)}%` : '–');
        return [
          ['Goles', String(a.goles), String(b.goles)],
          ['Remates', `${a.remates} (${a.alArco})`, `${b.remates} (${b.alArco})`],
          ['xG', a.xg.toFixed(2), b.xg.toFixed(2)],
          ['Posesión', `${Math.round((a.tPosesion / tot) * 100)}%`, `${Math.round((b.tPosesion / tot) * 100)}%`],
          ['Pases', `${a.pasesOk}/${a.pases}`, `${b.pasesOk}/${b.pases}`],
          ['Precisión', pct(a.pasesOk, a.pases), pct(b.pasesOk, b.pases)],
          ['Recuperaciones', String(a.recuperaciones), String(b.recuperaciones)],
          ['Faltas', String(a.faltas), String(b.faltas)],
          ['Córners', String(a.corners), String(b.corners)],
          ['Penales', String(a.penales), String(b.penales)],
        ];
      })()
    : [];
  const jugadas = m
    ? m.eventos.filter((ev) => ['gol', 'remate', 'corner', 'falta', 'penal'].includes(ev.tipo)).slice(-8).reverse()
    : [];

  return (
    <main className="grilla" style={{ gridTemplateColumns: 'minmax(320px, 1400px)' }}>
      <section className="panel">
        <h2>Partido</h2>
        <p className="ayuda">
          Cancha de {LARGO}×{ANCHO} m, 10 pasos por segundo. Cada jugador se mueve hacia su ancla (círculo punteado), que sale
          de la formación, sus roles y flechas y de dónde está la pelota. Con la pelota elige entre pasar, conducir o rematar
          según el valor de cada opción, y cada acción sale bien o mal según sus stats.
        </p>
        {miEquipo ? (
          <div className="controles" style={{ alignItems: 'center' }}>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <input type="checkbox" checked={usarMio} onChange={(e) => setUsarMio(e.target.checked)} />
              Usar mi equipo de Tácticas como local (formación, jugadores, roles, movimientos e instrucciones)
            </label>
            {misEquipos && misEquipos.length > 1 && (
              <label>
                Postura
                <select value={miEquipo ? misEquipos.find((p) => p.equipo === miEquipo)?.id : posturaId} disabled={!usarMio} onChange={(e) => setPosturaId(e.target.value)}>
                  {misEquipos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        ) : (
          <p className="ayuda">Para jugar con tu equipo, completá la alineación en Tácticas (los 11 titulares).</p>
        )}
        <div className="controles">
          <label>
            Local
            <select value={formLocal} disabled={!!mio} onChange={(e) => setFormLocal(e.target.value as Formacion)}>
              {FORMACIONES.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </label>
          <label>
            Visita
            <select value={formVisita} onChange={(e) => setFormVisita(e.target.value as Formacion)}>
              {FORMACIONES.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </label>
          <label>
            {mio ? 'Nivel del rival' : 'Nivel'}
            <input type="number" min={30} max={90} value={nivel} onChange={(e) => setNivel(Number(e.target.value))} />
          </label>
          {([['Local', estLocal, ajLocal, setAjLocal], ['Visita', estVisita, ajVisita, setAjVisita]] as const).filter(([nom]) => !(mio && nom === 'Local')).map(([nom, est, aj, setAj]) => {
            const ins = instruccionesDe(est, aj);
            return (
              <div key={nom} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', width: '100%' }}>
                <strong>{nom}:</strong>
                {PERILLAS.map(({ k, nombre }) => (
                  <label key={k} title="-1 a +1">
                    {nombre} {ins[k].toFixed(1)}
                    <input type="range" min={-1} max={1} step={0.1} value={ins[k]} onChange={(e) => setAj({ ...aj, [k]: Number(e.target.value) })} />
                  </label>
                ))}
              </div>
            );
          })}
          <button type="button" onClick={() => setSemilla((s) => s + 1)}>
            Nuevo partido
          </button>
          <button type="button" onClick={() => setJugando((j) => !j)}>
            {jugando ? 'Pausa' : 'Seguir'}
          </button>
          <span className="ayuda" style={{ margin: 0 }}>
            Velocidad:
          </span>
          {VELOCIDADES.map((v) => (
            <button
              key={v}
              type="button"
              className={v === velocidad ? 'btn-activo' : ''}
              style={v === velocidad ? { outline: '2px solid #38bdf8' } : undefined}
              onClick={() => setVelocidad(v)}
            >
              {v}x
            </button>
          ))}
        </div>
        <div className="controles">
          {(
            [
              ['Anclas', verAnclas, setVerAnclas],
              ['Velocidades', verVectores, setVerVectores],
              ['Destinos', verObjetivos, setVerObjetivos],
              ['Nombres', verNombres, setVerNombres],
              ['Rastro', verRastro, setVerRastro],
            ] as const
          ).map(([nombre, valor, set]) => (
            <label key={nombre} className="casilla">
              <input type="checkbox" checked={valor} onChange={(e) => set(e.target.checked)} />
              {nombre}
            </label>
          ))}
        </div>

        <div className="controles" style={{ alignItems: 'center' }}>
          <strong>Simular varios partidos</strong>
          <label>
            Cantidad
            <input type="number" min={1} max={200} value={simN} onChange={(e) => setSimN(Number(e.target.value))} />
          </label>
          <button type="button" disabled={!!simCorriendo} onClick={simularVarios}>
            {simCorriendo ? `Simulando ${simCorriendo.hechos + 1}/${simCorriendo.total}...` : 'Simular'}
          </button>
          {simRes && (
            <span style={{ fontSize: 13 }}>
              <strong>{simRes.partidos} partidos:</strong> victorias {simRes.v.toFixed(0)}% · empates {simRes.e.toFixed(0)}% · derrotas {simRes.d.toFixed(0)}% · goles {simRes.gf.toFixed(2)}-{simRes.gc.toFixed(2)} · remates {simRes.remates.toFixed(1)}-{simRes.rematesRival.toFixed(1)} · posesión {simRes.posesion.toFixed(0)}% · precisión de pase {simRes.precision.toFixed(0)}%
            </span>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 260px', gap: 14, alignItems: 'start' }}>
          <div ref={cajaRef} style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, padding: '2px 4px 6px' }}>
              <span style={{ color: colorLocal }}>● {mio ? `Mi equipo ${mio.equipo.formacion}` : `Local ${formLocal}`}</span>
              <span style={{ fontSize: 18 }}>
                {m ? `${m.marcador[0]} - ${m.marcador[1]}` : '0 - 0'} · {m ? fmtTiempo(m.t) : '00:00'}
              </span>
              <span style={{ color: colorVisita }}>Visita {formVisita} ●</span>
            </div>
            <canvas ref={canvasRef} onClick={clickCanvas} style={{ borderRadius: 8, display: 'block', cursor: 'pointer' }} />
            <RelatoPartido lineas={lineasRelato} tiempo={m ? m.t : 0} colores={coloresRelato} />
            <div style={{ padding: '10px 4px 0' }}>
              <div
                title="Clic para ir a ese momento"
                onClick={(ev) => {
                  const r = ev.currentTarget.getBoundingClientRect();
                  saltar(((ev.clientX - r.left) / r.width) * DURACION);
                }}
                style={{ position: 'relative', height: 28, cursor: 'pointer', background: 'rgba(128,128,128,.15)', borderRadius: 6 }}
              >
                <div style={{ position: 'absolute', left: 0, top: 11, height: 6, width: `${m ? Math.min(100, (m.t / DURACION) * 100) : 0}%`, background: 'rgba(37,99,235,.55)', borderRadius: 3 }} />
                {[15, 30, 45, 60, 75].map((min) => (
                  <div key={min} style={{ position: 'absolute', left: `${(min / 90) * 100}%`, top: 0, bottom: 0, borderLeft: '1px dashed rgba(128,128,128,.4)', fontSize: 9, paddingLeft: 2, opacity: 0.6, pointerEvents: 'none' }}>
                    {min}'
                  </div>
                ))}
                {marcas.map((mk, i) => {
                  const grande = mk.tipo === 'gol';
                  const tam = grande ? 16 : 9;
                  return (
                    <div
                      key={i}
                      title={`${Math.ceil(mk.t / 60)}' ${mk.equipo === 0 ? 'Local' : 'Visita'} · ${mk.texto}`}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        saltar(mk.t - 8);
                      }}
                      style={{
                        position: 'absolute',
                        left: `calc(${(mk.t / DURACION) * 100}% - ${tam / 2}px)`,
                        top: mk.equipo === 0 ? (grande ? 0 : 2) : grande ? 12 : 17,
                        width: tam,
                        height: tam,
                        borderRadius: mk.tipo === 'roja' || mk.tipo === 'amarilla' ? 2 : '50%',
                        background: COLOR_MARCA[mk.tipo],
                        border: '1px solid rgba(0,0,0,.35)',
                        zIndex: grande ? 3 : 2,
                      }}
                    />
                  );
                })}
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 11, marginTop: 4, opacity: 0.8 }}>
                <span>Arriba: Local · Abajo: Visita</span>
                {([['gol', 'Gol'], ['chance', 'Ocasión'], ['penal', 'Penal'], ['amarilla', 'Amarilla'], ['roja', 'Roja'], ['fuera', 'Fuera de juego']] as const).map(([k, n]) => (
                  <span key={k}>
                    <span style={{ display: 'inline-block', width: 8, height: 8, background: COLOR_MARCA[k], marginRight: 4, borderRadius: k === 'roja' || k === 'amarilla' ? 1 : 4 }} />
                    {n}
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                {marcas.filter((mk) => mk.tipo === 'gol' || mk.tipo === 'penal' || mk.tipo === 'roja').map((mk, i) => (
                  <button key={i} type="button" onClick={() => saltar(mk.t - 8)} style={{ fontSize: 12 }}>
                    {Math.ceil(mk.t / 60)}' {mk.tipo === 'gol' ? '⚽' : mk.tipo === 'penal' ? 'Penal' : 'Roja'} {mk.equipo === 0 ? 'Local' : 'Visita'}
                  </button>
                ))}
                <button type="button" onClick={() => saltar(0)} style={{ fontSize: 12 }}>⏮ Inicio</button>
                <button
                  type="button"
                  disabled={marcas.filter((mk) => mk.tipo === 'gol').length === 0}
                  onClick={iniciarResumen}
                  title="Reproduce solo las jugadas de gol"
                  style={{ fontSize: 12, fontWeight: 700 }}
                >
                  🎬 Ver resumen (goles)
                </button>
                {resumen && (
                  <>
                    <span style={{ fontSize: 12, alignSelf: 'center' }}>
                      Resumen: jugada {resumen.i + 1} de {resumen.clips.length}
                    </span>
                    <button type="button" onClick={() => setResumen(null)} style={{ fontSize: 12 }}>
                      ⏹ Salir del resumen
                    </button>
                  </>
                )}
                {finResumen && <span style={{ fontSize: 12, alignSelf: 'center', opacity: 0.8 }}>Fin del resumen.</span>}
                {marcas.length > 0 && marcas.filter((mk) => mk.tipo === 'gol').length === 0 && <span style={{ fontSize: 12, alignSelf: 'center', opacity: 0.8 }}>No hubo goles en este partido.</span>}
              </div>
            </div>
          </div>

          <aside style={{ fontSize: 13, display: 'grid', gap: 10 }}>
            <div>
              <strong>Estadísticas</strong>
              <table style={{ width: '100%', marginTop: 4, borderCollapse: 'collapse' }}>
                <tbody>
                  {filasStats.map(([nombre, a, b]) => (
                    <tr key={nombre}>
                      <td style={{ textAlign: 'left', color: colorLocal, fontWeight: 700 }}>{a}</td>
                      <td style={{ textAlign: 'center', opacity: 0.8 }}>{nombre}</td>
                      <td style={{ textAlign: 'right', color: colorVisita, fontWeight: 700 }}>{b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ marginTop: 4, opacity: 0.8 }}>
                {m && m.reinicio ? `Pelota parada: ${NOMBRE_EVENTO[m.reinicio.tipo] ?? m.reinicio.tipo}` : m ? `Tiene la pelota: ${m.posesion === 0 ? 'Local' : 'Visita'}` : ''}
              </div>
            </div>
            <div>
              <strong>Jugadas</strong>
              <div style={{ marginTop: 4, display: 'grid', gap: 2 }}>
                {jugadas.length === 0 ? <span style={{ opacity: 0.7 }}>Todavía no pasó nada.</span> : null}
                {jugadas.map((ev, k) => (
                  <div key={k} style={{ color: ev.equipo === 0 ? colorLocal : colorVisita }}>
                    {fmtTiempo(ev.t)} · {textoEvento(ev, m)}
                  </div>
                ))}
              </div>
            </div>
            {sel && datosSel ? (
              <div>
                <strong>
                  #{sel.num} {sel.nombre}
                </strong>{' '}
                ({sel.posicion})
                <div>{ESTADOS[sel.estado]}</div>
                <div>Velocidad máx.: {(sel.vmax * 3.6).toFixed(1)} km/h (stat {datosSel.velocidad})</div>
                <div>Velocidad ahora: {(Math.hypot(sel.vx, sel.vy) * 3.6).toFixed(1)} km/h</div>
                <div>Aceleración: {sel.acel.toFixed(1)} m/s²</div>
                <div>Energía: {sel.energia.toFixed(0)} (resistencia {datosSel.resistencia})</div>
                <div>Recorrido: {(sel.distancia / 1000).toFixed(2)} km</div>
                <div>Sprints: {sel.sprints}</div>
                <div>
                  Distancia al ancla: {Math.hypot(sel.x - sel.ancla.x, sel.y - sel.ancla.y).toFixed(1)} m
                </div>
              </div>
            ) : (
              <p className="ayuda" style={{ margin: 0 }}>
                Hacé clic en un jugador para ver sus datos.
              </p>
            )}
            {sel && datosSel && mio && sel.equipo === 0 ? (
              <p className="ayuda" style={{ margin: 0 }}>Las instrucciones de tus jugadores se editan en Tácticas.</p>
            ) : sel && datosSel ? (
              <PanelBarras
                key={`${sel.equipo}-${sel.idx}`}
                rolId={sel.rolId}
                datos={datosSel as unknown as Record<string, number>}
                barras={(sel.equipo === 0 ? barrasLocal : barrasVisita)[sel.idx] ?? {}}
                onCambio={(b) => {
                  const set = sel.equipo === 0 ? setBarrasLocal : setBarrasVisita;
                  set((prev) => {
                    const sig = { ...prev };
                    if (Object.keys(b).length === 0) delete sig[sel.idx];
                    else sig[sel.idx] = b;
                    return sig;
                  });
                }}
              />
            ) : null}
            <div className="ayuda" style={{ margin: 0 }}>
              Borde amarillo: lleva la pelota · naranja: presiona · arco verde: energía · línea blanca: velocidad.
            </div>
          </aside>
        </div>
        {final ? <AnalisisPartido m={final} colorLocal={colorLocal} colorVisita={colorVisita} /> : <p style={{ opacity: 0.6, fontSize: 13 }}>Calculando el análisis del partido…</p>}
      </section>
    </main>
  );
}
