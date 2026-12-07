import { generarEquipo } from '../equiposDemo';
import { BADGES, NIVELES_BADGE, claveBadge } from '../badges';
import { celdasDeFormacion, slotsDeCeldas } from '../../src/formaciones';
import { avanzar, crearMundo, type EntradaEquipo } from './mundo';
import { DT } from './tipos';
declare const process: { argv: string[] };

// Uso: tsx engine/espacial/probarBadges.ts [partidos]
// Para cada badge: el mismo plantel con el badge en todos los jugadores que tienen esas stats vs el plantel sin badges.
// Es una prueba de potencia (exagera: lo normal es 1-3 jugadores con badge); sirve para ver qué badge pesa más.
const N = Number(process.argv[2] ?? 30);
const ent = (n: string, s: number, badge: string | null): EntradaEquipo => {
  const eq = generarEquipo(n, 65, '4-4-2', 'equilibrado', s);
  if (badge) for (const j of eq.jugadores) j.badges = [badge];
  return { equipo: eq, slots: slotsDeCeldas(celdasDeFormacion('4-4-2')) };
};
console.log(`Badge en todo el equipo vs sin badges (${N} partidos)`);
for (const b of BADGES) for (const nivel of NIVELES_BADGE.filter((n) => b.niveles[n])) {
  let pts = 0, gf = 0, gc = 0;
  for (let k = 0; k < N; k++) {
    const aLocal = k % 2 === 0;
    const A = ent('A', 300 + k, claveBadge(b.id, nivel)), B = ent('B', 400 + k, null);
    const m = aLocal ? crearMundo(A, B, 9000 + k) : crearMundo(B, A, 9000 + k);
    for (let p = 0; p < Math.round(5400 / DT); p++) avanzar(m);
    const x = aLocal ? m.marcador[0] : m.marcador[1];
    const y = aLocal ? m.marcador[1] : m.marcador[0];
    gf += x; gc += y; pts += x > y ? 1 : x === y ? 0.5 : 0;
  }
  console.log(`${`${b.nombre} (${nivel})`.padEnd(40)} puntos ${(pts / N * 100).toFixed(0).padStart(3)}%  GF ${(gf / N).toFixed(2)}  GC ${(gc / N).toFixed(2)}`);
}
