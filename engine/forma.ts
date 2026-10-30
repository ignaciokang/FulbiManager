import type { Equipo, Jugador } from './tipos';

// Con energía 100 el jugador rinde al 100%; con energía 0 rinde al 70%.
export function factorRendimiento(energia: number): number {
  const e = Math.min(100, Math.max(0, energia));
  return 0.7 + 0.3 * (e / 100);
}

// Puntos de forma que gasta un jugador en un partido completo.
// Depende de la resistencia: 60 gasta ~28, 90 gasta ~16, 30 gasta ~40. Mínimo 8. Los arqueros gastan la mitad.
export function consumoTotalPartido(j: Jugador): number {
  const base = Math.max(8, 40 * (1.3 - j.resistencia / 100));
  return j.posicion === 'POR' ? base * 0.5 : base;
}

// Recuperación exponencial hacia 100. Cuanto más cansado, más rápido recupera al principio.
// El multiplicador es el enganche para futuras miniacciones (fisio, masajes): multiplican las horas efectivas de descanso.
export function recuperarForma(forma: number, horas: number, multiplicador = 1): number {
  const tau = 12;
  const brecha = 100 - forma;
  const recuperado = brecha * (1 - Math.exp(-(horas * multiplicador) / tau));
  return Math.min(100, forma + recuperado);
}

// Devuelve una copia del equipo con las formas indicadas (id de jugador -> forma).
export function conFormas(eq: Equipo, formas: Record<string, number>): Equipo {
  return {
    ...eq,
    jugadores: eq.jugadores.map((j) => ({ ...j, forma: formas[j.id] ?? j.forma })),
  };
}
