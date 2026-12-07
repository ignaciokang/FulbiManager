import { factorRendimiento } from '../forma';
import { PENALIZACION_MAX } from '../conocimiento';
import { aEquipo } from './anclas';
import {
  anguloArco,
  dist,
  distSegmento,
  limitar,
  ROZAMIENTO,
  sigmoide,
  tiempoBola,
  xArcoRival,
} from './geometria';
import { vmaxEfectiva } from './fisica';
import { ANCHO, LARGO, type JugSim, type Mundo, type Vec } from './tipos';

// Rendimiento: baja con el cansancio y también si el jugador no conoce el puesto donde juega (hasta -40%)
export const rend = (j: JugSim) => factorRendimiento(j.energia) * (1 - PENALIZACION_MAX + PENALIZACION_MAX * j.conoc);

// Valor de tener la pelota en un punto (parecido a "amenaza esperada"): crece hacia el arco rival, más en el centro.
export function valorZona(eq: 0 | 1, x: number, y: number): number {
  const { u, v } = aEquipo(eq, x, y);
  const f = limitar(u / LARGO, 0, 1);
  const centro = 1 - (0.3 * Math.abs(v - ANCHO / 2)) / (ANCHO / 2);
  return 0.3 * Math.pow(f, 6) * centro + 0.012 * f;
}

// Costo de perderla ahí: cuánto peligro genera el rival si la recupera en ese punto.
export function costoPerdida(eq: 0 | 1, x: number, y: number): number {
  const { u } = aEquipo(eq, x, y);
  const f = limitar(1 - u / LARGO, 0, 1);
  return 0.24 * Math.pow(f, 6) + 0.002;
}

// Momento importante: tramo final con el partido parejo (ahí actúa el aura).
export function momentoImportante(m: Mundo): boolean {
  return m.t / 60 >= 60 && Math.abs(m.marcador[0] - m.marcador[1]) <= 1;
}

export const reaccionDe = (r: JugSim) => limitar(0.55 - (r.d.anticipacion * 0.6 + r.d.posicionamiento * 0.4) * 0.003, 0.25, 0.5);

// Ajuste global de la probabilidad de gol (se calibra con partidos simulados)
export const AJUSTE_XG = -0.55;

export interface InfoTiro {
  xg: number;
  bloqueadores: number;
  presion: number;
  skill: number;
}

// Probabilidad de que un remate desde (x,y) termine en gol (sin contar al arquero rival en particular).
export function evaluarTiro(m: Mundo, j: JugSim, x: number, y: number, cabeza = false): InfoTiro {
  const eq = j.equipo;
  const alfa = anguloArco(eq, x, y);
  let logit = -4.23 + 3.7 * alfa + AJUSTE_XG;
  const p0: Vec = { x, y };
  const p1: Vec = { x: xArcoRival(eq), y: ANCHO / 2 };
  let bloq = 0;
  let pres = 0;
  for (const r of m.jug) {
    if (r.equipo === eq || r.posicion === 'POR') continue;
    const s = distSegmento(r, p0, p1);
    if (s.d < 1.1 && s.t > 0.08 && s.t < 0.95) bloq++;
    if (dist(r, p0) < 2.5) pres++;
  }
  logit -= 0.5 * Math.min(bloq, 3) + 0.35 * Math.min(pres, 3);
  // Contragolpe contra defensores que habían subido: quedan fuera de posición y el remate sale más limpio
  if (m.transicion[eq] > 0) {
    let sub = 0, n = 0;
    for (const r of m.jug) if (r.equipo !== eq && r.posicion === 'DEF') { sub += Math.max(0, r.perfil.subida); n++; }
    if (n > 0) logit += COSTO_DEF_SUBIDA * Math.min(1.2, sub / n);
  }
  const skill = (cabeza ? j.d.cabezazo * 0.8 + j.d.salto * 0.2 + 0.4 * (j.altura - 178) : habRemate(j, dist(p0, p1)) * 0.65 + j.d.tecnica * 0.35) * rend(j);
  logit += ((skill - 60) / 40) * 0.8;
  if (cabeza) logit -= 0.9;
  if (momentoImportante(m)) logit += ((j.d.aura - 50) / 50) * 0.4;
  let xg = sigmoide(logit);
  if (dist(p0, p1) > 35) xg *= 0.3;
  return { xg, bloqueadores: bloq, presion: pres, skill };
}

