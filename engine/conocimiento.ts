import type { Jugador, Posicion } from './tipos';

// El conocimiento de un jugador se mide por "puesto": zona de la cancha (DEF, MED, DEL) + lado (I, C, D).
// El arquero tiene un único puesto: 'POR'.
export type Lado = 'I' | 'C' | 'D';
export const LADOS: Lado[] = ['I', 'C', 'D'];
export const ZONAS_CAMPO: Exclude<Posicion, 'POR'>[] = ['DEF', 'MED', 'DEL'];

// Cuánto rinde de menos un jugador que no conoce nada el puesto (0.4 = rinde 40% menos, o sea al 60%).
export const PENALIZACION_MAX = 0.4;

export function ladoDeCol(col: number, columnas = 9): Lado {
  // Bandas: dos columnas de cada lado; el resto es el centro
  return col < 2 ? 'I' : col > columnas - 3 ? 'D' : 'C';
}

// El mediocampo central se parte según la fila de la cuadrícula donde juega: fila 4 (la de atrás) = MCD 'MED-CD',
// fila 3 = MC 'MED-C' y fila 2 (la de adelante) = MCO 'MED-CO'. Sin fila, o en las bandas, vale el puesto de siempre.
export function puestoId(zona: Posicion, lado: Lado, fila?: number): string {
  if (zona === 'POR') return 'POR';
  if (zona === 'MED' && lado === 'C' && fila !== undefined) {
    if (fila >= 4) return 'MED-CD';
    if (fila <= 2) return 'MED-CO';
  }
  return `${zona}-${lado}`;
}

// Lado (I, C o D) de un puesto, aunque sea 'MED-CD' o 'MED-CO'
export const ladoDePuesto = (id: string): Lado => (id.split('-')[1]?.[0] ?? 'C') as Lado;

// Todos los puestos de campo donde se mide el conocimiento
export const PUESTOS_CAMPO: string[] = [...ZONAS_CAMPO.flatMap((z) => LADOS.map((l) => `${z}-${l}`)), 'MED-CD', 'MED-CO'];
const ORDEN_CENTRO: Record<string, number> = { 'MED-CD': -1, 'MED-C': 0, 'MED-CO': 1 }; // para medir cercanía dentro del mediocampo central

// Valor guardado del puesto; si nunca se guardó nada, vale 100 en la zona natural y 0 en el resto.
function base(j: Pick<Jugador, 'posicion' | 'posicionNatural' | 'conocimiento'>, id: string, zona: Posicion): number {
  const guardado = j.conocimiento?.[id];
  if (guardado !== undefined) return guardado;
  return (j.posicionNatural ?? j.posicion) === zona ? 100 : 0;
}

// Cuánto de la experiencia en un puesto "se contagia" a otro puesto cercano.
function peso(dz: number, dl: number): number {
  if (dz === 0) return dl === 0 ? 1 : 0.6; // mismo sector, otro lado: sirve bastante
  if (dz === 1) return dl === 0 ? 0.4 : 0.25; // una zona más adelante o atrás
  return 0.1;
}

// Conocimiento efectivo (0-100) del jugador en un puesto, contando lo que aprovecha de puestos parecidos.
export function conocimientoEn(
  j: Pick<Jugador, 'posicion' | 'posicionNatural' | 'conocimiento'>,
  puesto: string,
): number {
  if (puesto === 'POR') return base(j, 'POR', 'POR');
  const [zonaP] = puesto.split('-') as [Exclude<Posicion, 'POR'>];
  const ladoP = ladoDePuesto(puesto);
  let mejor = 0;
  for (const id of PUESTOS_CAMPO) {
    const z = id.split('-')[0] as Exclude<Posicion, 'POR'>;
    const dz = Math.abs(ZONAS_CAMPO.indexOf(z) - ZONAS_CAMPO.indexOf(zonaP));
    const dl = Math.abs(LADOS.indexOf(ladoDePuesto(id)) - LADOS.indexOf(ladoP));
    let p = peso(dz, dl);
    // Dentro del mediocampo central: MCD, MC y MCO se parecen mucho (el contiguo sirve al 85 %, MCD↔MCO al 70 %)
    if (id !== puesto && dz === 0 && dl === 0) p = ORDEN_CENTRO[id] !== undefined && ORDEN_CENTRO[puesto] !== undefined ? (Math.abs(ORDEN_CENTRO[id] - ORDEN_CENTRO[puesto]) === 1 ? 0.85 : 0.7) : p;
    const valor = base(j, id, z) * p;
    if (valor > mejor) mejor = valor;
  }
  return Math.min(100, mejor);
}

// Multiplicador de rendimiento por conocer (o no) el puesto donde juega.
export function factorPuesto(j: Jugador): number {
  if (!j.puesto) return 1;
  return 1 - PENALIZACION_MAX * (1 - conocimientoEn(j, j.puesto) / 100);
}

// Devuelve el conocimiento actualizado después de jugar en un puesto (cada vez cuesta más subir).
export function sumarExperiencia(j: Jugador, puesto: string, partidos = 1): Record<string, number> {
  const zona: Posicion = puesto === 'POR' ? 'POR' : (puesto.split('-')[0] as Posicion);
  let valor = base(j, puesto, zona);
  for (let i = 0; i < partidos; i++) valor = Math.min(100, valor + 1 + (100 - valor) * 0.08);
  return { ...(j.conocimiento ?? {}), [puesto]: Math.round(valor * 10) / 10 };
}
