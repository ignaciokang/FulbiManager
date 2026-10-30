import type { Estilo, Formacion, Posicion } from '../engine/tipos';

export interface Slot {
  posicion: Posicion;
  x: number; // porcentaje horizontal en la cancha
  y: number; // porcentaje vertical (0 = arco rival, 100 = arco propio)
}

export const FORMACIONES: Formacion[] = ['4-4-2', '4-3-3', '4-5-1'];

export const ESTILOS: { valor: Estilo; etiqueta: string }[] = [
  { valor: 'equilibrado', etiqueta: 'Equilibrado' },
  { valor: 'posesion', etiqueta: 'Tener la pelota' },
  { valor: 'contragolpe', etiqueta: 'Contragolpe' },
  { valor: 'pelotazo', etiqueta: 'Pelotazo al 9' },
];

const CANTIDADES: Record<Formacion, [number, number, number]> = {
  '4-4-2': [4, 4, 2],
  '4-3-3': [4, 3, 3],
  '4-5-1': [4, 5, 1],
};

const distribuir = (n: number): number[] =>
  Array.from({ length: n }, (_, i) => (n === 1 ? 50 : 14 + (i * 72) / (n - 1)));

function linea(posicion: Posicion, cantidad: number, y: number): Slot[] {
  return distribuir(cantidad).map((x) => ({ posicion, x, y }));
}

export function slotsDeFormacion(f: Formacion): Slot[] {
  const [d, m, a] = CANTIDADES[f];
  return [...linea('POR', 1, 90), ...linea('DEF', d, 72), ...linea('MED', m, 46), ...linea('DEL', a, 20)];
}
