import { crearRng } from './rng';
import type { Rng } from './rng';
import { NOMBRES_STATS, statsDe } from './tipos';
import type { Equipo, Estilo, Formacion, Jugador, NombreStat, Posicion } from './tipos';
import { mejoresPuestos } from './valoracion';

const SESGOS: Record<Posicion, Partial<Record<NombreStat, number>>> = {
  POR: { salto: 12, agilidad: 8, velocidad: -10, reflejos: 15, atajada: 14, corteCentros: 6, atajapenales: 5, juegoConPies: -8, achique: 3, comando: 0 },
  DEF: {
    barrida: 10,
    marcaje: 9,
    posicionamiento: 6,
    tiroLargo: -12,
    anticipacion: 8,
    fuerza: 8,
    garra: 5,
    remate: -15,
    gambeta: -10,
    salto: 6,
  },
  MED: {
    paseCorto: 8,
    control: 6,
    tiroLargo: 2,
    marcaje: -3,
    paseLargo: 6,
    tecnica: 6,
    inteligencia: 6,
    barrida: -5,
  },
  DEL: {
    remate: 12,
    marcaje: -14,
    agilidad: 7,
    velocidad: 8,
    gambeta: 8,
    cabezazo: 6,
    barrida: -15,
    salto: 4,
  },
};

const CANTIDADES: Record<Formacion, { DEF: number; MED: number; DEL: number }> = {
  '4-4-2': { DEF: 4, MED: 4, DEL: 2 },
  '4-3-3': { DEF: 4, MED: 3, DEL: 3 },
  '4-5-1': { DEF: 4, MED: 5, DEL: 1 },
  '3-5-2': { DEF: 3, MED: 5, DEL: 2 },
  '3-4-3': { DEF: 3, MED: 4, DEL: 3 },
  '5-3-2': { DEF: 5, MED: 3, DEL: 2 },
  '5-4-1': { DEF: 5, MED: 4, DEL: 1 },
  '4-2-3-1': { DEF: 4, MED: 5, DEL: 1 },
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
  estrellas?: boolean; // 3 jugadores de media ~80 y uno de ~90, al azar (para probar equipos con figuras)
}

// Sube a 4 jugadores al azar (3 de media ~80 y 1 de ~90) corriendo todas sus stats por igual.
// Usa su propio generador: los jugadores base salen igual con o sin estrellas.
export function agregarEstrellas(jugadores: Jugador[], semilla: number): Jugador[] {
  const rng = crearRng(semilla * 31 + 7);
  const idx = jugadores.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const k = Math.floor(rng() * (i + 1));
    [idx[i], idx[k]] = [idx[k], idx[i]];
  }
  const objetivos = [90 + (rng() * 4 - 2), 80 + (rng() * 4 - 2), 80 + (rng() * 4 - 2), 80 + (rng() * 4 - 2)];
  const res = [...jugadores];
  objetivos.forEach((meta, n) => {
    const j = res[idx[n]];
    const propias = statsDe(j.posicion);
    const media = propias.reduce((a, s) => a + j[s], 0) / propias.length;
    const sube = Math.round(meta - media);
    const nuevo = { ...j };
    for (const s of propias) nuevo[s] = Math.min(99, Math.max(1, j[s] + sube));
    res[idx[n]] = nuevo;
  });
  return res;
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
  const propias = statsDe(posicion);
  for (const stat of NOMBRES_STATS) {
    if (!propias.includes(stat)) {
      base[stat] = 0;
      continue;
    }
    const ruido = Math.round(rng() * 16 - 8);
    const sesgo = SESGOS[posicion][stat] ?? 0;
    const nivelBase = stat === 'resistencia' ? (opciones.resistencia ?? nivel) : nivel;
    base[stat] = Math.min(99, Math.max(1, nivelBase + sesgo + ruido));
  }
  // Pie hábil, pierna inhábil (0-5 estrellas) y altura: con su propio generador para no mover el resto del plantel
  const r2 = crearRng(semilla * 7919 + indice * 104729 + 13);
  const estrellas = [0, 1, 1, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5][Math.floor(r2() * 14)];
  const mediaAltura = posicion === 'POR' ? 188 : posicion === 'DEF' ? 182 : posicion === 'MED' ? 176 : 179;
  const altura = Math.max(160, Math.min(203, Math.round(mediaAltura + (r2() + r2() + r2() - 1.5) * 9)));
  return {
    id: `${equipo}-${indice + 1}`,
    pieHabil: r2() < 0.75 ? 'D' : 'I',
    piernaInhabil: estrellas,
    altura,
    nombre: nombreJugador(semilla, indice),
    caraSeed: semilla * 1000 + indice,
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
  let jugadores = posiciones.map((posicion, i) =>
    crearJugador(nombre, i, posicion, nivel, rng, semillaPlantel, opciones),
  );
  if (opciones.estrellas) jugadores = agregarEstrellas(jugadores, semillaPlantel);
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
  return agregarContratos(
    agregarEstrellas(
      posiciones.map((posicion, i) => crearJugador(nombre, i, posicion, nivel, rng, semilla)),
      semilla,
    ),
    semilla,
  );
}

// Dorsal, edad, sueldo y contrato (datos de relleno hasta que haya mercado y contratos reales).
// Usa su propio generador para no alterar las stats ya generadas.
const DORSALES: Record<Posicion, number[]> = {
  POR: [1, 12],
  DEF: [2, 3, 4, 5, 13, 14],
  MED: [6, 8, 10, 7, 15, 16],
  DEL: [9, 11, 17, 18],
};
function agregarContratos(plantel: Jugador[], semilla: number): Jugador[] {
  const rng = crearRng(semilla * 6151 + 29);
  const usados: Record<string, number> = {};
  return plantel.map((j) => {
    const k = usados[j.posicion] ?? 0;
    usados[j.posicion] = k + 1;
    const dorsal = DORSALES[j.posicion][k % DORSALES[j.posicion].length] + (k >= DORSALES[j.posicion].length ? 20 : 0);
    const valor = mejoresPuestos(j)[0].valor;
    const edad = 18 + Math.floor(rng() * 19);
    const sueldo = Math.max(1500, Math.round((2500 + Math.max(0, valor - 45) ** 2 * 40 + rng() * 4000) / 100) * 100);
    const meses = 6 + Math.floor(rng() * 42); // 6 a 47 meses desde la fecha inicial (julio de 2026)
    const total = 2026 * 12 + 6 + meses;
    const anio = Math.floor((total - 1) / 12);
    const mes = total - anio * 12;
    return { ...j, dorsal, edad, sueldo, contratoHasta: `${anio}-${String(mes).padStart(2, '0')}` };
  });
}
