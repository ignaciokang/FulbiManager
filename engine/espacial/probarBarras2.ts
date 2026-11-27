import { generarEquipo } from '../equiposDemo';
import { celdasDeFormacion, slotsDeCeldas } from '../../src/formaciones';
import type { Jugador } from '../tipos';
import { avanzar, crearMundo, type EntradaEquipo } from './mundo';
import { rend } from './evaluar';
import type { Perfil } from './perfil';
import { barrasAExtra, type Barras } from './barras';
import { ANCHO, CALOR_X, CALOR_Y, DT, LARGO } from './tipos';
declare const process: { argv: string[] };

// Uso: tsx engine/espacial/probarBarras2.ts [partidosPorVariante]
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
  largosPct: number; u: number; ay: number; dispersion: number; recAereas: number; pasesPct: number; km: number; vertPct: number; condPct: number; faltas: number; amarillas: number;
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
  const acc: Med = { largosPct: 0, centros: 0, remates: 0, lejanos: 0, conducciones: 0, recup: 0, vert: 0, u: 0, ay: 0, dispersion: 0, recAereas: 0, pasesPct: 0, km: 0, vertPct: 0, condPct: 0, faltas: 0, amarillas: 0 };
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
    acc.largosPct += (j.est.pases ? (j.est.pasesLargos / j.est.pases) * 100 : 0) / N2;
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
function casoRol(titulo: string, idx: number[], rolA: string, rolB: string, metrica: keyof Med, mayor: 'A' | 'B', margen = 0.05) {
  if (SOLO && !titulo.includes(SOLO)) return;
  const a = medir(idx, { roles: [{ id: rolA, pct: 100 }] });
  const b = medir(idx, { roles: [{ id: rolB, pct: 100 }] });
  const va = a[metrica], vb = b[metrica];
  const bien = mayor === 'A' ? va > vb * (1 + margen) + 0.02 : vb > va * (1 + margen) + 0.02;
  console.log(`${bien ? '  OK ' : ' FALLA'} ${titulo}: ${metrica} ${rolA} ${f(va)} vs ${rolB} ${f(vb)} (debe ser mayor en ${mayor === 'A' ? rolA : rolB})`);
  if (!bien) fallos++;
}
console.log(`\nBarras de instrucción (versión actual de la pantalla) (${N} partidos por variante)`);
const TODOS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
caso('Circulación (medios): mantiene conduce más', MED, { circulacion: 1 }, { circulacion: -1 }, 'mantiene', 'un toque', 'condPct', 'A', 0.03);
caso('Remates lejanos (campo)', TODOS, { rematesLejanos: 1 }, { rematesLejanos: -1 }, 'frecuente', 'ocasional', 'lejanos', 'A', 0.1);
caso('Extremo: centrar vs buscar gol (centros)', BAN, { centrarGol: -1 }, { centrarGol: 1 }, 'centrar', 'buscar gol', 'centros', 'A', 0.1);
caso('Extremo: buscar gol remata más', BAN, { centrarGol: 1 }, { centrarGol: -1 }, 'buscar gol', 'centrar', 'remates', 'A', 0.1);
caso('Media punta: buscar gol remata más', DEL, { asistirGol: -1 }, { asistirGol: 1 }, 'buscar gol', 'asistir', 'remates', 'A', 0.1);
caso('Delantero: recepción aérea', DEL, { recepcionBajaAerea: 1 }, { recepcionBajaAerea: -1 }, 'aérea', 'baja', 'recAereas', 'A', 0.1);
caso('Recepción al pie (extremos): conduce más', BAN, { recepcionPieEspacio: -1 }, { recepcionPieEspacio: 1 }, 'al pie', 'al espacio', 'condPct', 'A', 0.03);
caso('Recepción al espacio (extremos): remata más', BAN, { recepcionPieEspacio: 1 }, { recepcionPieEspacio: -1 }, 'al espacio', 'al pie', 'remates', 'A', 0.05);
caso('Trabajo ofensivo (centrales): se adelantan', CEN, { trabajoOfensivo: 1 }, { trabajoOfensivo: -1 }, 'mucho', 'poco', 'u', 'A', 0.02);
caso('Trabajo ofensivo (laterales): se adelantan', LAT, { trabajoOfensivo: 1 }, { trabajoOfensivo: -1 }, 'mucho', 'poco', 'u', 'A', 0.02);
caso('Salida (centrales): balones largos', CEN, { salida: -1 }, { salida: 1 }, 'largos', 'asociado', 'largosPct', 'A', 0.1);
caso('Trabajo ofensivo (laterales): más centros', LAT, { trabajoOfensivo: 1 }, { trabajoOfensivo: -1 }, 'mucho', 'poco', 'centros', 'A', 0.1);
caso('Laterales centros neutro vs poco', LAT, {}, { trabajoOfensivo: -1 }, 'neutro', 'poco', 'centros', 'A', 0.1);
caso('Agresividad (centrales): más amarillas', CEN, { agresividad: 1 }, { agresividad: -1 }, 'fuerte', 'cuidadoso', 'amarillas', 'A', 0.1);
caso('Agresividad (centrales): más faltas', CEN, { agresividad: 1 }, { agresividad: -1 }, 'fuerte', 'cuidadoso', 'faltas', 'A', 0.1);
casoRol('Rol Carrilero vs Lateral: más arriba', LAT, 'carrilero', 'lateral', 'u', 'A', 0.03);
casoRol('Rol Carrilero vs Lateral: más centros', LAT, 'carrilero', 'lateral', 'centros', 'A', 0.1);
casoRol('Rol Líbero vs Central: más atrás', CEN, 'central', 'libero', 'u', 'A', 0.02);
casoRol('Rol Líbero vs Central: más pase vertical', CEN, 'libero', 'central', 'vertPct', 'A', 0.03);
casoRol('Rol Media punta vs Delantero centro: más abajo', DEL, 'delanteroCentro', 'mediaPunta', 'u', 'A', 0.02);
casoRol('Rol Media punta vs Delantero centro: más asistencia (pases verticales)', DEL, 'mediaPunta', 'delanteroCentro', 'vert', 'A', 0.05);
if (fallos > 0) throw new Error(`hay ${fallos} fallos`);
