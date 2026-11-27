import type { Slot } from '../../src/formaciones';
import { LARGO, ANCHO } from './tipos';

// Convierte un casillero de la cuadrícula de tácticas (porcentajes) a coordenadas del equipo en metros.
// u: metros desde el arco propio hacia el rival. v: metros desde la banda izquierda (vista del propio equipo).
const U_ARQUERO = 4;
const FILA_DEF = 0.1875; // profundidad de la fila 6 (defensa) en la cuadrícula
const FILA_DEL = 0.9375; // fila 0 (ataque)
const U_DEF = 30;
const U_DEL = 68;

export function baseDeSlot(slot: Slot, esArquero: boolean): { u: number; v: number } {
  if (esArquero) return { u: U_ARQUERO, v: ANCHO / 2 };
  const profundidad = 1 - slot.y / 100;
  const u = U_DEF + ((profundidad - FILA_DEF) / (FILA_DEL - FILA_DEF)) * (U_DEL - U_DEF);
  const v = 5 + ((slot.x / 100 - 0.0556) / 0.8889) * (ANCHO - 10);
  return { u: Math.min(LARGO - 12, Math.max(10, u)), v: Math.min(ANCHO - 3, Math.max(3, v)) };
}

// Coordenadas del equipo -> mundo. El visitante mira hacia -x, con la lateralidad espejada.
export function aMundo(equipo: 0 | 1, u: number, v: number): { x: number; y: number } {
  return equipo === 0 ? { x: u, y: v } : { x: LARGO - u, y: ANCHO - v };
}

export function aEquipo(equipo: 0 | 1, x: number, y: number): { u: number; v: number } {
  return equipo === 0 ? { u: x, v: y } : { u: LARGO - x, v: ANCHO - y };
}
