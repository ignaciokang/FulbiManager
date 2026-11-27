import { generarEquipo } from '../equiposDemo';
import { celdasDeFormacion, slotsDeCeldas } from '../../src/formaciones';
import { avanzar, crearMundo } from './mundo';
import { barrasAExtra, type Barras } from './barras';
import { DT } from './tipos';
declare const process: { argv: string[] };

// Uso: tsx engine/espacial/probarSaque.ts [partidos]
// Saques largos del arquero: Llovidos busca al que gana por arriba, Directos al que la pide al pie.
const N = Number(process.argv[2] ?? 14);
function medir(b: Barras, delanteros: Barras) {
  let aereas = 0, pie = 0, largos = 0, aDel = 0;
  for (let k = 0; k < N; k++) {
    const A = generarEquipo('A', 65, '4-4-2', 'equilibrado', 300 + k);
    const B = generarEquipo('B', 65, '4-4-2', 'equilibrado', 400 + k);
    const slots = slotsDeCeldas(celdasDeFormacion('4-4-2'));
    const ind = Array.from({ length: 11 }, (_, i) => (i === 0 ? barrasAExtra(b) : i >= 9 ? barrasAExtra(delanteros) : undefined));
    const m = crearMundo({ equipo: A, slots, individuales: ind }, { equipo: B, slots }, 8000 + k);
    for (let p = 0; p < Math.round(5400 / DT); p++) avanzar(m);
    largos += (m.diag['gk_largo_n_0'] ?? 0) / N;
    aDel += (m.diag['gk_largo_del_0'] ?? 0) / N;
    for (const i of [9, 10]) {
      aereas += m.jug[i].est.recAereas / N;
      pie += m.jug[i].est.pases / N; // pases dados como proxy de tenerla controlada
    }
  }
  return { aereas, pie, largos, aDel, pct: (aDel / Math.max(0.01, largos)) * 100 };
}
const f = (n: number) => n.toFixed(1);
// Un delantero aéreo (recepción aérea) y otro al pie: el saque llovido debe caerle más al aéreo
const DEL: Barras = { recepcionBajaAerea: 1 };
const ll = medir({ salida: -1, saqueLargo: -1 }, DEL);
const di = medir({ salida: -1, saqueLargo: 1 }, DEL);
console.log(`Llovidos: saques largos ${f(ll.largos)}, a delanteros aéreos ${f(ll.pct)}%, recepciones aéreas ${f(ll.aereas)}; Directos: ${f(di.largos)}, ${f(di.pct)}%, ${f(di.aereas)}`);
const ok = ll.pct > di.pct;
console.log(`${ok ? '  OK ' : ' FALLA'} Llovidos: más saques a los delanteros aéreos que Directos`);
if (!ok) throw new Error('fallo');
