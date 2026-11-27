import { generarEquipo } from '../equiposDemo';
import { celdasDeFormacion, slotsDeCeldas } from '../../src/formaciones';
import type { Estilo } from '../tipos';
import { avanzar, crearMundo, type EntradaEquipo } from './mundo';
import { DT, type Mundo } from './tipos';
declare const process: { argv: string[] };

// Uso: tsx engine/espacial/probarEstilos.ts [partidosPorEstilo]
const N = Number(process.argv[2] ?? 16);
const ESTILOS: Estilo[] = ['equilibrado', 'posesion', 'contragolpe', 'pelotazo'];
const ent = (n: string, e: Estilo, s: number): EntradaEquipo => ({ equipo: generarEquipo(n, 65, '4-4-2', e, s), slots: slotsDeCeldas(celdasDeFormacion('4-4-2')) });
const prom = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);

function jugar(a: Estilo, b: Estilo, k: number): Mundo {
  const m = crearMundo(ent('A', a, 300 + k), ent('B', b, 400 + k), 5000 + k);
  for (let p = 0; p < Math.round(5400 / DT); p++) avanzar(m);
  return m;
}

// Cada estilo (equipo A) contra equilibrado (equipo B)
const res: Record<string, Record<string, number>> = {};
for (const e of ESTILOS) {
  const acc: Record<string, number[]> = { pos: [], linea: [], altas: [], largos: [], gf: [], gc: [], xg: [], xgc: [], v: [], pasesOk: [] };
  for (let k = 0; k < N; k++) {
    const m = jugar(e, 'equilibrado', k);
    const [a, b] = m.stats;
    acc.pos.push((a.tPosesion / (a.tPosesion + b.tPosesion)) * 100);
    acc.linea.push(a.lineaSum / Math.max(1, a.lineaN));
    acc.altas.push(a.recupAltas);
    acc.largos.push((a.pasesLargos / Math.max(1, a.pases)) * 100);
    acc.gf.push(a.goles); acc.gc.push(b.goles); acc.xg.push(a.xg); acc.xgc.push(b.xg);
    acc.v.push(a.goles > b.goles ? 1 : a.goles === b.goles ? 0.5 : 0);
    acc.pasesOk.push((a.pasesOk / Math.max(1, a.pases)) * 100);
  }
  res[e] = Object.fromEntries(Object.entries(acc).map(([k, v]) => [k, prom(v)]));
}
console.log(`\nEstilo vs equilibrado (${N} partidos c/u, 65 vs 65)`);
console.log('estilo        posesión  línea(m)  rec.altas  %largos  precis.  GF   GC   xG   xGC  puntos%');
for (const e of ESTILOS) {
  const r = res[e];
  console.log(`${e.padEnd(13)} ${r.pos.toFixed(0).padStart(6)}%  ${r.linea.toFixed(1).padStart(7)}  ${r.altas.toFixed(1).padStart(8)}  ${r.largos.toFixed(0).padStart(6)}%  ${r.pasesOk.toFixed(0).padStart(5)}%  ${r.gf.toFixed(2)} ${r.gc.toFixed(2)} ${r.xg.toFixed(2)} ${r.xgc.toFixed(2)}  ${(r.v * 100).toFixed(0).padStart(5)}`);
}

let fallos = 0;
const ok = (c: boolean, msg: string) => { console.log(`${c ? '  OK ' : ' FALLA'} ${msg}`); if (!c) fallos++; };
const R = res;
console.log('\nDirecciones esperadas');
ok(R.posesion.pos > R.equilibrado.pos, `posesión: más pelota que equilibrado (${R.posesion.pos.toFixed(0)} vs ${R.equilibrado.pos.toFixed(0)})`);
ok(R.posesion.linea > R.contragolpe.linea + 2, `línea: posesión más adelantada que contragolpe (${R.posesion.linea.toFixed(1)} vs ${R.contragolpe.linea.toFixed(1)})`);
ok(R.posesion.altas > R.contragolpe.altas, `presión alta: posesión recupera más arriba que contragolpe (${R.posesion.altas.toFixed(1)} vs ${R.contragolpe.altas.toFixed(1)})`);
ok(R.pelotazo.largos > R.equilibrado.largos + 1, `pelotazo: más pases largos (${R.pelotazo.largos.toFixed(0)}% vs ${R.equilibrado.largos.toFixed(0)}%)`);
ok(R.posesion.largos < R.equilibrado.largos, `posesión: menos pases largos (${R.posesion.largos.toFixed(0)}% vs ${R.equilibrado.largos.toFixed(0)}%)`);
ok(R.posesion.pasesOk > R.pelotazo.pasesOk, `posesión pasa con más precisión que pelotazo`);

// Instrucciones sueltas: cada una cambia el partido en la dirección esperada
console.log('\nPerillas sueltas (equilibrado + una instrucción en +1 o -1)');
async function perilla(nombre: string, extra: Partial<import('./estilos').Instrucciones>, medir: (m: Mundo) => number) {
  const base: number[] = [], mod: number[] = [];
  for (let k = 0; k < N; k++) {
    const m0 = crearMundo(ent('A', 'equilibrado', 300 + k), ent('B', 'equilibrado', 400 + k), 7000 + k);
    const A = ent('A', 'equilibrado', 300 + k); A.instrucciones = extra;
    const m1 = crearMundo(A, ent('B', 'equilibrado', 400 + k), 7000 + k);
    for (let p = 0; p < Math.round(5400 / DT); p++) { avanzar(m0); avanzar(m1); }
    base.push(medir(m0)); mod.push(medir(m1));
  }
  return [prom(base), prom(mod)] as const;
}
const lin = (m: Mundo) => m.stats[0].lineaSum / Math.max(1, m.stats[0].lineaN);
const alt = (m: Mundo) => m.stats[0].recupAltas;
const lar = (m: Mundo) => (m.stats[0].pasesLargos / Math.max(1, m.stats[0].pases)) * 100;
const pasesN = (m: Mundo) => m.stats[0].pases;
const faltas = (m: Mundo) => m.stats[0].faltas;
(async () => {
  let [b, x] = await perilla('línea', { linea: 1 }, lin);
  ok(x > b + 3, `línea +1 sube la defensa: ${b.toFixed(1)} → ${x.toFixed(1)} m`);
  [b, x] = await perilla('presión', { presion: 1 }, alt);
  ok(x > b, `presión +1 recupera más arriba: ${b.toFixed(1)} → ${x.toFixed(1)}`);
  [b, x] = await perilla('presión faltas', { presion: 1 }, faltas);
  console.log(`  (info) faltas con presión +1: ${b.toFixed(1)} → ${x.toFixed(1)}`);
  [b, x] = await perilla('directo', { ataque: 1 }, lar);
  ok(x > b + 3, `ataque +1 (directo) más pases largos: ${b.toFixed(0)}% → ${x.toFixed(0)}%`);
  [b, x] = await perilla('corto', { ataque: -1 }, pasesN);
  console.log(`  (info) ataque -1 (posesión) pases en total: ${b.toFixed(0)} → ${x.toFixed(0)} (retiene más, pasa menos pero mejor)`);
  if (fallos > 0) throw new Error('hay fallos');
})();
