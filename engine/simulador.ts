import { crearRng, Rng } from './rng';
import { consumoTotalPartido, factorRendimiento } from './forma';
import { factorPuesto } from './conocimiento';
import { pesosLinea } from './roles';
import type { Linea } from './roles';
import type { Equipo, Estilo, Evento, Jugador, Resultado, TurnoLog } from './tipos';

const TURNOS = 90; // un turno = un minuto de juego

const prom = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

// Modificadores por estilo de juego
const ESTILOS: Record<Estilo, { posesion: number; avance: number }> = {
  equilibrado: { posesion: 1, avance: 0 },
  posesion: { posesion: 1.12, avance: -0.03 },
  contragolpe: { posesion: 0.9, avance: 0.05 },
  pelotazo: { posesion: 0.95, avance: 0.05 },
};

// Modificadores por formación: salen de cuántos jugadores hay en cada línea (sirve para cualquier formación).
// Referencia 4-4-2 = 1 en todo; cada defensor/mediocampista de más suma, cada delantero de más también.
const limitarMod = (v: number) => limitar(v, 0.8, 1.2);
function modificadoresFormacion(d: number, m: number, a: number) {
  let def = 1 + 0.045 * (d - 4);
  let med = 1 + 0.05 * (m - 4);
  const ata = 1 + 0.045 * (a - 2);
  if (d === 1) def *= 0.85; // una línea de un solo jugador queda muy expuesta
  if (m === 1) med *= 0.85;
  return { def: limitarMod(def), med: limitarMod(med), ata: limitarMod(ata) };
}

interface Lineas {
  def: number;
  med: number;
  ata: number;
  portero: number;
  posesion: number;
  avance: number;
}

// Calcula el nivel de cada línea teniendo en cuenta la energía actual de cada jugador.
function calcularLineas(eq: Equipo, energia: number[]): Lineas {
  const con = eq.jugadores.map((j, i) => ({
    j,
    f: factorRendimiento(energia[i]) * factorPuesto(j),
    w: pesosLinea(j.posicion, j.roles, j.flechas),
  }));
  const por = con.filter((x) => x.j.posicion === 'POR');
  const meds = con.filter((x) => x.j.posicion === 'MED');
  const fm = modificadoresFormacion(
    con.filter((x) => x.j.posicion === 'DEF').length,
    meds.length,
    con.filter((x) => x.j.posicion === 'DEL').length,
  );
  const es = ESTILOS[eq.estilo];

  // Promedio de una línea: cada jugador pesa según cuánto de su aporte va a esa línea
  // (sin roles ni flechas pesa 1 en su línea natural y 0 en las demás).
  const linea = (nombre: Linea, formula: (j: Jugador) => number) => {
    let suma = 0;
    let peso = 0;
    for (const { j, f, w } of con) {
      if (w[nombre] <= 0) continue;
      suma += formula(j) * f * w[nombre];
      peso += w[nombre];
    }
    return peso > 0 ? suma / peso : 0;
  };

  const def =
    linea('def', (j) => j.barrida * 0.3 + j.anticipacion * 0.3 + j.fuerza * 0.2 + j.garra * 0.1 + j.inteligencia * 0.1) *
    fm.def;

  const med =
    linea(
      'med',
      (j) =>
        j.paseCorto * 0.3 +
        j.tecnica * 0.2 +
        j.inteligencia * 0.2 +
        j.paseLargo * 0.1 +
        j.gambeta * 0.1 +
        j.resistencia * 0.1,
    ) * fm.med;

  const ata =
    linea(
      'ata',
      (j) =>
        j.velocidad * 0.25 + j.gambeta * 0.25 + j.remate * 0.2 + j.tecnica * 0.1 + j.fuerza * 0.1 + j.inteligencia * 0.1,
    ) * fm.ata;

  const portero = prom(por.map(({ j, f }) => (j.reflejos * 0.7 + j.salto * 0.3) * f));

  // El pelotazo rinde más si los mediocampistas tienen buen pase largo
  let avance = es.avance;
  if (eq.estilo === 'pelotazo') {
    avance += (prom(meds.map(({ j, f }) => j.paseLargo * f)) - 60) / 500;
  }

  return { def, med, ata, portero, posesion: es.posesion, avance };
}

