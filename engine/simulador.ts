import { crearRng, Rng } from './rng';
import { consumoTotalPartido, factorRendimiento } from './forma';
import type { Equipo, Estilo, Evento, Formacion, Resultado } from './tipos';

const TURNOS = 50;

const prom = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

// Modificadores por estilo de juego
const ESTILOS: Record<Estilo, { posesion: number; avance: number }> = {
  equilibrado: { posesion: 1, avance: 0 },
  posesion: { posesion: 1.12, avance: -0.03 },
  contragolpe: { posesion: 0.9, avance: 0.05 },
  pelotazo: { posesion: 0.95, avance: 0.05 },
};

// Modificadores por formación sobre cada línea
const FORMACIONES: Record<Formacion, { def: number; med: number; ata: number }> = {
  '4-4-2': { def: 1, med: 1, ata: 1 },
  '4-3-3': { def: 0.98, med: 0.96, ata: 1.06 },
  '4-5-1': { def: 1.02, med: 1.06, ata: 0.99 },
};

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
  const con = eq.jugadores.map((j, i) => ({ j, f: factorRendimiento(energia[i]) }));
  const por = con.filter((x) => x.j.posicion === 'POR');
  const defs = con.filter((x) => x.j.posicion === 'DEF');
  const meds = con.filter((x) => x.j.posicion === 'MED');
  const dels = con.filter((x) => x.j.posicion === 'DEL');
  const fm = FORMACIONES[eq.formacion];
  const es = ESTILOS[eq.estilo];

  const def =
    prom(
      defs.map(
        ({ j, f }) =>
          (j.barrida * 0.3 + j.anticipacion * 0.3 + j.fuerza * 0.2 + j.garra * 0.1 + j.inteligencia * 0.1) * f,
      ),
    ) * fm.def;

  const med =
    prom(
      meds.map(
        ({ j, f }) =>
          (j.paseCorto * 0.3 +
            j.tecnica * 0.2 +
            j.inteligencia * 0.2 +
            j.paseLargo * 0.1 +
            j.gambeta * 0.1 +
            j.resistencia * 0.1) *
          f,
      ),
    ) * fm.med;

  const ata =
    prom(
      dels.map(
        ({ j, f }) =>
          (j.velocidad * 0.25 +
            j.gambeta * 0.25 +
            j.remate * 0.2 +
            j.tecnica * 0.1 +
            j.fuerza * 0.1 +
            j.inteligencia * 0.1) *
          f,
      ),
    ) * fm.ata;

  const portero = prom(por.map(({ j, f }) => (j.reflejos * 0.7 + j.juegoAereo * 0.3) * f));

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
function elegirTirador(eq: Equipo, energia: number[], rng: Rng): number {
  const pesoPos = { POR: 0, DEF: 0.5, MED: 2, DEL: 5 } as const;
  const pesos = eq.jugadores.map(
    (j, i) => pesoPos[j.posicion] * ((j.remate * factorRendimiento(energia[i])) / 50),
  );
  const indices = eq.jugadores.map((_, i) => i);
  return elegirPonderado(indices, pesos, rng);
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
    const pPosesionLocal = fuerzaPosL / (fuerzaPosL + fuerzaPosV);

    const ataca: 'local' | 'visitante' = rng() < pPosesionLocal ? 'local' : 'visitante';
    if (ataca === 'local') turnosLocal++;

    const A = ataca === 'local' ? L : V;
    const D = ataca === 'local' ? V : L;
    const eqA = ataca === 'local' ? local : visitante;
    const energiaA = ataca === 'local' ? energiaL : energiaV;

    // 1) ¿Avanza hasta zona de remate?
    const pAvance = limitar(0.45 + (A.ata - D.def) / 150 + A.avance, 0.15, 0.75);
    if (rng() >= pAvance) continue;

    // 2) ¿Llega a rematar?
    if (rng() >= 0.66) continue;

    const idxTirador = elegirTirador(eqA, energiaA, rng);
    const tirador = eqA.jugadores[idxTirador];
    const fTirador = factorRendimiento(energiaA[idxTirador]);
    if (ataca === 'local') rematesLocal++;
    else rematesVisitante++;

    // 3) ¿Es gol?
    const tiroBase =
      eqA.estilo === 'pelotazo'
        ? tirador.cabezazo * 0.6 + tirador.remate * 0.4
        : tirador.remate * 0.7 + tirador.tecnica * 0.3;
    const tiro = tiroBase * fTirador;
    const pGol = limitar(0.29 + (tiro - D.portero) / 250, 0.04, 0.6);

    if (rng() < pGol) {
      if (ataca === 'local') golesLocal++;
      else golesVisitante++;
      eventos.push({ minuto, tipo: 'gol', equipo: ataca, jugador: tirador.nombre });
    } else {
      const tipo: Evento['tipo'] = rng() < 0.5 ? 'atajada' : 'desviado';
      eventos.push({ minuto, tipo, equipo: ataca, jugador: tirador.nombre });
    }
  }

  return {
    golesLocal,
    golesVisitante,
    eventos,
    posesionLocal: Math.round((turnosLocal / TURNOS) * 100),
    rematesLocal,
    rematesVisitante,
    formaFinalLocal: mapaForma(local, energiaL),
    formaFinalVisitante: mapaForma(visitante, energiaV),
  };
}
