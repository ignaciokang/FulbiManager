import { crearRng } from '../rng';
import { ALTURA_REF, ALTURA_REF_ARQUERO, NOMBRES_STATS, PIERNA_INHABIL_DEF, type Equipo, type Jugador } from '../tipos';
import type { Slot } from '../../src/formaciones';
import { pesosLinea } from '../roles';
import { PENALIZACION_MAX, factorPuesto, ladoDeCol } from '../conocimiento';
import { puestoValDe } from '../valoracion';
import { perfilDe, type Perfil } from './perfil';
import { aEquipo, aMundo, baseDeSlot } from './anclas';
import { aplicarBadges, tieneBadge } from '../badges';
import { capacidades, esSprint, moverHacia } from './fisica';
import { instruccionesDe, type Instrucciones } from './estilos';
import { avanzarPelota, iniciarReinicio } from './pelota';
import { decidirMovimiento } from './tactica';
import { ANCHO, CALOR_X, CALOR_Y, DT, EST_VACIA, LARGO, STATS_VACIAS, type JugSim, type Mundo, type PelotaParada } from './tipos';

export interface EntradaEquipo {
  equipo: Equipo;
  instrucciones?: Partial<Instrucciones>;
  individuales?: (Partial<Perfil> | undefined)[]; // ajustes por jugador (mismo orden que equipo.jugadores)
  pelotaParada?: PelotaParada; // pateadores y cabeceadores elegidos
  slots: Slot[]; // un casillero por jugador, mismo orden que equipo.jugadores (0 = arquero)
}

// Las diferencias de calidad se comprimen un poco alrededor del nivel medio: sin esto una diferencia de 15 puntos
// se acumula en todas las acciones (velocidad, pase, remate, defensa) y el partido deja de tener sentido.
const COMPRESION = 0.3;
const CENTRO = 65;
// Las habilidades (no las capacidades físicas) rinden menos si el jugador no conoce el puesto donde juega
const HABILIDADES = ['tecnica', 'remate', 'gambeta', 'paseCorto', 'paseLargo', 'inteligencia', 'anticipacion', 'barrida', 'cabezazo', 'marcaje', 'posicionamiento', 'control', 'tiroLargo'] as const;
function comprimir(j: Jugador, factor = 1): Jugador {
  const c = { ...j };
  for (const s of NOMBRES_STATS) {
    const v = (HABILIDADES as readonly string[]).includes(s) ? j[s] * factor : j[s];
    c[s] = CENTRO + (v - CENTRO) * COMPRESION;
  }
  return c;
}

// Carril del jugador respecto a su pierna hábil: zurdo por la izquierda y diestro por la derecha rinden mejor.
// Cuentan los puestos de banda (DFI/DFD, LI/LD, MI/MD, EI/ED) y los centrales abiertos a un costado (a medias); el centro no importa.
function carrilPieDe(j: Jugador, v: number, lado: 'I' | 'C' | 'D'): number {
  if (j.posicion === 'POR') return 0;
  const badges = j.badges ?? [];
  let lugar = lado === 'I' ? -1 : lado === 'D' ? 1 : 0; // v chico = izquierda
  let peso = 1;
  if (lugar === 0 && j.posicion === 'DEF') {
    lugar = v < 30 ? -1 : v > 38 ? 1 : 0; // central abierto a un costado
    peso = 0.5;
  }
  if (lugar === 0) return 0;
  const natural = (j.pieHabil ?? 'D') === 'I' ? -1 : 1;
  const base = lugar === natural ? 1 : -1;
  return peso * (tieneBadge(badges, 'piernaCambiada') ? -base : base);
}

