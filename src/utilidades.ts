import type { Jugador } from '../engine/tipos';
import type { Slot } from './formaciones';

// Puntaje simple para ordenar jugadores al alinear automáticamente.
export function calidad(j: Jugador): number {
  if (j.posicion === 'POR') return (j.reflejos + j.atajada + j.corteCentros) / 3 * 0.7 + j.salto * 0.3;
  const stats = [
    j.velocidad,
    j.resistencia,
    j.inteligencia,
    j.remate,
    j.cabezazo,
    j.gambeta,
    j.paseCorto,
    j.paseLargo,
    j.tecnica,
    j.barrida,
    j.anticipacion,
    j.fuerza,
    j.garra,
    j.marcaje,
    j.posicionamiento,
    j.agilidad,
    j.control,
    j.tiroLargo,
  ];
  return stats.reduce((a, b) => a + b, 0) / stats.length;
}

// Elige los mejores jugadores de cada posición para los slots de la formación.
export function autoAlinear(plantel: Jugador[], slots: Slot[]): (string | null)[] {
  const usados = new Set<string>();
  const ordenados = [...plantel].sort((a, b) => calidad(b) - calidad(a));
  return slots.map((slot) => {
    const elegido =
      ordenados.find((j) => !usados.has(j.id) && j.posicion === slot.posicion) ??
      ordenados.find((j) => !usados.has(j.id));
    if (!elegido) return null;
    usados.add(elegido.id);
    return elegido.id;
  });
}

// Escala de color v2: <30 gris, 30-65 blanco, 65-80 verde, 80-90 amarillo, 90-95 naranja, 95+ rojo.
export function colorValor(v: number): string {
  if (v < 30) return '#8a8f98'; // gris
  if (v < 65) return '#f2f2f2'; // blanco
  if (v < 80) return '#3ddc84'; // verde
  if (v < 90) return '#ffd23f'; // amarillo
  if (v < 95) return '#ff9f1c'; // naranja
  return '#ff4d4d'; // rojo
}

// Escala de color para la forma física de 0 a 100: 0 = rojo, 100 = verde.
export function colorForma(v: number): string {
  const t = Math.min(1, Math.max(0, v / 100));
  const hue = Math.round(t * 135);
  return `hsl(${hue}, 70%, 52%)`;
}