// Velocidad inicial de un pase rasante para que llegue al destino con ~7 m/s
export function velocidadPase(d: number): number {
  return limitar(Math.sqrt(30 + 2 * ROZAMIENTO * d), 8, 24);
}
export const velocidadPaseAereo = (d: number) => 16 + d * 0.12;
export const DIST_AEREO = 35;

export interface OpcionPase {
  idx: number;
  destino: Vec;
  p: number;
  vt: number;
  util: number;
  d: number;
  aereo: boolean;
}

// Fuerza de cada uno en un duelo por arriba
// Habilidad de remate: de cerca manda el remate, desde lejos pesa el tiro largo.
export const habRemate = (j: JugSim, d: number) => {
  const w = limitar((d - 16) / 18, 0, 1) * 0.5;
  return (j.d.remate * (1 - w) + j.d.tiroLargo * w) * factorPierna(j);
};
// Pierna inhábil: a veces hay que definir o pasar con la otra pierna. 0 estrellas resta 22% de habilidad; 5 estrellas no resta nada.
// Cuánto se aprovecha una defensa adelantada en el contragolpe (calibrar con probarCostos.ts / probarEquipo.ts barrido:linea)
export const COSTO_DEF_SUBIDA = 0.8;
export const COSTO_LINEA_ALTA = 1.4;
export const factorPierna = (j: JugSim) => {
  const falta = 1 - j.piernaInhabil / 5;
  // Por su banda natural rinde un poco mejor; por la contraria, 15% peor (los centrales abiertos, la mitad)
  const carril = j.carrilPie > 0 ? 0.03 * j.carrilPie : j.piernaInhabil >= 5 ? 0 : 0.15 * j.carrilPie; // banda contraria: 15% peor (salvo ambidiestros de 5 estrellas)
  return 1 - 0.22 * falta + carril;
};
// Altura (cm sobre lo normal de su puesto): solo cuenta en el juego aéreo. +10 cm = +6 puntos en el duelo.
export const ventajaAltura = (j: JugSim) => 0.6 * (j.altura - (j.posicion === 'POR' ? 188 : 178));
export const pesoAereo = (j: JugSim) =>
  (j.posicion === 'POR' ? j.d.corteCentros * 0.5 + j.d.salto * 0.3 + j.d.fuerza * 0.2 : j.d.salto * 0.4 + j.d.cabezazo * 0.35 + j.d.fuerza * 0.25) * rend(j) + ventajaAltura(j);

// Habilidad de pase: el arquero juega con los pies; el resto, pase corto/largo y técnica.
export const habPase = (c: JugSim, d: number) =>
  c.posicion === 'POR' ? c.d.juegoConPies * 0.85 + c.d.inteligencia * 0.15 : ((d <= 25 ? c.d.paseCorto : c.d.paseLargo) * 0.7 + c.d.tecnica * 0.3) * factorPierna(c);
// Control de la pelota al recibir
export const ctlDe = (j: JugSim) => (j.posicion === 'POR' ? j.d.juegoConPies : j.d.control);

// Calidad del arquero ante un tiro: de cerca manda el reflejo, de lejos la estirada; en el mano a mano cuenta el achique.
export function calidadAtajada(gk: JugSim, d: number, aislado: boolean): number {
  const w = limitar((d - 8) / 16, 0, 1);
  const wA = aislado && d < 20 ? 0.25 : 0;
  const base = gk.d.reflejos * (1 - w) + gk.d.atajada * w;
  return (base * (0.7 - wA) + gk.d.achique * wA + gk.d.salto * 0.2 + gk.d.agilidad * 0.1) * rend(gk);
}
export const calidadPenal = (gk: JugSim) => (gk.d.atajapenales * 0.6 + gk.d.reflejos * 0.2 + gk.d.salto * 0.1 + gk.d.agilidad * 0.1) * rend(gk);