function crearJugSim(entrada: EntradaEquipo, eq: 0 | 1, idx: number): JugSim {
  const j0 = aplicarBadges(entrada.equipo.jugadores[idx]);
  const j = j0.flechas ? { ...j0, flechas: [...new Set(j0.flechas)].slice(0, 2) } : j0; // sin flechas repetidas
  const base = baseDeSlot(entrada.slots[idx], idx === 0);
  const cap = capacidades(j);
  // Saque inicial: cada uno en su base, pero sin pasar de la mitad propia
  const ini = aMundo(eq, Math.min(base.u, LARGO / 2 - 2), base.v);
  const roles = j.posicion === 'POR' ? [] : (j.roles ?? []);
  // Perfil de comportamiento: rol explícito (o el automático del casillero), flechas e instrucciones individuales
  const slot = entrada.slots[idx];
  const col = Math.max(0, Math.min(8, Math.floor((slot.x / 100) * 9)));
  const rolesEf = j.posicion === 'POR' ? [{ id: 'arquero', pct: 100 }] : roles.length ? roles : [{ id: puestoValDe(j.posicion, ladoDeCol(col)).id, pct: 100 }];
  const lado = base.v < 24 ? -1 : base.v > 44 ? 1 : 0;
  const perfil = perfilDe(rolesEf, j.flechas ?? [], j.posicion, lado, entrada.individuales?.[idx]);
  const fPuesto = j.puesto ? factorPuesto(j) : 1;
  return {
    id: j.id,
    nombre: j.nombre,
    equipo: eq,
    idx,
    num: idx + 1,
    posicion: j.posicion,
    d: comprimir(j, fPuesto),
    perfil,
    rolId: rolesEf.reduce((a, r) => (r.pct > a.pct ? r : a), rolesEf[0]).id,
    recibioDe: -1,
    tRecibio: -99,
    tPaso: -99,
    libU: 0,
    libV: 0,
    conoc: j.puesto ? Math.max(0, Math.min(1, (fPuesto - (1 - PENALIZACION_MAX)) / PENALIZACION_MAX)) : 1,
    rol: pesosLinea(j.posicion, roles, j.flechas ?? []),
    flechas: j.flechas ?? [],
    baseU: base.u,
    baseV: base.v,
    x: ini.x,
    y: ini.y,
    vx: 0,
    vy: 0,
    dirX: eq === 0 ? 1 : -1,
    dirY: 0,
    energia: j.forma,
    distancia: 0,
    sprints: 0,
    vmax: cap.vmax,
    acel: cap.acel,
    garra: j.garra,
    altura: j.altura ?? (j.posicion === 'POR' ? ALTURA_REF_ARQUERO : ALTURA_REF),
    piernaInhabil: j.piernaInhabil ?? PIERNA_INHABIL_DEF,
    carrilPie: carrilPieDe(j, base.v, ladoDeCol(col)),
    drenaje: cap.drenaje,
    ancla: { x: ini.x, y: ini.y },
    objetivo: { x: ini.x, y: ini.y },
    estado: 'ancla',
    est: EST_VACIA(),
    amarillas: 0,
    expulsado: false,
    urgente: false,
    factor: 1,
    boost: 1,
  };
}

export function crearMundo(local: EntradaEquipo, visitante: EntradaEquipo, semilla: number): Mundo {
  const jug: JugSim[] = [];
  for (let i = 0; i < 11; i++) jug.push(crearJugSim(local, 0, i));
  for (let i = 0; i < 11; i++) jug.push(crearJugSim(visitante, 1, i));

  const m: Mundo = {
    t: 0,
    jug,
    pelota: {
      x: LARGO / 2,
      y: ANCHO / 2,
      vx: 0,
      vy: 0,
      tipo: 'muerta',
      portador: -1,
      ultimo: -1,
      receptor: -1,
      destino: { x: LARGO / 2, y: ANCHO / 2 },
      aereo: false,
      plan: null,
      tDesdePateo: 0,
      intentados: [],
      contexto: null,
    },
    posesion: 0,
    rng: crearRng(semilla),
    timerDecision: 0,
    eventos: [],
    marcador: [0, 0],
    reinicio: null,
    stats: [STATS_VACIAS(), STATS_VACIAS()],
    estilo: [local.equipo.estilo, visitante.equipo.estilo],
    tact: [instruccionesDe(local.equipo.estilo, local.instrucciones), instruccionesDe(visitante.equipo.estilo, visitante.instrucciones)],
    pp: [local.pelotaParada ?? { pateadores: {}, cabeceadores: [] }, visitante.pelotaParada ?? { pateadores: {}, cabeceadores: [] }],
    transicion: [0, 0],
    tAtajada: -99,
    tPerdida: [-99, -99],
    calor: Array.from({ length: 22 }, () => new Uint16Array(CALOR_X * CALOR_Y)),
    jugada: [{ plan: 'normal', lado: 1, pases: 0 }, { plan: 'normal', lado: 1, pases: 0 }],
    celebracion: null,
    indirecto: false,
    pase: null,
    diag: {},
  };
  // La intensidad táctica se paga con energía: presionar alto y adelantar la línea cansan más
  for (const j of m.jug) {
    const k = m.tact[j.equipo];
    j.drenaje *= 1 + (k.presion > 0 ? 0.12 : 0.1) * k.presion + 0.5 * Math.max(0, k.linea) + 0.3 * Math.max(0, j.perfil.subida);
  }
  // Saque inicial del local
  iniciarReinicio(m, 'saque', 0, LARGO / 2, ANCHO / 2, 6);
  m.eventos.length = 0;
  return m;
}

