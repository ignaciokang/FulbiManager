import { generarEquipo } from '../equiposDemo';
import { celdasDeFormacion, slotsDeCeldas } from '../../src/formaciones';
import { avanzar, crearMundo } from './mundo';
import { DT } from './tipos';
import { factorPierna } from './evaluar';
declare const process: { argv: string[] };

// Uso: tsx engine/espacial/probarFisico.ts [partidos]
// Altura: solo juego aéreo. Pierna inhábil: más estrellas = más precisión de pase y remate.
const N = Number(process.argv[2] ?? 10);
function medir(mod: { altura?: number; estrellas?: number }) {
  let gana = 0, pierde = 0, cab = 0, pasesOk = 0, conv = 0, remates = 0, paseTot = 0, goles = 0, golesRival = 0;
  for (let k = 0; k < N; k++) {
    const A = generarEquipo('A', 65, '4-4-2', 'equilibrado', 300 + k);
    const B = generarEquipo('B', 65, '4-4-2', 'equilibrado', 400 + k);
    A.jugadores = A.jugadores.map((j) => ({ ...j, altura: mod.altura ?? j.altura, piernaInhabil: mod.estrellas ?? j.piernaInhabil }));
    B.jugadores = B.jugadores.map((j) => ({ ...j, altura: 178, piernaInhabil: 3 }));
    const slots = slotsDeCeldas(celdasDeFormacion('4-4-2'));
    const m = crearMundo({ equipo: A, slots }, { equipo: B, slots }, 8000 + k);
    for (let p = 0; p < Math.round(5400 / DT); p++) avanzar(m);
    gana += (m.diag['aereo_gana_propio'] ?? 0) / N; // (se cuenta para ambos; la diferencia se ve en el balance con el rival)
    pierde += (m.diag['aereo_gana_rival'] ?? 0) / N;
    cab += (m.diag['cabezazos'] ?? 0) / N;
    pasesOk += m.stats[0].pasesOk / N;
    paseTot += m.stats[0].pases / N;
    remates += m.stats[0].remates / N;
    goles += m.stats[0].goles / N;
    golesRival += m.stats[1].goles / N;
    conv += m.stats[0].xg / N;
  }
  return { gana, pierde, cab, pct: (pasesOk / paseTot) * 100, remates, xg: conv, goles, golesRival };
}
const f = (n: number) => n.toFixed(1);
let fallos = 0;
const alto = medir({ altura: 192 }), bajo = medir({ altura: 166 });
const okA = alto.gana > bajo.gana;
console.log(`${okA ? '  OK ' : ' FALLA'} Altura: duelos aéreos ganados (propio) alto ${f(alto.gana)} vs bajo ${f(bajo.gana)}; (rival) ${f(alto.pierde)} vs ${f(bajo.pierde)}`);
if (!okA) fallos++;
const cinco = medir({ estrellas: 5 }), cero = medir({ estrellas: 0 });
const okP = cinco.pct > cero.pct;
console.log(`${okP ? '  OK ' : ' FALLA'} Pierna inhábil: precisión de pase 5★ ${f(cinco.pct)}% vs 0★ ${f(cero.pct)}%; xG ${f(cinco.xg)} vs ${f(cero.xg)}`);
if (!okP) fallos++;
// Pie hábil por carril (chequeo directo del factor; en partido el efecto es chico y se pierde en el ruido)
{
  const slots = slotsDeCeldas(celdasDeFormacion('4-4-2'));
  const A = generarEquipo('A', 65, '4-4-2', 'equilibrado', 300);
  const B = generarEquipo('B', 65, '4-4-2', 'equilibrado', 400);
  const factor = (idx: number, pie: 'I' | 'D', estrellas: number, badge?: string) => {
    const eq = { ...A, jugadores: A.jugadores.map((j, i) => (i === idx ? { ...j, pieHabil: pie, piernaInhabil: estrellas, badges: badge ? [badge] : undefined } : j)) };
    const m = crearMundo({ equipo: eq, slots }, { equipo: B, slots }, 1);
    return factorPierna(m.jug[idx]);
  };
  // idx 1 = lateral izquierdo, idx 4 = lateral derecho
  const zurdoIzq = factor(1, 'I', 0), zurdoDer = factor(4, 'I', 0), diestroDer = factor(4, 'D', 0), diestroIzq = factor(1, 'D', 0);
  const cambiado = factor(4, 'I', 0, 'piernaCambiada'), ambas = factor(4, 'I', 0, 'ambasBandas'), ambidiestro = factor(4, 'I', 5);
  const okC = zurdoIzq > zurdoDer && diestroDer > diestroIzq && cambiado > zurdoDer && ambas > zurdoDer && ambidiestro >= 1;
  console.log(`${okC ? '  OK ' : ' FALLA'} Carril (0★): zurdo izq ${f(zurdoIzq * 100)} / der ${f(zurdoDer * 100)}; diestro der ${f(diestroDer * 100)} / izq ${f(diestroIzq * 100)}; zurdo por derecha con Pierna cambiada ${f(cambiado * 100)}, con Ambas bandas ${f(ambas * 100)}; ambidiestro (5★) ${f(ambidiestro * 100)}`);
  if (!okC) fallos++;
}
if (fallos) throw new Error(`hay ${fallos} fallos`);