// Evalúa un pase del jugador ci al compañero i: dónde apuntar, qué probabilidad tiene y cuánto vale.
// Posición adelantada al momento del pase: más cerca del arco rival que la pelota y que el penúltimo rival.
export function enFueraDeJuego(m: Mundo, ci: number, i: number): boolean {
  const c = m.jug[ci];
  const t = m.jug[i];
  const eq = c.equipo;
  const ctx = m.pelota.contexto;
  if (ctx === 'corner' || ctx === 'lateral' || ctx === 'tiroArco' || ctx === 'saque') return false;
  const ut = aEquipo(eq, t.x, t.y).u;
  if (ut <= LARGO / 2 || ut <= aEquipo(eq, c.x, c.y).u) return false;
  let may = -Infinity;
  let seg = -Infinity;
  for (const r of m.jug) {
    if (r.equipo === eq) continue;
    const u = aEquipo(eq, r.x, r.y).u;
    if (u > may) {
      seg = may;
      may = u;
    } else if (u > seg) seg = u;
  }
  return ut > seg + 0.2;
}

export function evaluarPase(m: Mundo, ci: number, i: number, forzarAereo = false, sinFuera = false): OpcionPase | null {
  const c = m.jug[ci];
  const t = m.jug[i];
  const eq = c.equipo;
  const d0 = dist(c, t);
  if (d0 < 5 || d0 > 55) return null;

  // Si el receptor está adelantado, quien pasa casi siempre lo ve (a veces se equivoca)
  if (!sinFuera && enFueraDeJuego(m, ci, i) && m.rng() > 0.15 + ((100 - c.d.inteligencia) / 100) * 0.3) return null;

  const aereo = forzarAereo || d0 > DIST_AEREO;
  const v0 = (aereo ? velocidadPaseAereo(d0) : velocidadPase(d0)) * (aereo && c.posicion === 'POR' ? 1 + 0.08 * c.perfil.saqueDirecto : 1);
  const tVuelo0 = aereo ? d0 / v0 : tiempoBola(v0, ROZAMIENTO, d0);
  const lead = Math.min(tVuelo0, 2.2) * 0.8;
  const T: Vec = { x: limitar(t.x + t.vx * lead, 1, LARGO - 1), y: limitar(t.y + t.vy * lead, 1, ANCHO - 1) };
  const d = dist(c, T);
  if (d < 4) return null;

  const s = habPase(c, d) * rend(c);
  let exec = limitar(1.01 - d * 0.0042 * (1.6 - s / 100) - Math.max(0, d - 25) * 0.012, 0.3, 0.99);
  let presionC = 0;
  for (const r of m.jug) if (r.equipo !== eq && dist(r, c) < 2) presionC++;
  exec -= Math.min(0.15, 0.06 * presionC);
  if (aereo && !forzarAereo) exec -= 0.2;
  else if (aereo) exec -= 0.1;

  // ¿Alguien la corta en el camino?
  let noCorta = 1;
  if (!aereo) {
    for (const r of m.jug) {
      if (r.equipo === eq) continue;
      const sg = distSegmento(r, c, T);
      if (sg.d > 9) continue;
      const tBall = tiempoBola(v0, ROZAMIENTO, sg.t * d);
      const tOpp = Math.max(0, sg.d - 0.8) / (0.85 * vmaxEfectiva(r)) + reaccionDe(r);
      noCorta *= 1 - sigmoide((tBall - tOpp) / 0.15) * 0.7;
    }
  } else {
    let propios = 0;
    let rivales = 0;
    for (const r of m.jug) {
      if (dist(r, T) > 4) continue;
      if (r.equipo === eq) propios += pesoAereo(r) * (r === t ? 1.5 : 1);
      else rivales += pesoAereo(r);
    }
    noCorta = 1 - (rivales / (rivales + propios * 1.3 + 1e-6)) * 0.7;
  }

  // ¿Llega el receptor a tiempo?
  const tBall = aereo ? d / v0 : tiempoBola(v0, ROZAMIENTO, d);
  const tRecv = Math.max(0, dist(t, T) - 0.7) / (0.85 * vmaxEfectiva(t)) + 0.2;
  const llega = tRecv > tBall + 0.5 ? 0.6 : 1;
  const control = 0.93 + (0.07 * ctlDe(t)) / 100;
  const p = exec * noCorta * llega * control * (0.9 + 0.1 * c.conoc);

  const alfa = anguloArco(eq, T.x, T.y);
  const xgAprox = dist(T, { x: xArcoRival(eq), y: ANCHO / 2 }) < 30 ? sigmoide(-4.23 + 3.7 * alfa) * 0.8 : 0;
  let vt = valorZona(eq, T.x, T.y) + 0.4 * xgAprox;
  // Pegado a la línea de fondo el pase vale menos: es más difícil de llegar y el ángulo se cierra
  const dGolT = dist(T, { x: xArcoRival(eq), y: ANCHO / 2 });
  if (dGolT < 9) vt *= 0.6 + 0.4 * (dGolT / 9);
  let perdida = costoPerdida(eq, T.x, T.y) * 3 + 0.012;
  const avance = aEquipo(eq, T.x, T.y).u - aEquipo(eq, c.x, c.y).u;

  const k = m.tact[eq];
  let extra = 0;
  // Lo que pide el equipo y lo que le sale a este jugador según su rol
  const pf = c.perfil;
  const dd = k.directo + 2.0 * pf.vertical;
  perdida *= limitar(1 - 0.3 * (k.riesgo + pf.riesgo), 0.4, 1.6);
  if (avance > 0 && dd > 0) vt *= 1 + 0.12 * dd;
  else if (avance > 8 && dd < 0) vt *= 1 + 0.18 * Math.max(dd, -1); // juego paciente: valora menos los pases que adelantan mucho
  if (dd < 0 && d < 20) extra += 0.003 * -dd;
  if (c.posicion === 'POR') extra += aereo ? 0.06 * (pf.largo - 0.5) : d < 25 ? -0.03 * (pf.largo - 0.5) : 0; // arquero: despeje largo o juego con los pies
  if (aereo && !forzarAereo) extra += 0.012 * (k.directo + 0.5 * pf.largo);
  else if (!aereo && d < 20) extra += 0.002 * -pf.largo;
  if (avance < -3 && c.posicion !== 'POR') extra -= 0.012; // pasar para atrás vale un poco menos
  if (m.transicion[eq] > 0 && avance > 10) {
    vt *= 1 + 0.7 * k.transicion;
    // Contra un rival que defiende adelantado (por la línea que pidió o porque sus defensores suben), el contragolpe encuentra espacio a su espalda
    let sU = 0, nD = 0;
    for (const r of m.jug) if (r.equipo !== eq && r.posicion === 'DEF' && !r.expulsado) { sU += aEquipo(eq, r.x, r.y).u; nD++; }
    if (nD > 0) vt *= 1 + COSTO_LINEA_ALTA * limitar((LARGO - sU / nD - 34) / 10, 0, 1.2);
  }
  // Qué tipo de pase pide el receptor (barras de recepción) y cuánto valora el último pase quien la tiene
  if (aereo) extra += 0.014 * t.perfil.recAereo;
  // saque largo del arquero: llovido busca al que gana por arriba, directo al que la pide al pie
  if (aereo && c.posicion === 'POR') extra += 0.03 * c.perfil.saqueDirecto * (t.perfil.recPie - t.perfil.recAereo);
  else {
    if (d < 22) extra += 0.008 * t.perfil.recPie;
    if (avance > 10) extra += 0.005 * t.perfil.recEspacio;
  }
  if (aEquipo(eq, T.x, T.y).u > 75 && avance > 3) extra += 0.006 * c.perfil.asistencia;
  else if (d < 15 && avance < 3) extra += 0.004 * c.perfil.asistencia; // pivotear: descarga corta

  // Pared: con juego asociado, devolverle la pelota a quien acaba de pasarla y ya se está moviendo
  if (k.ataque < 0 && c.recibioDe === i && m.t - c.tRecibio < 4 && d < 22) extra += 0.008 * -k.ataque;

  // Plan de la posesión: por banda, o circulación paciente con cambios de frente
  const J = m.jugada[eq];
  const lateral = Math.abs(T.y - ANCHO / 2);
  let crowd = 0;
  let crowdT = 0;
  for (const r of m.jug) {
    if (r.equipo === eq) continue;
    if (dist(r, c) < 9) crowd++;
    if (dist(r, T) < 9) crowdT++;
  }
  if (J.plan === 'banda') {
    // buscar al que está en la banda elegida (y que no esté rodeado)
    if (lateral > 18 && (T.y - ANCHO / 2) * J.lado > 0) extra += 0.007 - 0.002 * crowdT;
  } else if (J.plan === 'paciente') {
    if (J.pases < 7) {
      // circular: pases cortos o hacia atrás/al costado hacia el lado con menos rivales
      if (avance < 10) extra += 0.004 + 0.002 * Math.max(0, crowd - crowdT);
      if (avance > 18) vt *= 0.85;
    } else if (avance > 10) {
      extra += 0.005; // ya movieron la defensa: ahora sí, ruptura
    }
  }
  // cambio de frente: si el costado está cargado, ir al lado opuesto libre
  if (crowd >= 3 && crowdT <= 1 && Math.abs(T.y - c.y) > 28) extra += 0.006;

  if (aereo && !forzarAereo) extra -= 0.02;
  const util = p * vt - (1 - p) * perdida + extra;
  return { idx: i, destino: T, p, vt, util, d, aereo };
}

