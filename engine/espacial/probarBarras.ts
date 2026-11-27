import { generarEquipo } from '../equiposDemo';
import { celdasDeFormacion, slotsDeCeldas } from '../../src/formaciones';
import type { Jugador } from '../tipos';
import { avanzar, crearMundo, type EntradaEquipo } from './mundo';
import { rend } from './evaluar';
import type { Perfil } from './perfil';
import { barrasAExtra, type Barras } from './barras';
import { ANCHO, CALOR_X, CALOR_Y, DT, LARGO } from './tipos';
declare const process: { argv: string[] };

// Uso: tsx engine/espacial/probarBarras.ts [partidosPorVariante]
// Cada barra de instrucción individual tiene que cambiar el comportamiento en la dirección esperada.
const N = Number(process.argv[2] ?? 16);
// Orden 4-4-2: 0 arquero · 1-4 defensas (4 = lateral derecho) · 5-8 medios (8 = volante derecho, 6 y 7 centrales) · 9-10 delanteros
interface Mod {
  roles?: { id: string; pct: number }[];
  flechas?: string[];
  conocimiento0?: boolean;
  individual?: Partial<Perfil>;
}

interface Med {
  centros: number; remates: number; lejanos: number; conducciones: number; recup: number; vert: number;
  u: number; ay: number; dispersion: number; recAereas: number; pasesPct: number; km: number; vertPct: number; condPct: number; faltas: number; amarillas: number;
}

function armar(idxs: number[], mod: Mod, k: number): EntradaEquipo {
  const eq = generarEquipo('A', 65, '4-4-2', 'equilibrado', 300 + k);
  const jugadores: Jugador[] = eq.jugadores.map((j, i) => {
    if (!idxs.includes(i)) return j;
    const c: Jugador = { ...j };
    if (mod.roles) c.roles = mod.roles;
    if (mod.flechas) c.flechas = mod.flechas;
    if (mod.conocimiento0) {
      c.puesto = 'MED-C';
      c.conocimiento = Object.fromEntries(['DEF', 'MED', 'DEL'].flatMap((z) => ['I', 'C', 'D'].map((l) => [`${z}-${l}`, 0])));
    }
    return c;
  });
  const individuales = mod.individual ? jugadores.map((_, i) => (idxs.includes(i) ? mod.individual : undefined)) : undefined;
  return { equipo: { ...eq, jugadores }, slots: slotsDeCeldas(celdasDeFormacion('4-4-2')), individuales };
}

const cache = new Map<string, Med>();
function medir(idx0: number | number[], mod: Mod): Med {
  const idxs = Array.isArray(idx0) ? idx0 : [idx0];
  const clave = `${idxs.join(',')}|${JSON.stringify(mod)}`;
  const hit = cache.get(clave);
  if (hit) return hit;
  const acc: Med = { centros: 0, remates: 0, lejanos: 0, conducciones: 0, recup: 0, vert: 0, u: 0, ay: 0, dispersion: 0, recAereas: 0, pasesPct: 0, km: 0, vertPct: 0, condPct: 0, faltas: 0, amarillas: 0 };
  for (let k = 0; k < N; k++) {
    const B = generarEquipo('B', 65, '4-4-2', 'equilibrado', 400 + k);
    const m = crearMundo(armar(idxs, mod, k), { equipo: B, slots: slotsDeCeldas(celdasDeFormacion('4-4-2')) }, 8000 + k);
    for (let p = 0; p < Math.round(5400 / DT); p++) avanzar(m);
    for (const idx of idxs) {
    const j = m.jug[idx];
    const N2 = N * idxs.length;
    acc.centros += j.est.centros / N2;
    acc.remates += j.est.remates / N2;
    acc.lejanos += j.est.lejanos / N2;
    acc.conducciones += j.est.conducciones / N2;
    acc.recup += (j.est.recuperaciones + j.est.entradas) / N2;
    acc.vert += j.est.pasesVerticales / N2;
    acc.pasesPct += (j.est.pases ? (j.est.pasesOk / j.est.pases) * 100 : 0) / N2;
    acc.km += j.distancia / 1000 / N2;
    acc.vertPct += (j.est.pases ? (j.est.pasesVerticales / j.est.pases) * 100 : 0) / N2;
    acc.condPct += ((j.est.conducciones / Math.max(1, j.est.conducciones + j.est.pases)) * 100) / N2;
    let sx = 0, sy = 0, n = 0;
    m.calor[idx].forEach((c, i) => {
      sx += ((i % CALOR_X) + 0.5) * (LARGO / CALOR_X) * c;
      sy += Math.abs((Math.floor(i / CALOR_X) + 0.5) * (ANCHO / CALOR_Y) - ANCHO / 2) * c;
      n += c;
    });
    acc.recAereas += j.est.recAereas / N2;
    acc.faltas += j.est.faltas / N2;
    acc.amarillas += j.amarillas / N2;
    {
      // dispersión: desvío típico de las posiciones en el mapa de calor (x e y)
      let mx = 0, my = 0, tot = 0;
      m.calor[idx].forEach((c, i) => { mx += ((i % CALOR_X) + 0.5) * (LARGO / CALOR_X) * c; my += (Math.floor(i / CALOR_X) + 0.5) * (ANCHO / CALOR_Y) * c; tot += c; });
      mx /= tot || 1; my /= tot || 1;
      let vx = 0, vy = 0;
      m.calor[idx].forEach((c, i) => { vx += c * (((i % CALOR_X) + 0.5) * (LARGO / CALOR_X) - mx) ** 2; vy += c * ((Math.floor(i / CALOR_X) + 0.5) * (ANCHO / CALOR_Y) - my) ** 2; });
      acc.dispersion += Math.sqrt((vx + vy) / (tot || 1)) / N2;
    }
    acc.u += (n ? sx / n : 0) / N2;
    acc.ay += (n ? sy / n : 0) / N2;
    }
  }
  cache.set(clave, acc);
  return acc;
}