// Un paso de simulación de DT segundos.
export function avanzar(m: Mundo, dt: number = DT): void {
  // Con la pelota en los pies (jugada tranquila) las decisiones de movimiento se toman cada 0,2 s
  if (m.reinicio || m.pelota.tipo !== 'portada' || Math.round(m.t / dt) % 2 === 0) decidirMovimiento(m);
  for (let i = 0; i < 22; i++) {
    const j = m.jug[i];
    if (j.expulsado) continue;
    const eraSprint = esSprint(j);
    moverHacia(j, j.objetivo, dt);
    if (!eraSprint && esSprint(j)) j.sprints++;
  }
  avanzarPelota(m, dt);
  if (m.pelota.tipo !== 'muerta') {
    m.stats[m.posesion].tPosesion += dt;
    const uB = aEquipo(m.posesion, m.pelota.x, m.pelota.y).u;
    m.stats[m.posesion].tercios[uB < LARGO / 3 ? 0 : uB < (2 * LARGO) / 3 ? 1 : 2] += dt;
  }
  if (Math.round(m.t / dt) % 5 === 0) {
    for (let i = 0; i < 22; i++) {
      const j = m.jug[i];
      if (j.expulsado) continue;
      const cx = Math.max(0, Math.min(CALOR_X - 1, Math.floor((j.x / LARGO) * CALOR_X)));
      const cy = Math.max(0, Math.min(CALOR_Y - 1, Math.floor((j.y / ANCHO) * CALOR_Y)));
      m.calor[i][cy * CALOR_X + cx]++;
    }
  }
  m.t += dt;
  for (const e of [0, 1] as const) if (m.transicion[e] > 0) m.transicion[e] = Math.max(0, m.transicion[e] - dt);
  if (Math.round(m.t / dt) % 20 === 0) {
    for (const e of [0, 1] as const) {
      const d = m.jug.filter((j) => j.equipo === e && j.posicion === 'DEF');
      if (d.length) {
        m.stats[e].lineaSum += d.reduce((a, j) => a + aEquipo(e, j.x, j.y).u, 0) / d.length;
        m.stats[e].lineaN++;
      }
    }
  }
}

// ---- Grabación para repetición y análisis ----
export const FPS_REPLAY = 5;
export const FLOATS_POR_FRAME = 2 + 22 * 2;

export interface Replay {
  fps: number;
  frames: number;
  datos: Float32Array; // por frame: pelota x,y + 22 jugadores x,y
  mundo: Mundo; // estado final (distancias, energías, eventos)
}

export function simular(local: EntradaEquipo, visitante: EntradaEquipo, semilla: number, segundos = 90 * 60): Replay {
  const m = crearMundo(local, visitante, semilla);
  const pasos = Math.round(segundos / DT);
  const cada = Math.round(1 / DT / FPS_REPLAY);
  const frames = Math.floor(pasos / cada) + 1;
  const datos = new Float32Array(frames * FLOATS_POR_FRAME);
  let f = 0;
  const grabar = () => {
    const o = f * FLOATS_POR_FRAME;
    datos[o] = m.pelota.x;
    datos[o + 1] = m.pelota.y;
    for (let i = 0; i < 22; i++) {
      datos[o + 2 + i * 2] = m.jug[i].x;
      datos[o + 3 + i * 2] = m.jug[i].y;
    }
    f++;
  };
  grabar();
  for (let p = 1; p <= pasos; p++) {
    avanzar(m);
    if (p % cada === 0 && f < frames) grabar();
  }
  return { fps: FPS_REPLAY, frames: f, datos, mundo: m };
}