// Hacia dónde llevar la pelota: avanza en el sentido del ataque esquivando rivales.
export function objetivoConduccion(m: Mundo, c: JugSim, largo = 10): Vec {
  const eq = c.equipo;
  const sentido = eq === 0 ? 1 : -1;
  let mejor: Vec = { x: c.x + sentido * largo, y: c.y };
  let mejorPuntaje = -Infinity;
  for (const ang of [-0.8, -0.4, 0, 0.4, 0.8]) {
    const dx = Math.cos(ang) * sentido;
    const dy = Math.sin(ang);
    const px = limitar(c.x + dx * largo, 1, LARGO - 1);
    const py = limitar(c.y + dy * largo, 1, ANCHO - 1);
    let puntaje = valorZona(eq, px, py) * 6;
    for (const r of m.jug) {
      if (r.equipo === eq) continue;
      const sg = distSegmento(r, c, { x: px, y: py });
      if (sg.d < 4) puntaje -= (4 - sg.d) * 0.25;
    }
    // no irse a la línea de fondo ni a la banda sin motivo (salvo que el plan sea atacar por la banda)
    const ladoC = Math.abs(c.y - ANCHO / 2);
    if (m.jugada[eq].plan === 'banda' && ladoC > 14) puntaje += (Math.abs(py - ANCHO / 2) - ladoC) * 0.012;
    else puntaje -= Math.abs(py - ANCHO / 2) * 0.004;
    if (puntaje > mejorPuntaje) {
      mejorPuntaje = puntaje;
      mejor = { x: px, y: py };
    }
  }
  return mejor;
}