function elegirPonderado<T>(items: T[], pesos: number[], rng: Rng): T {
  const total = pesos.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= pesos[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

// Devuelve el índice del jugador que remata, ponderado por posición, remate y energía.
function elegirTirador(eq: Equipo, energia: number[], rng: Rng, importante: boolean): number {
  const pesos = eq.jugadores.map((j, i) => {
    const w = pesosLinea(j.posicion, j.roles, j.flechas);
    const base = (w.def * 0.5 + w.med * 2 + w.ata * 5) * ((j.remate * factorRendimiento(energia[i]) * factorPuesto(j)) / 50);
    // en los momentos importantes la pelota le llega más a quien tiene aura
    return importante ? base * Math.pow(j.aura / 50, 1.5) : base;
  });
  const indices = eq.jugadores.map((_, i) => i);
  return elegirPonderado(indices, pesos, rng);
}


// Arma quiénes tocan la pelota en una jugada (solo para mostrarla; usa su propio generador de números al azar
// para no alterar el resultado del partido). Va de la defensa al medio y a los de arriba.
function armarCadena(eq: Equipo, llegada: TurnoLog['llegada'], tirador: number | null, rngAnim: Rng): number[] {
  const usados = new Set<number>();
  const elegir = (linea: Linea, excluir: number[] = []): number | null => {
    const idx: number[] = [];
    const pesos: number[] = [];
    eq.jugadores.forEach((j, i) => {
      if (usados.has(i) || excluir.includes(i)) return;
      const w = pesosLinea(j.posicion, j.roles, j.flechas)[linea] + (j.posicion === 'POR' && linea === 'def' ? 0.05 : 0);
      if (w > 0) {
        idx.push(i);
        pesos.push(w);
      }
    });
    if (!idx.length) return null;
    const e = elegirPonderado(idx, pesos, rngAnim);
    usados.add(e);
    return e;
  };
  if (tirador !== null) usados.add(tirador);
  const cadena: number[] = [];
  const d = elegir('def');
  if (d !== null) cadena.push(d);
  const m1 = elegir('med');
  if (m1 !== null) cadena.push(m1);
  if (llegada === 'frenado') return cadena;
  if (llegada === 'sinRemate') {
    const a = elegir('ata');
    if (a !== null) cadena.push(a);
    return cadena;
  }
  if (rngAnim() < 0.5) {
    const m2 = elegir('med');
    if (m2 !== null) cadena.push(m2);
  }
  if (tirador !== null) cadena.push(tirador);
  return cadena;
}

function mapaForma(eq: Equipo, energia: number[]): Record<string, number> {
  return Object.fromEntries(eq.jugadores.map((j, i) => [j.id, energia[i]]));
}

export function simularPartido(local: Equipo, visitante: Equipo, semilla: number): Resultado {
  const rng = crearRng(semilla);

  const energiaL = local.jugadores.map((j) => j.forma);
  const energiaV = visitante.jugadores.map((j) => j.forma);
  const gastoL = local.jugadores.map((j) => consumoTotalPartido(j) / TURNOS);
  const gastoV = visitante.jugadores.map((j) => consumoTotalPartido(j) / TURNOS);

  const eventos: Evento[] = [];
  const turnos: TurnoLog[] = [];
  const rngAnim = crearRng(semilla + 7919); // aparte, para que mostrar la jugada no cambie el resultado
  let golesLocal = 0;
  let golesVisitante = 0;
  let turnosLocal = 0;
  let rematesLocal = 0;
  let rematesVisitante = 0;

  for (let t = 0; t < TURNOS; t++) {
    const minuto = Math.max(1, Math.round(((t + 1) * 90) / TURNOS));

    // Niveles de línea con la energía actual; después se gasta energía para el turno siguiente
    const L = calcularLineas(local, energiaL);
    const V = calcularLineas(visitante, energiaV);
    for (let i = 0; i < energiaL.length; i++) energiaL[i] = Math.max(0, energiaL[i] - gastoL[i]);
    for (let i = 0; i < energiaV.length; i++) energiaV[i] = Math.max(0, energiaV[i] - gastoV[i]);

    const fuerzaPosL = L.med * L.posesion;
    const fuerzaPosV = V.med * V.posesion;
    const pPosesionLocal = fuerzaPosL + fuerzaPosV > 0 ? fuerzaPosL / (fuerzaPosL + fuerzaPosV) : 0.5;

    const ataca: 'local' | 'visitante' = rng() < pPosesionLocal ? 'local' : 'visitante';
    if (ataca === 'local') turnosLocal++;

    const A = ataca === 'local' ? L : V;
    const D = ataca === 'local' ? V : L;
    const eqA = ataca === 'local' ? local : visitante;
    const energiaA = ataca === 'local' ? energiaL : energiaV;

    // 1) ¿Avanza hasta zona de remate?
    const pAvance = limitar(0.45 + (A.ata - D.def) / 150 + A.avance, 0.15, 0.75);
    // momento importante: último tercio del partido con el marcador parejo (diferencia de 1 gol o menos)
    const importante = minuto >= 60 && Math.abs(golesLocal - golesVisitante) <= 1;
    if (rng() >= pAvance) {
      turnos.push({ minuto, ataca, llegada: 'frenado', cadena: armarCadena(eqA, 'frenado', null, rngAnim), importante });
      continue;
    }

    // 2) ¿Llega a rematar?
    if (rng() >= 0.6) {
      turnos.push({ minuto, ataca, llegada: 'sinRemate', cadena: armarCadena(eqA, 'sinRemate', null, rngAnim), importante });
      continue;
    }

    const idxTirador = elegirTirador(eqA, energiaA, rng, importante);
    const tirador = eqA.jugadores[idxTirador];
    const fTirador = factorRendimiento(energiaA[idxTirador]) * factorPuesto(tirador);
    if (ataca === 'local') rematesLocal++;
    else rematesVisitante++;

    // 3) ¿Es gol?
    const tiroBase =
      eqA.estilo === 'pelotazo'
        ? tirador.cabezazo * 0.6 + tirador.remate * 0.4
        : tirador.remate * 0.7 + tirador.tecnica * 0.3;
    // el aura suma (o resta) un poco de puntería solo en los momentos importantes
    const tiro = tiroBase * fTirador + (importante ? (tirador.aura - 50) * 0.2 : 0);
    const pGol = limitar(0.16 + (tiro - D.portero) / 250, 0.02, 0.5);

    if (rng() < pGol) {
      if (ataca === 'local') golesLocal++;
      else golesVisitante++;
      eventos.push({ minuto, tipo: 'gol', equipo: ataca, jugador: tirador.nombre });
      turnos.push({ minuto, ataca, llegada: 'remate', cadena: armarCadena(eqA, 'remate', idxTirador, rngAnim), resultado: 'gol', importante });
    } else {
      const tipo: Evento['tipo'] = rng() < 0.5 ? 'atajada' : 'desviado';
      eventos.push({ minuto, tipo, equipo: ataca, jugador: tirador.nombre });
      turnos.push({ minuto, ataca, llegada: 'remate', cadena: armarCadena(eqA, 'remate', idxTirador, rngAnim), resultado: tipo, importante });
    }
  }

  return {
    golesLocal,
    golesVisitante,
    eventos,
    turnos,
    posesionLocal: Math.round((turnosLocal / TURNOS) * 100),
    rematesLocal,
    rematesVisitante,
    formaFinalLocal: mapaForma(local, energiaL),
    formaFinalVisitante: mapaForma(visitante, energiaV),
  };
}
