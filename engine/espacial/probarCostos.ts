import { generarEquipo } from '../equiposDemo';
import { celdasDeFormacion, slotsDeCeldas } from '../../src/formaciones';
import { avanzar, crearMundo } from './mundo';
import { barrasAExtra, type Barras } from './barras';
import { DT } from './tipos';
declare const process: { argv: string[]; exit(c?: number): never };

// Uso: tsx engine/espacial/probarCostos.ts [partidos]
// Ninguna instrucción en un extremo tiene que ser estrictamente mejor que en el otro:
// mide xG a favor y en contra del equipo con la instrucción puesta en +1, 0 y -1 en todos los jugadores a los que aplica.
const N = Number(process.argv[2] ?? 16);
const DEF = [1, 2, 3, 4], MED = [5, 6, 7, 8], DEL = [9, 10];
function medir(idxs: number[], b: Barras) {
  let xg = 0, xgRival = 0, goles = 0, golesRival = 0;
  for (let k = 0; k < N; k++) {
    const A = generarEquipo('A', 65, '4-4-2', 'equilibrado', 300 + k);
    const B = generarEquipo('B', 65, '4-4-2', 'equilibrado', 400 + k);
    const slots = slotsDeCeldas(celdasDeFormacion('4-4-2'));
    const ind = Array.from({ length: 11 }, (_, i) => (idxs.includes(i) ? barrasAExtra(b) : undefined));
    const m = crearMundo({ equipo: A, slots, individuales: ind }, { equipo: B, slots }, 8000 + k);
    for (let p = 0; p < Math.round(5400 / DT); p++) avanzar(m);
    xg += m.stats[0].xg / N; xgRival += m.stats[1].xg / N; goles += m.stats[0].goles / N; golesRival += m.stats[1].goles / N;
  }
  return { xg, xgRival, dif: xg - xgRival, goles, golesRival };
}
const f = (n: number) => n.toFixed(2);
function barrido(titulo: string, idxs: number[], clave: keyof Barras) {
  const r = [-1, 0, 1].map((v) => ({ v, ...medir(idxs, { [clave]: v } as Barras) }));
  console.log(`${titulo}: ` + r.map((x) => `${x.v > 0 ? '+' : ''}${x.v}: xG ${f(x.xg)} - ${f(x.xgRival)} = ${f(x.dif)}`).join(' | '));
}
barrido('Trabajo ofensivo (defensores)', DEF, 'trabajoOfensivo');
if (process.argv[3] === 'def') process.exit(0);
barrido('Trabajo defensivo (delanteros)', DEL, 'ataqueDefensa');
barrido('Trabajo defensivo (medios)', MED, 'ataqueDefensa');
barrido('Circulación (medios)', MED, 'circulacion');
barrido('Agresividad (defensores)', DEF, 'agresividad');
