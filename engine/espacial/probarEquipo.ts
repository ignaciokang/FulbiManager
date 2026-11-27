import { generarEquipo } from '../equiposDemo';
import { celdasDeFormacion, slotsDeCeldas } from '../../src/formaciones';
import { avanzar, crearMundo } from './mundo';
import type { Instrucciones } from './estilos';
import { DT } from './tipos';
declare const process: { argv: string[]; exit(c?: number): never };

// Uso: tsx engine/espacial/probarEquipo.ts [partidos] [filtro]
// Cada slider de equipo, en un extremo vs el otro, tiene que mover las métricas esperadas.
const N = Number(process.argv[2] ?? 8);
const SOLO = process.argv[3];
type M = Record<string, number>;
const cache = new Map<string, M>();
function medir(aj: Partial<Instrucciones>): M {
  const clave = JSON.stringify(aj);
  const hit = cache.get(clave);
  if (hit) return hit;
  const acc: M = {};
  const sum = (k: string, v: number) => (acc[k] = (acc[k] ?? 0) + v / N);
  for (let k = 0; k < N; k++) {
    const A = generarEquipo('A', 65, '4-4-2', 'equilibrado', 300 + k);
    const B = generarEquipo('B', 65, '4-4-2', 'equilibrado', 400 + k);
    const slots = slotsDeCeldas(celdasDeFormacion('4-4-2'));
    const m = crearMundo({ equipo: A, slots, instrucciones: aj }, { equipo: B, slots }, 8000 + k);
    for (let p = 0; p < Math.round(5400 / DT); p++) avanzar(m);
    const s = m.stats[0];
    const r = m.stats[1];
    sum('linea', s.lineaN ? s.lineaSum / s.lineaN : 0);
    sum('recupAltas', s.recupAltas);
    sum('faltas', s.faltas);
    sum('pases', s.pases);
    sum('pasesLargosPct', s.pases ? (s.pasesLargos / s.pases) * 100 : 0);
    sum('posesion', (s.tPosesion / Math.max(1, s.tPosesion + r.tPosesion)) * 100);
    sum('remates', s.remates);
    sum('rematesRival', r.remates);
    sum('fueras', r.fuerasDeJuego);
    sum('pasesAtrasPct', s.pases ? (s.pasesAtras / s.pases) * 100 : 0);
    sum('pasesOkPct', s.pases ? (s.pasesOk / s.pases) * 100 : 0);
    sum('tercioRival', (s.tercios[2] / Math.max(1, s.tercios[0] + s.tercios[1] + s.tercios[2])) * 100);
    sum('contraRemates', m.diag['contra_remates_0'] ?? 0);
    sum('contraPct', ((m.diag['contra_remates_0'] ?? 0) / Math.max(1, m.diag['contra_n_0'] ?? 1)) * 100);
    sum('xg', s.xg);
    sum('xgRival', r.xg);
    sum('goles', s.goles);
    sum('golesRival', r.goles);
    sum('centros', s.centros);
    sum('jugadasBanda', s.jugadasBanda);
    sum('perdidas', s.perdidas);
    // compacidad medida: distancia media entre jugadores de campo (u y v) en cada instante muestreado no está guardada; se aproxima con el calor
    let sx = 0, sy = 0, n = 0;
    for (let i = 1; i <= 10; i++) {
      let mx = 0, my = 0, tot = 0;
      m.calor[i].forEach((c, ix) => { mx += (ix % 21) * c; my += Math.floor(ix / 21) * c; tot += c; });
      sx += mx / (tot || 1); sy += my / (tot || 1); n++;
    }
    void sx; void sy; void n;
  }
  cache.set(clave, acc);
  return acc;
}
let fallos = 0;
const f = (n: number) => n.toFixed(1);
function caso(titulo: string, A: Partial<Instrucciones>, B: Partial<Instrucciones>, metrica: string, mayor: 'A' | 'B', margen = 0.03) {
  if (SOLO && !titulo.includes(SOLO)) return;
  const a = medir(A)[metrica];
  const b = medir(B)[metrica];
  const bien = mayor === 'A' ? a > b * (1 + margen) + 0.02 : b > a * (1 + margen) + 0.02;
  console.log(`${bien ? '  OK ' : ' FALLA'} ${titulo}: ${metrica} A ${f(a)} vs B ${f(b)} (debe ser mayor en ${mayor})`);
  if (!bien) fallos++;
}
if (SOLO && SOLO.startsWith('barrido:')) {
  const [, clave, mets] = SOLO.split(':');
  for (const v of [-1, -0.5, 0, 0.5, 1]) {
    const r = medir({ [clave]: v } as Partial<Instrucciones>);
    console.log(`${clave}=${v}: ` + mets.split(',').map((x) => `${x} ${f(r[x])}`).join(' | '));
  }
  process.exit(0);
}
console.log(`\nSliders de equipo (${N} partidos por variante)`);
const ALTA = { linea: 1 }, BAJA = { linea: -1 };
caso('Defensa alta vs baja', ALTA, BAJA, 'linea', 'A', 0.1);
caso('Defensa alta: más recuperaciones altas', ALTA, BAJA, 'recupAltas', 'A', 0.1);
caso('Defensa alta: más fueras de juego rivales', ALTA, BAJA, 'fueras', 'A', 0.1);
caso('Presión asfixiante: más recuperaciones altas', { presion: 1 }, { presion: -1 }, 'recupAltas', 'A', 0.1);
caso('Presión asfixiante: más faltas', { presion: 1 }, { presion: -1 }, 'faltas', 'A', 0.05);
caso('Ataque directo: más pases largos', { ataque: 1 }, { ataque: -1 }, 'pasesLargosPct', 'A', 0.1);
caso('Ataque posesión: más pases hacia atrás', { ataque: -1 }, { ataque: 1 }, 'pasesAtrasPct', 'A', 0.1);
caso('Ataque posesión: más pases acertados', { ataque: -1 }, { ataque: 1 }, 'pasesOkPct', 'A', 0.01);
caso('Ataque posesión: más posesión', { ataque: -1 }, { ataque: 1 }, 'posesion', 'A', 0.03);
caso('Transición contraataque: más remates tras recuperar', { transicion: 1 }, { transicion: -1 }, 'contraRemates', 'A', 0.1);
caso('Compactos: menos remates del rival', { compacidad: 1 }, { compacidad: -1 }, 'rematesRival', 'B', 0.03);
caso('Compactos: menos jugadas por banda propias', { compacidad: 1 }, { compacidad: -1 }, 'jugadasBanda', 'B', 0.1);
if (!SOLO || 'rival compacto'.includes(SOLO)) {
  // Rival compacto vs abierto: mi equipo (neutro) debería atacar más por banda y centrar más
  const med = (c: number) => {
    let jb = 0, ce = 0;
    for (let k = 0; k < N; k++) {
      const A = generarEquipo('A', 65, '4-4-2', 'equilibrado', 300 + k);
      const B = generarEquipo('B', 65, '4-4-2', 'equilibrado', 400 + k);
      const slots = slotsDeCeldas(celdasDeFormacion('4-4-2'));
      const m = crearMundo({ equipo: A, slots }, { equipo: B, slots, instrucciones: { compacidad: c } }, 8000 + k);
      for (let p = 0; p < Math.round(5400 / DT); p++) avanzar(m);
      jb += m.stats[0].jugadasBanda / N;
      ce += m.stats[0].centros / N;
    }
    return { jb, ce };
  };
  const c = med(1), a = med(-1);
  console.log(`${c.jb > a.jb ? '  OK ' : ' FALLA'} Rival compacto: jugadas por banda ${f(c.jb)} vs rival abierto ${f(a.jb)}; centros ${f(c.ce)} vs ${f(a.ce)}`);
}
if (fallos > 0) console.log(`hay ${fallos} fallos`);
