// Prueba del sistema de potencial y entrenamiento: npm run probar:entrenamiento [temporadas]
declare const process: { argv: string[]; exit(codigo?: number): never };
import { crearRng } from './rng';
import { generarPlantel } from './equiposDemo';
import {
  autoasignarPlanes,
  contratarEntrenador,
  contratarScout,
  crearEstado,
  generarPotencial,
  statsEntrenables,
  DIAS_POR_TEMPORADA,
  pasarDia,
  rangoVisible,
  statsRedondeadas,
  type EstadoEntrenamiento,
  type NivelEntrenador,
} from './entrenamiento';
import { mejoresPuestos } from './valoracion';
import type { Jugador } from './tipos';

const TEMPORADAS = Number(process.argv[2] ?? 8);
let fallas = 0;
const chequear = (ok: boolean, msg: string) => {
  if (!ok) {
    fallas++;
    console.log('  FALLA:', msg);
  }
};
const media = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

function valorPuesto(j: Jugador, stats: Record<string, number>): number {
  return mejoresPuestos({ ...j, ...stats } as Jugador)[0].valor;
}

function correr(nombre: string, nivel: NivelEntrenador | null) {
  const plantel = generarPlantel('Prueba', 60, 777);
  let e: EstadoEntrenamiento = crearEstado(plantel, 99);
  if (nivel) {
    e = contratarEntrenador(e, nivel);
    e = contratarEntrenador(e, nivel);
    e = contratarEntrenador(e, nivel);
  }
  e = contratarScout(e, 2);
  console.log(`\n== ${nombre} ==`);
  const inicial = plantel.map((j) => valorPuesto(j, statsRedondeadas(e.jugadores[j.id])));
  for (let t = 1; t <= TEMPORADAS; t++) {
    e = autoasignarPlanes(e);
    for (let d = 0; d < DIAS_POR_TEMPORADA; d++) e = pasarDia(e);
    const jov = plantel.filter((j) => (j.edad ?? 99) <= 22); // jóvenes al empezar la prueba
    const vals = plantel.map((j) => valorPuesto(j, statsRedondeadas(e.jugadores[j.id])));
    const valsJov = jov.map((j) => valorPuesto(j, statsRedondeadas(e.jugadores[j.id])));
    const formas = Object.values(e.jugadores).map((j) => j.forma);
    console.log(
      `  Temporada ${t}: valoración media ${media(vals).toFixed(1)} (inicial ${media(inicial).toFixed(1)}) · jóvenes (≤22 al inicio) ${media(valsJov).toFixed(1)} · forma media ${media(formas).toFixed(0)}`,
    );
  }
  // Chequeos de integridad
  for (const j of Object.values(e.jugadores)) {
    for (const [s, p] of Object.entries(j.potencial)) {
      chequear(j.valor[s] <= p + 1e-6, `${j.id} ${s} superó su potencial`);
      const r = rangoVisible(j, s, 2);
      chequear(r.min <= p && p <= r.max, `${j.id} ${s}: el rango ${r.min}-${r.max} no contiene el potencial ${p}`);
    }
  }
}

// Distribución de talento y de stats en 99
// Jugadores "nuevos" (stats bajas, así el potencial depende solo del sorteo de talento): distribución pura.
const conteo: Record<string, number> = {};
const n99: Record<string, number[]> = {};
let total = 0;
const rngPrueba = crearRng(4242);
const claves = statsEntrenables('MED');
for (let i = 0; i < 5000; i++) {
  const valor: Record<string, number> = {};
  claves.forEach((k) => (valor[k] = 30));
  const g = generarPotencial(valor, 30, rngPrueba);
  conteo[g.talento] = (conteo[g.talento] ?? 0) + 1;
  total++;
  (n99[g.talento] ??= []).push(Object.values(g.potencial).filter((p) => p >= 99).length);
}
console.log('Talento sorteado (5000 jugadores nuevos):', Object.entries(conteo).map(([k, v]) => `${k} ${((v / total) * 100).toFixed(1)}%`).join(' · '));
for (const [k, v] of Object.entries(n99)) console.log(`  ${k}: promedio de stats con potencial 99 = ${media(v).toFixed(2)} · con 5+ en 99: ${v.filter((x) => x >= 5).length}`);
// Plantel de prueba (ya existente): el potencial nunca puede ser menor a las stats actuales, así que sus figuras salen con más 99.

correr('Sin entrenadores (nadie entrena)', null);
correr('3 entrenadores básicos', 'basico');
correr('3 entrenadores élite', 'elite');
console.log(fallas === 0 ? '\nTodo OK' : `\n${fallas} fallas`);
process.exit(fallas === 0 ? 0 : 1);
