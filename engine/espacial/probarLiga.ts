import { generarEquipo } from '../equiposDemo';
import { simularPartidoEspacial } from './rapido';
declare const process: { argv: string[] };

// Uso: tsx engine/espacial/probarLiga.ts [jornadas]  — una liga de 8 equipos, todos contra todos a una vuelta
const J = Number(process.argv[2] ?? 1);
const niveles = [72, 68, 66, 64, 62, 60, 57, 54];
const equipos = niveles.map((n, i) => generarEquipo(`Eq${i + 1}(${n})`, n, '4-4-2', 'equilibrado', 900 + i));
const pts: number[] = niveles.map(() => 0);
const gf: number[] = niveles.map(() => 0);
const gc: number[] = niveles.map(() => 0);
let partidos = 0;
const t0 = Date.now();
for (let r = 0; r < J; r++) {
  for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) {
    const res = simularPartidoEspacial(equipos[a], equipos[b], r * 1000 + a * 10 + b);
    partidos++;
    gf[a] += res.golesLocal; gc[a] += res.golesVisitante; gf[b] += res.golesVisitante; gc[b] += res.golesLocal;
    if (res.golesLocal > res.golesVisitante) pts[a] += 3;
    else if (res.golesLocal < res.golesVisitante) pts[b] += 3;
    else { pts[a]++; pts[b]++; }
  }
}
const seg = (Date.now() - t0) / 1000;
console.log(`${partidos} partidos en ${seg.toFixed(1)} s (${((seg / partidos) * 1000).toFixed(0)} ms c/u)`);
const orden = equipos.map((e, i) => i).sort((x, y) => pts[y] - pts[x] || gf[y] - gc[y] - (gf[x] - gc[x]));
for (const i of orden) console.log(`${equipos[i].nombre.padEnd(10)} pts ${String(pts[i]).padStart(3)}  GF ${gf[i]}  GC ${gc[i]}`);
const mejor = orden[0];
if (J >= 4 && niveles[mejor] < 64) throw new Error('el campeón no debería ser de los más flojos');
