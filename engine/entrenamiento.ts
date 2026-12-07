// Lógica pura de potencial y entrenamiento (sin React).
// Diseño: diseno-potencial-entrenamiento.md (proyecto Claude).
import { crearRng, type Rng } from './rng';
import { statsDe, type Jugador, type NombreStat, type Posicion } from './tipos';

const entre = (rng: Rng, a: number, b: number) => a + (b - a) * rng();
const limitar = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
function gauss(rng: Rng): number {
  const u = Math.max(rng(), 1e-9);
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// ---------- Constantes (calibrables) ----------
export const DIAS_POR_TEMPORADA = 7;
export const CUPOS_POR_PLAN = 3;
export const STATS_SIN_ENTRENAR: string[] = ['aura'];
export const STATS_CON_DECLIVE: string[] = ['velocidad', 'resistencia', 'agilidad', 'fuerza'];

export type NivelEntrenador = 'basico' | 'profesional' | 'elite';
export const CONFIG_ENTRENADOR: Record<NivelEntrenador, { nombre: string; planes: number; potencia: number; prob4: number }> = {
  basico: { nombre: 'Básico', planes: 3, potencia: 45, prob4: 0 },
  profesional: { nombre: 'Profesional', planes: 4, potencia: 52, prob4: 0 },
  elite: { nombre: 'Élite', planes: 4, potencia: 60, prob4: 0.3 },
};
export const FACTOR_GLOBAL = 2.6; // multiplica todos los puntos de entrenamiento (perilla única para calibrar el ritmo)
export const FACTOR_FOCO = 0.6; // el foco individual da el 60 % de los puntos de un plan básico
export const RECUPERACION_DIA = 8; // forma física que se recupera por día
export const ANCHO_SCOUT: Record<number, number> = { 0: 12, 1: 8, 2: 5, 3: 3 }; // mitad del rango visible

const NIVELES_TALENTO = [
  { p: 0.2, a: 54, nombre: 'Flojo' },
  { p: 0.4, a: 63, nombre: 'Normal' },
  { p: 0.3, a: 71, nombre: 'Bueno' },
  { p: 0.09, a: 79, nombre: 'Muy bueno' },
  { p: 0.01, a: 86, nombre: 'Crack' },
];

// Grupos de afinidad: se sortean al azar, no dependen del puesto.
const GRUPOS: string[][] = [
  ['remate', 'tiroLargo'],
  ['paseCorto', 'paseLargo', 'tecnica', 'control', 'gambeta'],
  ['barrida', 'marcaje', 'anticipacion'],
  ['velocidad', 'agilidad', 'resistencia', 'fuerza'],
  ['salto', 'cabezazo'],
  ['inteligencia', 'posicionamiento', 'garra'],
  ['reflejos', 'atajada', 'corteCentros', 'achique', 'atajapenales', 'juegoConPies', 'comando'],
];

// ---------- Tipos ----------
export interface Entrenador {
  id: string;
  nombre: string;
  nivel: NivelEntrenador;
}
export interface Scout {
  id: string;
  nombre: string;
  nivel: 1 | 2 | 3;
}
export interface Plan {
  id: string;
  entrenadorId: string;
  nivel: NivelEntrenador;
  stats: string[];
}
export type Asignacion = { modo: 'ninguno' } | { modo: 'plan'; planId: string } | { modo: 'foco'; stat: string };

export interface EstadoJugador {
  id: string;
  posicion: Posicion;
  edad: number;
  talento: string; // nivel de talento sorteado (solo para pruebas)
  valor: Record<string, number>; // stats actuales con decimales
  inicial: Record<string, number>; // stats al empezar la prueba
  potencial: Record<string, number>; // real (oculto al usuario)
  offsetRango: Record<string, number>; // 0..1: dónde cae el rango visible respecto del potencial real
  asignacion: Asignacion;
  forma: number; // 0-100
  ultimoDia: Record<string, number>; // puntos de stat ganados en el último día
}
export interface EstadoEntrenamiento {
  semilla: number;
  contador: number;
  temporada: number;
  dia: number; // día que se va a jugar al pulsar "pasar día" (1..DIAS_POR_TEMPORADA)
  entrenadores: Entrenador[];
  scouts: Scout[];
  planes: Plan[];
  jugadores: Record<string, EstadoJugador>;
}

// ---------- Edad ----------
const TABLA_RATIO: [number, number][] = [
  [16, 0.6],
  [17, 0.64],
  [19, 0.74],
  [21, 0.84],
  [24, 0.93],
  [27, 0.97],
];
export function ratioEdad(edad: number): number {
  if (edad <= TABLA_RATIO[0][0]) return TABLA_RATIO[0][1];
  for (let i = 1; i < TABLA_RATIO.length; i++) {
    const [e1, r1] = TABLA_RATIO[i];
    const [e0, r0] = TABLA_RATIO[i - 1];
    if (edad <= e1) return r0 + ((r1 - r0) * (edad - e0)) / (e1 - e0);
  }
  return TABLA_RATIO[TABLA_RATIO.length - 1][1];
}
export function multEdad(edad: number): number {
  if (edad <= 18) return 1.4;
  if (edad <= 21) return 1.2;
  if (edad <= 24) return 1.0;
  if (edad <= 27) return 0.75;
  if (edad <= 30) return 0.5;
  return 0.3;
}
export const costoPunto = (s: number) => 8 + Math.max(0, s - 30) * 0.45;

// ---------- Potencial ----------
export function generarPotencial(
  valor: Record<string, number>,
  edad: number,
  rng: Rng,
): { potencial: Record<string, number>; offsetRango: Record<string, number>; talento: string } {
  const claves = Object.keys(valor).filter((k) => !STATS_SIN_ENTRENAR.includes(k));
  const r = rng();
  let acum = 0;
  let nivel = NIVELES_TALENTO[1];
  for (const n of NIVELES_TALENTO) {
    acum += n.p;
    if (r <= acum) {
      nivel = n;
      break;
    }
  }
  // Los jugadores ya existentes no pueden tener un potencial promedio menor a lo que ya muestran.
  const media = claves.reduce((s, k) => s + valor[k], 0) / Math.max(1, claves.length);
  const A = Math.max(nivel.a, media / ratioEdad(edad));

  const grupos = GRUPOS.filter((g) => g.some((k) => claves.includes(k))).sort(() => rng() - 0.5);
  const nAfinidades = rng() < 0.5 ? 2 : 3;
  const bonus: Record<string, number> = {};
  grupos.slice(0, nAfinidades).forEach((g) => {
    const b = entre(rng, 8, 15);
    g.forEach((k) => (bonus[k] = (bonus[k] ?? 0) + b));
  });
  const debil = grupos[nAfinidades];
  if (debil) {
    const b = -entre(rng, 8, 15);
    debil.forEach((k) => (bonus[k] = (bonus[k] ?? 0) + b));
  }

  const potencial: Record<string, number> = {};
  const offsetRango: Record<string, number> = {};
  for (const k of claves) {
    const p = limitar(A + (bonus[k] ?? 0) + gauss(rng) * 8, 15, 99);
    potencial[k] = Math.round(Math.min(99, Math.max(p, valor[k])));
    offsetRango[k] = rng();
  }
  return { potencial, offsetRango, talento: nivel.nombre };
}

export function nivelScout(e: EstadoEntrenamiento): number {
  return e.scouts.reduce((m, s) => Math.max(m, s.nivel), 0);
}

export interface RangoVisible {
  min: number;
  max: number;
  techo: boolean;
}
export function rangoVisible(j: EstadoJugador, stat: string, nivel: number): RangoVisible {
  const pot = j.potencial[stat];
  const v = j.valor[stat];
  if (pot === undefined) return { min: 0, max: 0, techo: false };
  if (v >= pot - 0.05) return { min: pot, max: pot, techo: true };
  let mitad = ANCHO_SCOUT[nivel] ?? 12;
  if (j.edad >= 26) mitad *= 0.5;
  if (pot - v <= 5) mitad = Math.min(mitad, 3);
  const ancho = mitad * 2;
  const lo = pot - ancho * (j.offsetRango[stat] ?? 0.5); // el real siempre queda dentro, sin estar centrado
  const min = Math.min(Math.max(Math.round(lo), Math.ceil(v)), pot);
  const max = Math.max(Math.min(99, Math.round(lo + ancho)), pot);
  return { min, max, techo: false };
}

// ---------- Creación del estado ----------
export function statsEntrenables(posicion: Posicion): NombreStat[] {
  return statsDe(posicion).filter((s) => !STATS_SIN_ENTRENAR.includes(s)) as NombreStat[];
}

export function crearEstadoJugador(j: Jugador, rng: Rng): EstadoJugador {
  const valor: Record<string, number> = {};
  for (const s of statsEntrenables(j.posicion)) valor[s] = j[s];
  const edad = j.edad ?? 24;
  const { potencial, offsetRango, talento } = generarPotencial(valor, edad, rng);
  return {
    id: j.id,
    posicion: j.posicion,
    edad,
    talento,
    valor,
    inicial: { ...valor },
    potencial,
    offsetRango,
    asignacion: { modo: 'ninguno' },
    forma: 100,
    ultimoDia: {},
  };
}

export function crearEstado(plantel: Jugador[], semilla = 12345): EstadoEntrenamiento {
  const rng = crearRng(semilla);
  const jugadores: Record<string, EstadoJugador> = {};
  plantel.forEach((j) => (jugadores[j.id] = crearEstadoJugador(j, rng)));
  return { semilla, contador: 1, temporada: 1, dia: 1, entrenadores: [], scouts: [], planes: [], jugadores };
}

// ---------- Staff y planes ----------
// Los planes se arman con stats de jugadores de campo (los arqueros solo usan foco individual).
export const clavesPlanes = (): string[] => statsEntrenables('MED');

function generarPlanes(ent: Entrenador, rng: Rng): Plan[] {
  const cfg = CONFIG_ENTRENADOR[ent.nivel];
  const planes: Plan[] = [];
  for (let i = 0; i < cfg.planes; i++) {
    const n = rng() < cfg.prob4 ? 4 : 3;
    const pool = [...clavesPlanes()].sort(() => rng() - 0.5);
    planes.push({ id: `${ent.id}-p${i + 1}`, entrenadorId: ent.id, nivel: ent.nivel, stats: pool.slice(0, n) });
  }
  return planes;
}

export function contratarEntrenador(e: EstadoEntrenamiento, nivel: NivelEntrenador): EstadoEntrenamiento {
  const ent: Entrenador = { id: `ent${e.contador}`, nombre: `Entrenador ${CONFIG_ENTRENADOR[nivel].nombre} ${e.entrenadores.length + 1}`, nivel };
  const rng = crearRng(e.semilla + e.contador * 7919);
  return { ...e, contador: e.contador + 1, entrenadores: [...e.entrenadores, ent], planes: [...e.planes, ...generarPlanes(ent, rng)] };
}

export function despedirEntrenador(e: EstadoEntrenamiento, id: string): EstadoEntrenamiento {
  const quitados = new Set(e.planes.filter((p) => p.entrenadorId === id).map((p) => p.id));
  const jugadores: Record<string, EstadoJugador> = {};
  for (const [k, j] of Object.entries(e.jugadores)) {
    const a = j.asignacion;
    jugadores[k] = a.modo === 'plan' && quitados.has(a.planId) ? { ...j, asignacion: { modo: 'ninguno' } } : j;
  }
  return { ...e, entrenadores: e.entrenadores.filter((x) => x.id !== id), planes: e.planes.filter((p) => p.entrenadorId !== id), jugadores };
}

export function contratarScout(e: EstadoEntrenamiento, nivel: 1 | 2 | 3): EstadoEntrenamiento {
  const s: Scout = { id: `sc${e.contador}`, nombre: `Scout nivel ${nivel} (${e.scouts.length + 1})`, nivel };
  return { ...e, contador: e.contador + 1, scouts: [...e.scouts, s] };
}
export function despedirScout(e: EstadoEntrenamiento, id: string): EstadoEntrenamiento {
  return { ...e, scouts: e.scouts.filter((s) => s.id !== id) };
}

export function usosPlan(e: EstadoEntrenamiento, planId: string): number {
  return Object.values(e.jugadores).filter((j) => j.asignacion.modo === 'plan' && j.asignacion.planId === planId).length;
}

export function asignar(
  e: EstadoEntrenamiento,
  jugadorId: string,
  cambio: { asignacion?: Asignacion },
): EstadoEntrenamiento {
  const j = e.jugadores[jugadorId];
  if (!j) return e;
  if (cambio.asignacion?.modo === 'plan') {
    if (j.posicion === 'POR') return e; // los arqueros solo usan foco individual
    const pid = cambio.asignacion.planId;
    const ya = j.asignacion.modo === 'plan' && j.asignacion.planId === pid;
    if (!ya && usosPlan(e, pid) >= CUPOS_POR_PLAN) return e; // plan lleno
  }
  return { ...e, jugadores: { ...e.jugadores, [jugadorId]: { ...j, ...cambio } } };
}

// Asigna a cada jugador de campo el plan que más le sirve (mayor brecha hasta el potencial), respetando cupos.
export function autoasignarPlanes(e: EstadoEntrenamiento): EstadoEntrenamiento {
  const usos: Record<string, number> = {};
  const jugadores: Record<string, EstadoJugador> = {};
  const orden = Object.values(e.jugadores).sort((a, b) => a.edad - b.edad);
  for (const j of orden) {
    let mejor: Plan | null = null;
    let mejorPuntaje = 0;
    if (j.posicion !== 'POR') {
      for (const p of e.planes) {
        if ((usos[p.id] ?? 0) >= CUPOS_POR_PLAN) continue;
        const puntaje = p.stats.reduce((s, k) => s + Math.max(0, (j.potencial[k] ?? 0) - (j.valor[k] ?? 0)), 0);
        if (puntaje > mejorPuntaje) {
          mejorPuntaje = puntaje;
          mejor = p;
        }
      }
    }
    if (mejor) {
      usos[mejor.id] = (usos[mejor.id] ?? 0) + 1;
      jugadores[j.id] = { ...j, asignacion: { modo: 'plan', planId: mejor.id } };
    } else {
      jugadores[j.id] = j;
    }
  }
  return { ...e, jugadores };
}

// ---------- Simulación ----------
function repartir(total: number, n: number, rng: Rng): number[] {
  const w = Array.from({ length: n }, () => entre(rng, 0.3, 1));
  const s = w.reduce((a, b) => a + b, 0);
  return w.map((x) => (total * x) / s);
}

function entrenarJugadorDia(j: EstadoJugador, planes: Plan[], rng: Rng): EstadoJugador {
  const nj: EstadoJugador = { ...j, valor: { ...j.valor }, ultimoDia: {} };
  const mult = FACTOR_GLOBAL * multEdad(j.edad) * entre(rng, 0.8, 1.2);
  let objetivos: { stat: string; pe: number }[] = [];

  if (j.asignacion.modo === 'plan') {
    const planId = j.asignacion.planId;
    const plan = planes.find((p) => p.id === planId);
    if (plan) {
      const pe = CONFIG_ENTRENADOR[plan.nivel].potencia * mult;
      const partes = repartir(pe, plan.stats.length, rng);
      objetivos = plan.stats.map((stat, i) => ({ stat, pe: partes[i] }));
    }
  } else if (j.asignacion.modo === 'foco') {
    objetivos = [{ stat: j.asignacion.stat, pe: CONFIG_ENTRENADOR.basico.potencia * FACTOR_FOCO * mult }];
  }

  for (const o of objetivos) {
    const pot = nj.potencial[o.stat];
    const v = nj.valor[o.stat];
    if (pot === undefined || v === undefined || v >= pot) continue;
    let c = costoPunto(v);
    if (pot - v < 3) c *= 1.8;
    const nuevo = Math.min(pot, v + o.pe / c);
    nj.ultimoDia[o.stat] = (nj.ultimoDia[o.stat] ?? 0) + (nuevo - v);
    nj.valor[o.stat] = nuevo;
  }

  nj.forma = limitar(j.forma + RECUPERACION_DIA, 0, 100); // entrenar no cansa
  return nj;
}

// Declive anual (solo velocidad, resistencia, agilidad y fuerza) a partir de los 29.
function declive(edad: number): number {
  if (edad < 29) return 0;
  if (edad <= 30) return 1;
  if (edad <= 32) return 2;
  return 3;
}

function finDeTemporada(e: EstadoEntrenamiento): EstadoEntrenamiento {
  const jugadores: Record<string, EstadoJugador> = {};
  for (const [k, j] of Object.entries(e.jugadores)) {
    const edad = j.edad + 1;
    const d = declive(edad);
    const valor = { ...j.valor };
    if (d > 0) for (const s of STATS_CON_DECLIVE) if (valor[s] !== undefined) valor[s] = Math.max(0, valor[s] - d);
    // Los planes se renuevan: hay que volver a asignarlos.
    const asignacion: Asignacion = j.asignacion.modo === 'plan' ? { modo: 'ninguno' } : j.asignacion;
    jugadores[k] = { ...j, edad, valor, asignacion };
  }
  // Planes nuevos para cada entrenador contratado
  const planes: Plan[] = [];
  e.entrenadores.forEach((ent, i) => planes.push(...generarPlanes(ent, crearRng(e.semilla + (e.temporada + 1) * 104729 + i * 31))));
  return { ...e, temporada: e.temporada + 1, dia: 1, planes, jugadores };
}

export function pasarDia(e: EstadoEntrenamiento): EstadoEntrenamiento {
  const rng = crearRng(e.semilla + e.temporada * 1000003 + e.dia * 7919);
  const jugadores: Record<string, EstadoJugador> = {};
  for (const [k, j] of Object.entries(e.jugadores)) jugadores[k] = entrenarJugadorDia(j, e.planes, rng);
  const sig: EstadoEntrenamiento = { ...e, jugadores, dia: e.dia + 1 };
  return sig.dia > DIAS_POR_TEMPORADA ? finDeTemporada(sig) : sig;
}

// ---------- Utilidades para la app ----------
export function statsRedondeadas(j: EstadoJugador): Record<string, number> {
  const o: Record<string, number> = {};
  for (const [k, v] of Object.entries(j.valor)) o[k] = Math.round(v);
  return o;
}
