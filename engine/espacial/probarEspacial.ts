import { generarEquipo } from '../equiposDemo';
import { celdasDeFormacion, slotsDeCeldas } from '../../src/formaciones';
import type { Formacion } from '../tipos';
import { avanzar, crearMundo, type EntradaEquipo } from './mundo';
import { ANCHO, DT, LARGO, type Mundo } from './tipos';
declare const process: { argv: string[] };

// Uso: tsx engine/espacial/probarEspacial.ts [partidos] [nivelLocal] [nivelVisita]
const N = Number(process.argv[2] ?? 20);
const NIVEL_L = Number(process.argv[3] ?? 65);
const NIVEL_V = Number(process.argv[4] ?? 65);

function entrada(nombre: string, nivel: number, f: Formacion, semilla: number): EntradaEquipo {
  return { equipo: generarEquipo(nombre, nivel, f, 'equilibrado', semilla), slots: slotsDeCeldas(celdasDeFormacion(f)) };
}

const prom = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
let fallos = 0;
const ok = (cond: boolean, msg: string) => {
  console.log(`${cond ? '  OK ' : ' FALLA'} ${msg}`);
  if (!cond) fallos++;
};

const acum = {
  goles: [] as number[],
  remates: [] as number[],
  alArco: [] as number[],
  xg: [] as number[],
  pases: [] as number[],
  pasesOk: [] as number[],
  corners: [] as number[],
  laterales: [] as number[],
  tiroArco: [] as number[],
  faltas: [] as number[],
  penales: [] as number[],
  fueras: [] as number[],
  lejanos: [] as number[],
  centros: [] as number[],
  cambios: [] as number[],
  atras: [] as number[],
  banda: [] as number[],
  pacientes: [] as number[],
  distRem: [] as number[],
  cerca: [] as number[],
  amarillas: [] as number[],
  rojas: [] as number[],
  golesPenal: [] as number[],
  golesCabeza: [] as number[],
  posesionL: [] as number[],
  km: [] as number[],
  victL: 0,
  empates: 0,
  cero: 0,
};
let invalidos = 0;
let descuadre = 0;
let rapidos = 0;
let fuera = 0;
let maxVelRatio = 0;
let eventosPorPartido = 0;
const diagTotal: Record<string, number> = {};
const t0 = Date.now();

for (let k = 0; k < N; k++) {
  const L = entrada('Local', NIVEL_L, '4-4-2', 100 + k);
  const V = entrada('Visita', NIVEL_V, k % 2 ? '4-3-3' : '4-4-2', 200 + k);
  const m: Mundo = crearMundo(L, V, 1000 + k);
  const pasos = Math.round((90 * 60) / DT);
  const prev = m.jug.map((j) => ({ x: j.x, y: j.y }));
  for (let p = 0; p < pasos; p++) {
    avanzar(m);
    for (let i = 0; i < 22; i++) {
      const j = m.jug[i];
      if (j.expulsado) {
        prev[i] = { x: j.x, y: j.y };
        continue;
      }
      if (!Number.isFinite(j.x) || !Number.isFinite(j.y)) invalidos++;
      if (Math.hypot(j.x - prev[i].x, j.y - prev[i].y) > j.vmax * 2.3 * DT * 1.01) rapidos++;
      if (j.x < -0.5 || j.x > LARGO + 0.5 || j.y < -0.5 || j.y > ANCHO + 0.5) fuera++;
      maxVelRatio = Math.max(maxVelRatio, Math.hypot(j.vx, j.vy) / (j.vmax * 2.3));
      prev[i] = { x: j.x, y: j.y };
    }
    if (!Number.isFinite(m.pelota.x) || !Number.isFinite(m.pelota.y)) invalidos++;
  }
  const [a, b] = m.stats;
  for (const e of [0, 1] as const) {
    const js = m.jug.filter((j) => j.equipo === e);
    const sm = (f: (j: (typeof js)[0]) => number) => js.reduce((x, j) => x + f(j), 0);
    const st = m.stats[e];
    if (sm((j) => j.est.pases) !== st.pases || sm((j) => j.est.pasesOk) !== st.pasesOk || sm((j) => j.est.goles) !== st.goles || sm((j) => j.est.remates) !== st.remates) descuadre++;
  }
  if (m.calor.some((c) => c.reduce((x, y) => x + y, 0) === 0)) descuadre++;
  acum.goles.push(a.goles + b.goles);
  acum.remates.push(a.remates + b.remates);
  acum.alArco.push(a.alArco + b.alArco);
  acum.xg.push(a.xg + b.xg);
  acum.pases.push((a.pases + b.pases) / 2);
  acum.pasesOk.push((a.pasesOk + b.pasesOk) / 2);
  acum.corners.push(a.corners + b.corners);
  acum.laterales.push(a.laterales + b.laterales);
  acum.tiroArco.push(a.tiroArco + b.tiroArco);
  acum.faltas.push(a.faltas + b.faltas);
  acum.penales.push(a.penales + b.penales);
  {
    const rs = m.eventos.filter((e) => e.tipo === 'remate' && e.dist !== undefined);
    acum.lejanos.push(rs.length ? (rs.filter((e) => (e.dist ?? 0) > 20).length / rs.length) * 100 : 0);
    acum.distRem.push(prom(rs.map((e) => e.dist ?? 0)));
    acum.cerca.push(rs.length ? (rs.filter((e) => (e.dist ?? 0) < 8).length / rs.length) * 100 : 0);
  }
  acum.centros.push((a.centros + b.centros) / 2);
  acum.cambios.push((a.cambiosFrente + b.cambiosFrente) / 2);
  acum.atras.push(((a.pasesAtras + b.pasesAtras) / Math.max(1, a.pases + b.pases)) * 100);
  acum.banda.push((a.jugadasBanda + b.jugadasBanda) / 2);
  acum.pacientes.push((a.jugadasPacientes + b.jugadasPacientes) / 2);
  acum.fueras.push(a.fuerasDeJuego + b.fuerasDeJuego);
  acum.amarillas.push(a.amarillas + b.amarillas);
  acum.rojas.push(a.rojas + b.rojas);
  acum.golesPenal.push(m.eventos.filter((e, k) => e.tipo === 'gol' && m.eventos.slice(Math.max(0, k - 3), k).some((x) => x.tipo === 'remate' && x.xg !== undefined && x.xg > 0.7)).length);
  acum.posesionL.push((a.tPosesion / Math.max(1, a.tPosesion + b.tPosesion)) * 100);
  acum.km.push(prom(m.jug.filter((j) => j.posicion !== 'POR').map((j) => j.distancia / 1000)));
  if (m.marcador[0] > m.marcador[1]) acum.victL++;
  else if (m.marcador[0] === m.marcador[1]) acum.empates++;
  if (m.marcador[0] + m.marcador[1] === 0) acum.cero++;
  eventosPorPartido += m.eventos.length;
  for (const [kk, vv] of Object.entries(m.diag)) diagTotal[kk] = (diagTotal[kk] ?? 0) + vv / N;
}
const seg = (Date.now() - t0) / 1000;