// ¿Cuánto vale seguir conduciendo? Depende de si hay un rival adelante y de quién gana ese duelo.
export function evaluarConduccion(m: Mundo, ci: number): { util: number; p: number } {
  const c = m.jug[ci];
  const eq = c.equipo;
  const dest = objetivoConduccion(m, c, 8);
  let p = 0.97;
  for (const r of m.jug) {
    if (r.equipo === eq) continue;
    const sg = distSegmento(r, c, dest);
    if (sg.d < 3.2 && sg.t > 0.05) {
      const ataque = c.d.gambeta * 0.5 + c.d.agilidad * 0.15 + c.d.fuerza * 0.2 + c.d.control * 0.15;
      const defensa = r.d.barrida * 0.3 + r.d.marcaje * 0.25 + r.d.garra * 0.25 + r.d.anticipacion * 0.2;
      p *= limitar(sigmoide((ataque - defensa) / 12 + 1.0), 0.15, 0.97);
    }
  }
  const alfa = anguloArco(eq, dest.x, dest.y);
  const xgAprox = dist(dest, { x: xArcoRival(eq), y: ANCHO / 2 }) < 30 ? sigmoide(-4.23 + 3.7 * alfa) * 0.8 : 0;
  const vt = valorZona(eq, dest.x, dest.y) + 0.4 * xgAprox;
  let libre = true;
  for (const r of m.jug) if (r.equipo !== eq && dist(r, c) < 6) libre = false;
  const desborde = (m.jugada[eq].plan === 'banda' && Math.abs(c.y - ANCHO / 2) > 14 ? 0.004 * (c.d.gambeta / 65) : 0) + 0.01 * c.perfil.regate;
  return { util: p * vt - (1 - p) * costoPerdida(eq, c.x, c.y) + (libre ? 0.004 : 0) + desborde, p };
}