let fallos = 0;
const f = (n: number) => n.toFixed(1);
const SOLO = process.argv[3]; // opcional: corre solo los casos cuyo título contenga este texto
function caso(titulo: string, idx: number[], A: Barras, B: Barras, nomA: string, nomB: string, metrica: keyof Med, mayor: 'A' | 'B', margen = 0.05) {
  if (SOLO && !titulo.includes(SOLO)) return;
  const a = medir(idx, { individual: barrasAExtra(A) });
  const b = medir(idx, { individual: barrasAExtra(B) });
  const va = a[metrica];
  const vb = b[metrica];
  const bien = mayor === 'A' ? va > vb * (1 + margen) + 0.02 : vb > va * (1 + margen) + 0.02;
  console.log(`${bien ? '  OK ' : ' FALLA'} ${titulo}: ${metrica} ${nomA} ${f(va)} vs ${nomB} ${f(vb)} (debe ser mayor en ${mayor === 'A' ? nomA : nomB})`);
  if (!bien) fallos++;
}
const DEL = [9, 10], MED = [6, 7], LAT = [1, 4], CEN = [2, 3], BAN = [5, 8];
console.log(`\nBarras de instrucción individual (${N} partidos por variante)`);
caso('Ataque/defensa (delanteros)', DEL, { ataqueDefensa: -1 }, { ataqueDefensa: 1 }, 'ataque', 'defensa', 'u', 'A', 0.02);
caso('Ataque/defensa (delanteros)', DEL, { ataqueDefensa: 1 }, { ataqueDefensa: -1 }, 'defensa', 'ataque', 'recup', 'A', 0.05);
caso('Ataque/defensa (medios)', MED, { ataqueDefensa: 1 }, { ataqueDefensa: -1 }, 'defensa', 'ataque', 'recup', 'A', 0.05);
caso('Libertad de movimiento (delanteros)', DEL, { libertad: 1 }, { libertad: -1 }, 'libre', 'posicional', 'dispersion', 'A', 0.03);
caso('Profundidad (delanteros): bajar a buscar la pelota', DEL, { profundidad: -1 }, { profundidad: 1 }, 'pegado a la línea', 'baja', 'u', 'A', 0.02);
caso('Recepción DC: aérea', DEL, { recepcionDC: { a: 0.8, b: 0.1, c: 0.1 } }, { recepcionDC: { a: 0.1, b: 0.1, c: 0.8 } }, 'aérea', 'espacio', 'recAereas', 'A', 0.1);
caso('Recepción DC: al pie conduce más', DEL, { recepcionDC: { a: 0.1, b: 0.8, c: 0.1 } }, { recepcionDC: { a: 0.1, b: 0.1, c: 0.8 } }, 'al pie', 'espacio', 'condPct', 'A', 0.03);
caso('Recepción DC: al espacio remata más', DEL, { recepcionDC: { a: 0.1, b: 0.1, c: 0.8 } }, { recepcionDC: { a: 0.1, b: 0.8, c: 0.1 } }, 'espacio', 'al pie', 'remates', 'A', 0.05);
caso('Agresividad (centrales): más faltas', CEN, { agresividad: 1 }, { agresividad: -1 }, 'fuerte', 'cuidadoso', 'faltas', 'A', 0.1);
caso('Agresividad (centrales): más recuperaciones', CEN, { agresividad: 1 }, { agresividad: -1 }, 'fuerte', 'cuidadoso', 'recup', 'A', 0.0);
caso('Acción DC: buscar gol vs pivotear', DEL, { accionDC: -1 }, { accionDC: 1 }, 'buscar gol', 'pivotear', 'remates', 'A', 0.1);
caso('Amplitud lateral: por el centro del campo', LAT, { amplitud: -1 }, { amplitud: 1 }, 'pegado a la línea', 'por el centro', 'ay', 'A', 0.05);
caso('Acción lateral: centrar (laterales y medios de banda)', [1, 4, 5, 8], { accionLateral: { a: 0.1, b: 0.8, c: 0.1 } }, { accionLateral: { a: 0.8, b: 0.1, c: 0.1 } }, 'centrar', 'asociado', 'centros', 'A', 0.05);
caso('Tipo de pase (mediocentros): vertical', MED, { tipoPase: 1 }, { tipoPase: -1 }, 'vertical', 'corto', 'vertPct', 'A', 0.05);
caso('Acción mediocentro: remates lejanos (todo el equipo de campo)', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], { accionMedio: { a: 0.1, b: 0.8, c: 0.1 } }, { accionMedio: { a: 0.8, b: 0.1, c: 0.1 } }, 'lejanos', 'distribuir', 'lejanos', 'A', 0.1);
caso('Central: sale a cortar (anticipo)', CEN, { anticipo: 1 }, { anticipo: -1 }, 'sale a cortar', 'mantiene', 'recup', 'A', 0.03);
caso('Arquero: despeje largo', [0], { salida: -1 }, { salida: 1 }, 'despeje', 'pies', 'vert', 'A', 0.1);
caso('Arquero: sale a cortar', [0], { anticipo: 1 }, { anticipo: -1 }, 'sale a cortar', 'mantiene', 'u', 'A', 0.05);
caso('Adelantamiento (mediocentros)', MED, { adelantamiento: 1 }, { adelantamiento: -1 }, 'adelantado', 'retrasado', 'u', 'A', 0.03);

