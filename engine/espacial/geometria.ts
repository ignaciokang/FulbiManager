import type { Rng } from '../rng';
import { ANCHO, LARGO, MEDIO_ARCO, type Vec } from './tipos';

export const dist = (a: Vec, b: Vec) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
export const limitar = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const sigmoide = (x: number) => 1 / (1 + Math.exp(-x));

// Distribución normal (Box-Muller) con el generador del partido
export function gauss(rng: Rng): number {
  const u = Math.max(1e-9, rng());
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export const xArcoRival = (eq: 0 | 1) => (eq === 0 ? LARGO : 0);
export const xArcoPropio = (eq: 0 | 1) => (eq === 0 ? 0 : LARGO);

// Distancia de un punto a un segmento; t = qué parte del segmento (0..1) es la más cercana
export function distSegmento(p: Vec, a: Vec, b: Vec): { d: number; t: number; x: number; y: number } {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const l2 = abx * abx + aby * aby;
  let t = l2 > 1e-9 ? ((p.x - a.x) * abx + (p.y - a.y) * aby) / l2 : 0;
  t = limitar(t, 0, 1);
  const x = a.x + abx * t;
  const y = a.y + aby * t;
  return { d: Math.sqrt((p.x - x) ** 2 + (p.y - y) ** 2), t, x, y };
}

// Ángulo (radianes) con el que se ve el arco rival desde un punto
export function anguloArco(eq: 0 | 1, x: number, y: number): number {
  const gx = xArcoRival(eq);
  const ax = gx - x;
  const y1 = ANCHO / 2 - MEDIO_ARCO - y;
  const y2 = ANCHO / 2 + MEDIO_ARCO - y;
  const n1 = Math.sqrt((ax) ** 2 + (y1) ** 2);
  const n2 = Math.sqrt((ax) ** 2 + (y2) ** 2);
  if (n1 < 1e-6 || n2 < 1e-6) return Math.PI;
  return Math.acos(limitar((ax * ax + y1 * y2) / (n1 * n2), -1, 1));
}

// Tiempo que tarda una pelota en recorrer s metros con velocidad inicial v0 y desaceleración a
export function tiempoBola(v0: number, a: number, s: number): number {
  if (s <= 0) return 0;
  if (a <= 0) return s / Math.max(v0, 0.1);
  const disc = v0 * v0 - 2 * a * s;
  if (disc < 0) return Infinity;
  return (v0 - Math.sqrt(disc)) / a;
}

export const ROZAMIENTO = 1.8; // m/s² que frena una pelota rodando
