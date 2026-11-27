import type { Barras } from '../engine/espacial/barras';
import type { Estilo, Formacion, Posicion } from '../engine/tipos';

// La cancha es una cuadrícula: fila 0 = lado del arco rival, fila 7 = arquero.
export const COLUMNAS = 9;
export const FILAS_TOTAL = 8;
export const FILA_ARQUERO = 7;
// Zonas: ataque = filas 0-1, medio = 2-4, defensa = 5-6.
export const ZONAS = [
  { nombre: 'Ataque', desde: 0, hasta: 1, posicion: 'DEL' as Posicion },
  { nombre: 'Medio', desde: 2, hasta: 4, posicion: 'MED' as Posicion },
  { nombre: 'Defensa', desde: 5, hasta: 6, posicion: 'DEF' as Posicion },
  { nombre: 'Arquero', desde: 7, hasta: 7, posicion: 'POR' as Posicion },
];

export interface Celda {
  fila: number;
  col: number;
}

export interface Slot {
  posicion: Posicion; // sale de la fila donde está parado
  x: number; // porcentaje horizontal en la cancha
  y: number; // porcentaje vertical
}

export function posicionDeFila(fila: number): Posicion {
  return (ZONAS.find((z) => fila >= z.desde && fila <= z.hasta) ?? ZONAS[1]).posicion;
}

export function slotDeCelda(c: Celda): Slot {
  return {
    posicion: posicionDeFila(c.fila),
    x: ((c.col + 0.5) / COLUMNAS) * 100,
    y: ((c.fila + 0.5) / FILAS_TOTAL) * 100,
  };
}

export const mismaCelda = (a: Celda, b: Celda) => a.fila === b.fila && a.col === b.col;

export const FORMACIONES: Formacion[] = ['4-4-2', '4-3-3', '4-5-1', '4-2-3-1', '3-5-2', '3-4-3', '5-3-2', '5-4-1'];


// Presets: [posición, cantidad de jugadores, fila de la cuadrícula, columnas que ocupan]
// Las bandas son las columnas 0-1 (izquierda) y 7-8 (derecha); el resto es el centro.
const FILAS: Record<Formacion, [Posicion, number, number, number[]][]> = {
  '4-4-2': [['DEF', 4, 6, [1, 3, 5, 7]], ['MED', 4, 3, [1, 3, 5, 7]], ['DEL', 2, 0, [3, 5]]],
  '4-3-3': [['DEF', 4, 6, [1, 3, 5, 7]], ['MED', 3, 3, [2, 4, 6]], ['DEL', 3, 0, [1, 4, 7]]],
  '4-5-1': [['DEF', 4, 6, [1, 3, 5, 7]], ['MED', 5, 3, [0, 2, 4, 6, 8]], ['DEL', 1, 0, [4]]],
  '4-2-3-1': [['DEF', 4, 6, [1, 3, 5, 7]], ['MED', 2, 4, [3, 5]], ['MED', 3, 2, [1, 4, 7]], ['DEL', 1, 0, [4]]],
  '3-5-2': [['DEF', 3, 6, [2, 4, 6]], ['MED', 5, 3, [0, 2, 4, 6, 8]], ['DEL', 2, 0, [3, 5]]],
  '3-4-3': [['DEF', 3, 6, [2, 4, 6]], ['MED', 4, 3, [1, 3, 5, 7]], ['DEL', 3, 0, [1, 4, 7]]],
  '5-3-2': [['DEF', 5, 6, [0, 2, 4, 6, 8]], ['MED', 3, 3, [2, 4, 6]], ['DEL', 2, 0, [3, 5]]],
  '5-4-1': [['DEF', 5, 6, [0, 2, 4, 6, 8]], ['MED', 4, 3, [1, 3, 5, 7]], ['DEL', 1, 0, [4]]],
};

export function celdasDeFormacion(f: Formacion): Celda[] {
  const celdas: Celda[] = [{ fila: FILA_ARQUERO, col: 4 }];
  for (const [, , fila, cols] of FILAS[f]) {
    for (const col of cols) celdas.push({ fila, col });
  }
  return celdas;
}

export function slotsDeCeldas(celdas: Celda[]): Slot[] {
  return celdas.map(slotDeCelda);
}

// Si las celdas coinciden exactamente con un preset, lo devuelve.
export function presetDeCeldas(celdas: Celda[]): Formacion | null {
  const clave = (cs: Celda[]) =>
    cs
      .map((c) => `${c.fila}:${c.col}`)
      .sort()
      .join(',');
  const mia = clave(celdas);
  return FORMACIONES.find((f) => clave(celdasDeFormacion(f)) === mia) ?? null;
}

// Etiqueta "d-m-a" según cuántos jugadores hay en cada zona (sin contar al arquero).
export function etiquetaDeCeldas(celdas: Celda[]): string {
  const n = (p: Posicion) => celdas.filter((c) => posicionDeFila(c.fila) === p).length;
  return `${n('DEF')}-${n('MED')}-${n('DEL')}`;
}

// Instrucciones de cada puesto: rol principal (null = automático) y 2 flechas de movimiento.
export interface AjusteSlot {
  rol1: string | null;
  flechas: (string | null)[];
  barras?: Barras; // instrucciones individuales por familia de puesto (barras y triángulos)
}

export const ajusteVacio = (): AjusteSlot => ({ rol1: null, flechas: [null, null] });
export const ajustesVacios = (): AjusteSlot[] => Array.from({ length: 11 }, ajusteVacio);
