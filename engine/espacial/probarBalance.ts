import { generarEquipo } from '../equiposDemo';
import { celdasDeFormacion, slotsDeCeldas } from '../../src/formaciones';
import type { Estilo } from '../tipos';
import { avanzar, crearMundo, type EntradaEquipo } from './mundo';
import { DT } from './tipos';
declare const process: { argv: string[] };

// Uso: tsx engine/espacial/probarBalance.ts [partidosPorPar]
// Matriz estilo vs estilo (puntos % de la fila contra la columna, 65 vs 65). Meta: ningún estilo domina y cada uno tiene su presa.
const N = Number(process.argv[2] ?? 12);
const E: Estilo[] = ['equilibrado', 'posesion', 'contragolpe', 'pelotazo'];
const ent = (n: string, e: Estilo, s: number): EntradaEquipo => ({ equipo: generarEquipo(n, 65, '4-4-2', e, s), slots: slotsDeCeldas(celdasDeFormacion('4-4-2')) });

const pts: Record<string, Record<string, number>> = {};
const gd: Record<string, Record<string, number>> = {};
for (const a of E) { pts[a] = {}; gd[a] = {}; }
for (let i = 0; i < E.length; i++) for (let j = i; j < E.length; j++) {
  let pa = 0, pb = 0, dif = 0;
  for (let k = 0; k < N; k++) {
    // alternan local/visita para no premiar el orden
    const aLocal = k % 2 === 0;
    const m = crearMundo(ent('A', aLocal ? E[i] : E[j], 300 + k), ent('B', aLocal ? E[j] : E[i], 400 + k), 9000 + k);
    for (let p = 0; p < Math.round(5400 / DT); p++) avanzar(m);
    const ga = aLocal ? m.marcador[0] : m.marcador[1];
    const gb = aLocal ? m.marcador[1] : m.marcador[0];
    pa += ga > gb ? 1 : ga === gb ? 0.5 : 0;
    pb += gb > ga ? 1 : ga === gb ? 0.5 : 0;
    dif += ga - gb;
  }
  pts[E[i]][E[j]] = (pa / N) * 100; pts[E[j]][E[i]] = (pb / N) * 100;
  gd[E[i]][E[j]] = dif / N; gd[E[j]][E[i]] = -dif / N;
}
console.log(`\nPuntos % de la fila contra la columna (${N} partidos por par)`);
console.log(''.padEnd(13) + E.map((e) => e.padStart(12)).join('') + '      promedio');
for (const a of E) {
  const fila = E.map((b) => (a === b ? '-' : `${pts[a][b].toFixed(0)}% (${gd[a][b] >= 0 ? '+' : ''}${gd[a][b].toFixed(1)})`).padStart(12)).join('');
  const prom = E.filter((b) => b !== a).reduce((s, b) => s + pts[a][b], 0) / (E.length - 1);
  console.log(a.padEnd(13) + fila + `      ${prom.toFixed(0)}%`);
}
const proms = E.map((a) => E.filter((b) => b !== a).reduce((s, b) => s + pts[a][b], 0) / (E.length - 1));
const rango = Math.max(...proms) - Math.min(...proms);
console.log(`\nRango de promedios: ${rango.toFixed(0)} puntos % (meta: < 25)`);
