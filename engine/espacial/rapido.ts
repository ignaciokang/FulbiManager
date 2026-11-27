import { celdasDeFormacion, slotsDeCeldas, type Slot } from '../../src/formaciones';
import type { Equipo, Evento, Formacion, Resultado } from '../tipos';
import type { Instrucciones } from './estilos';
import { avanzar, crearMundo, simular, type EntradaEquipo, type Replay } from './mundo';
import { DT, type EventoSim, type StatsEquipo } from './tipos';

export interface OpcionesPartido {
  slotsLocal?: Slot[]; // casilleros de cada jugador (mismo orden que equipo.jugadores); si falta se usa la formación
  slotsVisita?: Slot[];
  instruccionesLocal?: Partial<Instrucciones>;
  instruccionesVisita?: Partial<Instrucciones>;
  grabar?: boolean; // guarda las posiciones a 5 Hz para el visor (más lento y pesado)
}

// Mismo contrato que el motor por turnos (Resultado) más el detalle espacial.
export interface ResultadoEspacial extends Resultado {
  stats: [StatsEquipo, StatsEquipo];
  eventosSim: EventoSim[]; // todo lo que pasó (pases, faltas, córners, remates con xG...)
  km: [number[], number[]]; // distancia por jugador en km (mismo orden que equipo.jugadores)
  replay?: Replay;
}

function slotsDe(eq: Equipo, dados?: Slot[]): Slot[] {
  if (dados && dados.length === eq.jugadores.length) return dados;
  const f = (['4-4-2', '4-3-3', '4-5-1', '3-5-2', '3-4-3', '5-3-2', '5-4-1', '4-2-3-1'].includes(eq.formacion) ? eq.formacion : '4-4-2') as Formacion;
  return slotsDeCeldas(celdasDeFormacion(f));
}

// Simula un partido completo con el motor espacial y devuelve el resultado en el formato que ya usa la app.
export function simularPartidoEspacial(local: Equipo, visitante: Equipo, semilla: number, op: OpcionesPartido = {}): ResultadoEspacial {
  const L: EntradaEquipo = { equipo: local, slots: slotsDe(local, op.slotsLocal), instrucciones: op.instruccionesLocal };
  const V: EntradaEquipo = { equipo: visitante, slots: slotsDe(visitante, op.slotsVisita), instrucciones: op.instruccionesVisita };
  let replay: Replay | undefined;
  let m;
  if (op.grabar) {
    replay = simular(L, V, semilla);
    m = replay.mundo;
  } else {
    m = crearMundo(L, V, semilla);
    const pasos = Math.round((90 * 60) / DT);
    for (let p = 0; p < pasos; p++) avanzar(m);
  }

  const eventos: Evento[] = [];
  for (const e of m.eventos) {
    const minuto = Math.max(1, Math.min(90, Math.ceil(e.t / 60)));
    const jug = m.jug[e.jugador];
    if (!jug) continue;
    const equipo = e.equipo === 0 ? 'local' : 'visitante';
    if (e.tipo === 'gol') eventos.push({ minuto, tipo: 'gol', equipo, jugador: jug.nombre });
    else if (e.tipo === 'remate' && (e.detalle === 'atajada' || e.detalle === 'desviado')) eventos.push({ minuto, tipo: e.detalle, equipo, jugador: jug.nombre });
  }

  const [a, b] = m.stats;
  const formaFinalLocal: Record<string, number> = {};
  const formaFinalVisitante: Record<string, number> = {};
  const km: [number[], number[]] = [[], []];
  for (const j of m.jug) {
    (j.equipo === 0 ? formaFinalLocal : formaFinalVisitante)[j.id] = Math.max(0, Math.min(100, j.energia));
    km[j.equipo].push(j.distancia / 1000);
  }
  return {
    golesLocal: m.marcador[0],
    golesVisitante: m.marcador[1],
    eventos,
    turnos: [], // el motor espacial no trabaja por turnos: para verlo se usa el replay
    posesionLocal: (a.tPosesion / Math.max(1, a.tPosesion + b.tPosesion)) * 100,
    rematesLocal: a.remates,
    rematesVisitante: b.remates,
    formaFinalLocal,
    formaFinalVisitante,
    stats: m.stats,
    eventosSim: m.eventos,
    km,
    replay,
  };
}
