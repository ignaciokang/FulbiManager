import { generarEquipo } from '../equiposDemo';
import { celdasDeFormacion, slotsDeCeldas } from '../../src/formaciones';
import { avanzar, crearMundo } from './mundo';
import { barrasAExtra } from './barras';
import { DT } from './tipos';
declare const process: { argv: string[] };

// Uso: tsx engine/espacial/probarArquero.ts [partidos]
// Centros del arquero: Puños (+1) despeja más y se le cae menos que Atrapa (-1), que se queda con más pelotas.
const N = Number(process.argv[2] ?? 12);
function medir(b: Parameters<typeof barrasAExtra>[0]) {
  const r = { centros: 0, atrapa: 0, punos: 0, cae: 0, golesRival: 0 };
  for (let k = 0; k < N; k++) {
    const A = generarEquipo('A', 65, '4-4-2', 'equilibrado', 300 + k);
    const B = generarEquipo('B', 65, '4-4-2', 'equilibrado', 400 + k);
    const slots = slotsDeCeldas(celdasDeFormacion('4-4-2'));
    const ind = Array.from({ length: 11 }, (_, i) => (i === 0 ? barrasAExtra(b) : undefined));
    const m = crearMundo({ equipo: A, slots }, { equipo: B, slots, individuales: ind }, 8000 + k);
    for (let p = 0; p < Math.round(5400 / DT); p++) avanzar(m);
    r.centros += (m.diag['gk_centro'] ?? 0) / N;
    r.atrapa += (m.diag['gk_atrapa'] ?? 0) / N;
    r.punos += (m.diag['gk_punos'] ?? 0) / N;
    r.cae += (m.diag['gk_cae'] ?? 0) / N;
    r.golesRival += m.stats[0].goles / N;
  }
  return r;
}
const f = (n: number) => n.toFixed(1);
const A = medir({ centrosArq: -1 });
const P = medir({ centrosArq: 1 });
const N0 = medir({});
console.log(`Atrapa : centros ${f(A.centros)} atrapa ${f(A.atrapa)} puños ${f(A.punos)} se cae ${f(A.cae)} goles rival ${f(A.golesRival)}`);
console.log(`Neutro : centros ${f(N0.centros)} atrapa ${f(N0.atrapa)} puños ${f(N0.punos)} se cae ${f(N0.cae)} goles rival ${f(N0.golesRival)}`);
console.log(`Puños  : centros ${f(P.centros)} atrapa ${f(P.atrapa)} puños ${f(P.punos)} se cae ${f(P.cae)} goles rival ${f(P.golesRival)}`);
const ok = P.punos > A.punos && A.atrapa > P.atrapa;
console.log(`${ok ? '  OK ' : ' FALLA'} Puños despeja más y Atrapa se queda con más pelotas`);
if (!ok) throw new Error('fallo');
