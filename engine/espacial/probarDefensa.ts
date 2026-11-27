import { generarEquipo } from '../equiposDemo';
import { celdasDeFormacion, slotsDeCeldas } from '../../src/formaciones';
import { avanzar, crearMundo, type EntradaEquipo } from './mundo';
import { DT } from './tipos';
declare const process: { argv: string[] };

// Uso: tsx engine/espacial/probarDefensa.ts [partidos]
// Mismo plantel; un equipo con marcaje/posicionamiento (y comando del arquero) altos vs el mismo con valores bajos.
const N = Number(process.argv[2] ?? 30);
const ent = (n: string, s: number, delta: number): EntradaEquipo => {
  const eq = generarEquipo(n, 65, '4-4-2', 'equilibrado', s);
  for (const j of eq.jugadores) {
    if (j.posicion === 'POR') j.comando = 65 + delta;
    else { j.marcaje = Math.max(1, Math.min(99, 65 + delta)); j.posicionamiento = Math.max(1, Math.min(99, 65 + delta)); }
  }
  return { equipo: eq, slots: slotsDeCeldas(celdasDeFormacion('4-4-2')) };
};
let pa = 0, ga = 0, gc = 0, fa = 0, fc = 0;
for (let k = 0; k < N; k++) {
  const aLocal = k % 2 === 0;
  const A = ent('A', 300 + k, 25), B = ent('B', 400 + k, -25);
  const m = aLocal ? crearMundo(A, B, 9000 + k) : crearMundo(B, A, 9000 + k);
  for (let p = 0; p < Math.round(5400 / DT); p++) avanzar(m);
  const x = aLocal ? m.marcador[0] : m.marcador[1];
  const y = aLocal ? m.marcador[1] : m.marcador[0];
  ga += x; gc += y; pa += x > y ? 1 : x === y ? 0.5 : 0;
}
console.log(`Marcaje/posicionamiento +25 vs -25 (${N} partidos): puntos ${(pa / N * 100).toFixed(0)}%, goles a favor ${(ga / N).toFixed(2)}, en contra ${(gc / N).toFixed(2)}`);