// Todas las barras al máximo en todo el equipo: el partido no se rompe
{
  const todo = barrasAExtra({ ataqueDefensa: 1, libertad: 1, profundidad: 1, amplitud: 1, recepcionPieEspacio: 1, recepcionDC: { a: 1, b: 0, c: 0 }, accionDC: 1, accionBanda: { a: 0, b: 0, c: 1 }, tipoPase: 1, salida: 1, anticipo: 1, marca: 1, subidaCentral: 1 });
  let malo = 0;
  for (let k = 0; k < 3; k++) {
    const B = generarEquipo('B', 65, '4-4-2', 'equilibrado', 700 + k);
    const m = crearMundo(armar([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], { individual: todo }, k), { equipo: B, slots: slotsDeCeldas(celdasDeFormacion('4-4-2')) }, 9000 + k);
    for (let p = 0; p < Math.round(5400 / DT); p++) {
      avanzar(m);
      for (const j of m.jug) if (!Number.isFinite(j.x) || !Number.isFinite(j.y) || (!j.expulsado && (j.x < -1 || j.x > LARGO + 1 || j.y < -1 || j.y > ANCHO + 1))) malo++;
    }
  }
  console.log(`${malo === 0 ? '  OK ' : ' FALLA'} Todas las barras al máximo: posiciones válidas (${malo} muestras malas)`);
  if (malo) fallos++;
}
if (fallos > 0) throw new Error(`hay ${fallos} fallos`);
