import { generarEquipo } from '../equiposDemo';
import { celdasDeFormacion, slotsDeCeldas } from '../../src/formaciones';
import type { Jugador } from '../tipos';
import { avanzar, crearMundo, type EntradaEquipo } from './mundo';
import { rend } from './evaluar';
import type { Perfil } from './perfil';
import { ANCHO, CALOR_X, CALOR_Y, DT, LARGO } from './tipos';
declare const process: { argv: string[] };

// Uso: tsx engine/espacial/probarRoles.ts [partidosPorVariante]
// Cada rol, flecha e instrucción tiene que cambiar el comportamiento del jugador en la dirección esperada.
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
  u: number; ay: number; pasesPct: number; km: number; vertPct: number; condPct: number;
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
  const acc: Med = { centros: 0, remates: 0, lejanos: 0, conducciones: 0, recup: 0, vert: 0, u: 0, ay: 0, pasesPct: 0, km: 0, vertPct: 0, condPct: 0 };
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
    acc.u += (n ? sx / n : 0) / N2;
    acc.ay += (n ? sy / n : 0) / N2;
    }
  }
  cache.set(clave, acc);
  return acc;
}

let fallos = 0;
const f = (n: number) => n.toFixed(1);
function caso(titulo: string, idx: number | number[], A: Mod, B: Mod, nomA: string, nomB: string, metrica: keyof Med, mayor: 'A' | 'B', margen = 0.1) {
  const a = medir(idx, A);
  const b = medir(idx, B);
  const va = a[metrica];
  const vb = b[metrica];
  const bien = mayor === 'A' ? va > vb * (1 + margen) + 0.02 : vb > va * (1 + margen) + 0.02;
  console.log(`${bien ? '  OK ' : ' FALLA'} ${titulo}: ${metrica} ${nomA} ${f(va)} vs ${nomB} ${f(vb)} (debe ser mayor en ${mayor === 'A' ? nomA : nomB})`);
  if (!bien) fallos++;
}

const R = (id: string) => ({ roles: [{ id, pct: 100 }] });
console.log(`\nRoles, flechas e instrucciones (${N} partidos por variante)`);
caso('Lateral vs central (laterales)', [1, 4], R('lateral'), R('central'), 'lateral', 'central', 'centros', 'A', 0.5);
caso('Lateral vs central (lat. derecho)', 4, R('lateral'), R('central'), 'lateral', 'central', 'u', 'A', 0.03);
caso('Contención vs enganche (los 4 medios)', [5, 6, 7, 8], R('contencion'), R('enganche'), 'contención', 'enganche', 'recup', 'A', 0.0);
caso('Contención vs enganche (medios centrales)', [6, 7], R('contencion'), R('enganche'), 'contención', 'enganche', 'remates', 'B', 0.1);
caso('Contención vs enganche (medios centrales)', [6, 7], R('contencion'), R('enganche'), 'contención', 'enganche', 'u', 'B', 0.03);
caso('Volante de banda vs mediocentro (medio derecho)', 8, R('volanteBanda'), R('mediocentro'), 'volante banda', 'mediocentro', 'ay', 'A', 0.1);
caso('Volante de banda vs mediocentro (medios laterales)', [5, 8], R('volanteBanda'), R('mediocentro'), 'volante banda', 'mediocentro', 'condPct', 'A', 0.02);
caso('Extremo vs delantero centro (delantero)', 9, R('extremo'), R('delanteroCentro'), 'extremo', 'delantero centro', 'ay', 'A', 0.1);
caso('Extremo vs delantero centro (delanteros)', [9, 10], R('extremo'), R('delanteroCentro'), 'extremo', 'delantero centro', 'condPct', 'A', 0.02);
caso('Flechas adelante vs ninguna (medio derecho)', 8, { flechas: ['N', 'N'] }, { flechas: [] }, 'flechas ↑↑', 'sin flechas', 'u', 'A', 0.02);
caso('Instrucción "tirar de lejos" (todo el equipo)', [1,2,3,4,5,6,7,8,9,10], { individual: { lejos: 1 } }, { individual: { lejos: -1 } }, '+1', '-1', 'lejanos', 'A', 0.3);
caso('Instrucción "centrar" (todo el equipo)', [1,2,3,4,5,6,7,8,9,10], { individual: { centro: 1 } }, { individual: { centro: -1 } }, '+1', '-1', 'centros', 'A', 0.1);
caso('Instrucción "subir" (lat. derecho)', 4, { individual: { subida: 1 } }, { individual: { subida: -1 } }, '+1', '-1', 'u', 'A', 0.03);
caso('Instrucción "presionar" (medio central)', 7, { individual: { presion: 1 } }, { individual: { presion: -1 } }, '+1', '-1', 'recup', 'A', 0.0);

// Mezcla: 50/50 queda entre los dos roles puros
{
  const puro1 = medir([1, 4], R('lateral')).u;
  const puro2 = medir([1, 4], R('central')).u;
  const mix = medir([1, 4], { roles: [{ id: 'lateral', pct: 50 }, { id: 'central', pct: 50 }] }).u;
  const bien = mix > puro2 && mix < puro1;
  console.log(`${bien ? '  OK ' : ' FALLA'} Mezcla 50/50 lateral+central queda entre ambos: posición ${f(puro2)} < ${f(mix)} < ${f(puro1)}`);
  if (!bien) fallos++;
}
// Conocimiento del puesto: se verifica el efecto directo (la precisión de pase medida se confunde con qué pases se eligen)
{
  const rival = generarEquipo('B', 65, '4-4-2', 'equilibrado', 401);
  const mk = (c0: boolean) => crearMundo(armar([6], { conocimiento0: c0 }, 1), { equipo: rival, slots: slotsDeCeldas(celdasDeFormacion('4-4-2')) }, 8000);
  const sabe = mk(false).jug[6];
  const noSabe = mk(true).jug[6];
  const bien = noSabe.conoc < 0.2 && sabe.conoc > 0.9 && rend(noSabe) < rend(sabe) * 0.9 && noSabe.d.paseCorto < sabe.d.paseCorto;
  console.log(`${bien ? '  OK ' : ' FALLA'} Desconocer el puesto resta rendimiento y habilidad: conoc ${f(sabe.conoc)} → ${f(noSabe.conoc)}, rend ${rend(sabe).toFixed(2)} → ${rend(noSabe).toFixed(2)}, paseCorto ${sabe.d.paseCorto.toFixed(0)} → ${noSabe.d.paseCorto.toFixed(0)}`);
  if (!bien) fallos++;
}
if (fallos > 0) throw new Error(`hay ${fallos} fallos`);