console.log(`\n${N} partidos de 90 min (${NIVEL_L} vs ${NIVEL_V}) en ${seg.toFixed(1)} s (${((seg / N) * 1000).toFixed(0)} ms por partido)\n`);
const conv = (prom(acum.goles) / Math.max(1, prom(acum.remates))) * 100;
const exactitud = (prom(acum.pasesOk) / Math.max(1, prom(acum.pases))) * 100;
console.log('Métrica                       Obtenido     Objetivo real');
const fila = (n: string, v: string, o: string) => console.log(`${n.padEnd(30)}${v.padEnd(13)}${o}`);
fila('Goles por partido', prom(acum.goles).toFixed(2), '2.5 - 3.0');
fila('Remates por partido', prom(acum.remates).toFixed(1), '22 - 28');
fila('Remates al arco', prom(acum.alArco).toFixed(1), '7 - 10');
fila('Conversión (goles/remates)', `${conv.toFixed(1)}%`, '9 - 12%');
fila('xG total por partido', prom(acum.xg).toFixed(2), '~ goles');
fila('Pases por equipo', prom(acum.pases).toFixed(0), '400 - 500');
fila('Precisión de pase', `${exactitud.toFixed(1)}%`, '78 - 86%');
fila('Córners por partido', prom(acum.corners).toFixed(1), '9 - 11');
fila('Laterales por partido', prom(acum.laterales).toFixed(1), '35 - 50');
fila('Faltas por partido', prom(acum.faltas).toFixed(1), '22 - 28');
fila('Penales por partido', prom(acum.penales).toFixed(2), '0.25 - 0.35');
fila('Centros por equipo', prom(acum.centros).toFixed(1), '12 - 25');
fila('Cambios de frente (campo rival)', prom(acum.cambios).toFixed(1), '4 - 10');
fila('Pases atrás/recirculación', `${prom(acum.atras).toFixed(0)}%`, '25 - 35%');
fila('Posesiones por banda / pacientes', `${prom(acum.banda).toFixed(0)} / ${prom(acum.pacientes).toFixed(0)}`, 'variedad');
fila('Remates desde > 20 m', `${prom(acum.lejanos).toFixed(0)}%`, '25 - 35%');
fila('Remates desde < 8 m', `${prom(acum.cerca).toFixed(0)}%`, '10 - 20%');
fila('Distancia media de remate', `${prom(acum.distRem).toFixed(1)} m`, '16 - 19 m');
fila('Fueras de juego', prom(acum.fueras).toFixed(1), '3 - 6 (total)');
fila('Amarillas por partido', prom(acum.amarillas).toFixed(2), '3 - 4.5');
fila('Rojas por partido', prom(acum.rojas).toFixed(2), '0.08 - 0.15');
fila('Saques de arco', prom(acum.tiroArco).toFixed(1), '15 - 22');
fila('Posesión local', `${prom(acum.posesionL).toFixed(1)}%`, '~ 50% (parejos)');
fila('Partidos 0-0', `${((acum.cero / N) * 100).toFixed(0)}%`, '6 - 10%');
fila('Victorias local / empates', `${((acum.victL / N) * 100).toFixed(0)}% / ${((acum.empates / N) * 100).toFixed(0)}%`, '~ 35% / 27% (parejos)');
fila('Distancia por jugador', `${prom(acum.km).toFixed(1)} km`, '9 - 12');

console.log('\nDiagnóstico por partido:', Object.fromEntries(Object.entries(diagTotal).map(([k, v]) => [k, Math.round(v)])));
console.log('\nIntegridad');
ok(invalidos === 0, `sin valores inválidos: ${invalidos}`);
ok(descuadre === 0, `estadísticas por jugador suman las del equipo: ${descuadre} partidos descuadrados`);
ok(rapidos === 0, `sin teletransportes: ${rapidos}`);
ok(fuera === 0, `todos dentro de la cancha: ${fuera} muestras fuera`);
ok(maxVelRatio <= 1.0001, `velocidad máxima respetada (${(maxVelRatio * 100).toFixed(0)}%)`);
ok(eventosPorPartido / N > 500, `hay juego: ${(eventosPorPartido / N).toFixed(0)} eventos por partido`);
if (fallos > 0) throw new Error('hay fallos');
