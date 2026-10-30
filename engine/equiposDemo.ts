import { crearRng } from './rng';
import type { Rng } from './rng';
import { NOMBRES_STATS } from './tipos';
import type { Equipo, Estilo, Formacion, Jugador, NombreStat, Posicion } from './tipos';

const SESGOS: Record<Posicion, Partial<Record<NombreStat, number>>> = {
  POR: { reflejos: 15, juegoAereo: 12, remate: -30, gambeta: -25, velocidad: -10, barrida: -10 },
  DEF: {
    barrida: 10,
    anticipacion: 8,
    fuerza: 8,
    garra: 5,
    remate: -15,
    gambeta: -10,
    reflejos: -30,
    juegoAereo: -30,
  },
  MED: {
    paseCorto: 8,
    paseLargo: 6,
    tecnica: 6,
    inteligencia: 6,
    barrida: -5,
    reflejos: -30,
    juegoAereo: -30,
  },
  DEL: {
    remate: 12,
    velocidad: 8,
    gambeta: 8,
    cabezazo: 6,
    barrida: -15,
    reflejos: -30,
    juegoAereo: -30,
  },
};

const CANTIDADES: Record<Formacion, { DEF: number; MED: number; DEL: number }> = {
  '4-4-2': { DEF: 4, MED: 4, DEL: 2 },
  '4-3-3': { DEF: 4, MED: 3, DEL: 3 },
  '4-5-1': { DEF: 4, MED: 5, DEL: 1 },
};

const APELLIDOS = [
  'Gómez', 'Fernández', 'Rodríguez', 'López', 'Martínez', 'Pérez', 'Sánchez', 'Romero', 'Díaz', 'Álvarez',
  'Torres', 'Ruiz', 'Ramírez', 'Flores', 'Benítez', 'Acosta', 'Medina', 'Herrera', 'Suárez', 'Aguirre',
  'Giménez', 'Molina', 'Silva', 'Castro', 'Rojas', 'Ortiz', 'Núñez', 'Luna', 'Cabrera', 'Ríos',
];

// Nombre determinista (no consume números aleatorios, así no altera los resultados del motor).
function nombreJugador(semilla: number, indice: number): string {
  return APELLIDOS[(semilla * 7 + indice * 11) % APELLIDOS.length];
}

export interface OpcionesEquipo {
  forma?: number; // forma inicial de todos los jugadores (por defecto 100)
  resistencia?: number; // nivel base de la stat resistencia (por defecto igual al nivel)
}

export function crearJugador(
  equipo: string,
  indice: number,
  posicion: Posicion,
  nivel: number,
  rng: Rng,
  semilla: number,
  opciones: OpcionesEquipo = {},
): Jugador {
  const base: Record<string, number> = {};
  for (const stat of NOMBRES_STATS) {
    const ruido = Math.round(rng() * 16 - 8);
    const sesgo = SESGOS[posicion][stat] ?? 0;
    const nivelBase = stat === 'resistencia' ? (opciones.resistencia ?? nivel) : nivel;
    base[stat] = Math.min(99, Math.max(1, nivelBase + sesgo + ruido));
  }
  return {
    id: `${equipo}-${indice + 1}`,
    nombre: nombreJugador(semilla, indice),
    posicion,
    forma: opciones.forma ?? 100,
    ...(base as Record<NombreStat, number>),
  };
}

// Genera un equipo demo de 11 titulares. Misma semilla = mismo plantel (útil para comparar estilos).
export function generarEquipo(
  nombre: string,
  nivel: number,
  formacion: Formacion,
  estilo: Estilo,
  semillaPlantel: number,
  opciones: OpcionesEquipo = {},
): Equipo {
  const rng = crearRng(semillaPlantel);
  const cant = CANTIDADES[formacion];
  const posiciones: Posicion[] = [
    'POR',
    ...Array<Posicion>(cant.DEF).fill('DEF'),
    ...Array<Posicion>(cant.MED).fill('MED'),
    ...Array<Posicion>(cant.DEL).fill('DEL'),
  ];
  const jugadores = posiciones.map((posicion, i) =>
    crearJugador(nombre, i, posicion, nivel, rng, semillaPlantel, opciones),
  );
  return { nombre, jugadores, formacion, estilo };
}

// Genera un plantel de 18 jugadores: 2 arqueros, 6 defensores, 6 mediocampistas y 4 delanteros.
export function generarPlantel(nombre: string, nivel: number, semilla: number): Jugador[] {
  const rng = crearRng(semilla);
  const posiciones: Posicion[] = [
    ...Array<Posicion>(2).fill('POR'),
    ...Array<Posicion>(6).fill('DEF'),
    ...Array<Posicion>(6).fill('MED'),
    ...Array<Posicion>(4).fill('DEL'),
  ];
  return posiciones.map((posicion, i) => crearJugador(nombre, i, posicion, nivel, rng, semilla));
}
