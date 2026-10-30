import type { Jugador } from '../engine/tipos';
import type { Slot } from './formaciones';

// Puntaje simple para ordenar jugadores al alinear automáticamente.
export function calidad(j: Jugador): number {
  if (j.posicion === 'POR') return j.reflejos * 0.7 + j.juegoAereo * 0.3;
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

// Escala de color para stats de 0 a 99: 30 o menos = rojo, 90 o más = verde.
export function colorValor(v: number): string {
  const t = Math.min(1, Math.max(0, (v - 30) / 60));
  const hue = Math.round(t * 135);
  return `hsl(${hue}, 70%, 58%)`;
}

// Escala de color para la forma física de 0 a 100: 0 = rojo, 100 = verde.
export function colorForma(v: number): string {
  const t = Math.min(1, Math.max(0, v / 100));
  const hue = Math.round(t * 135);
  return `hsl(${hue}, 70%, 52%)`;
}
