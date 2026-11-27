import { buscarFlecha } from '../roles';
import { aEquipo, aMundo } from './anclas';
import { objetivoConduccion, pesoAereo, reaccionDe } from './evaluar';
import { vmaxEfectiva } from './fisica';
import { dist, limitar, ROZAMIENTO, tiempoBola, xArcoPropio } from './geometria';
import { cabeceadores } from './parada';
import { ANCHO, DT, LARGO, type JugSim, type Mundo, type Vec } from './tipos';

// Cuánto sigue cada línea a la pelota (compactación) y cuánto de lado.
const SEGUIR_U = { POR: 0, DEF: 0.5, MED: 0.55, DEL: 0.45 } as const;
const SEGUIR_V = { POR: 0, DEF: 0.38, MED: 0.35, DEL: 0.3 } as const;
// Ventaja natural de cada zona en el eje "defensor (-1) ... delantero (+1)"
const ADELANTE_NATURAL = { POR: -1, DEF: -1, MED: 0, DEL: 1 } as const;

// Posición ideal del jugador sin tener en cuenta presión ni apoyo: formación + roles + flechas + dónde está la pelota.
export function calcularAncla(m: Mundo, j: JugSim): Vec {
  const bola = aEquipo(j.equipo, m.pelota.x, m.pelota.y);
  const ataca = m.posesion === j.equipo;

  if (j.posicion === 'POR') {
    // Barra "sale a cortar" (anticipo): juega más adelantado; "mantiene el arco": pegado a la línea
    const sal = j.perfil.anticipo;
    const u = 3.5 + Math.max(0, bola.u - 55) * 0.08 + (ataca ? 2 : 0) + (sal > 0 ? 5 * sal : 2.5 * sal) * (bola.u < 70 ? 1 : 0.5);
    const v = ANCHO / 2 + limitar((bola.v - ANCHO / 2) * (bola.u < 25 ? 0.3 : 0.18), -6, 6);
    const p = aMundo(j.equipo, u, v);
    return { x: p.x, y: p.y };
  }

  const z = j.posicion;
  const bU = j.baseU;
  const bV = j.baseV;
  // Posicionamiento: quien se ubica bien acompaña mejor a la pelota (más compacto) y no se desacomoda
  const est = limitar((j.d.posicionamiento - 65) / 10, -1, 1);
  let u = bU + (bola.u - LARGO / 2) * SEGUIR_U[z] * (1 + 0.2 * est);
  // El bloque sube cuando se tiene la pelota y baja cuando no (los delanteros se quedan más arriba).
  const k = m.tact[j.equipo];
  u += ataca ? (z === 'DEL' ? 4 : 7) + 5 * k.linea * (z === 'DEL' ? 0.5 : 1) : (z === 'DEL' ? -2 : z === 'MED' ? -4 : -6) + 6 * k.linea * (z === 'DEL' ? 0.3 : 1);
  // Instrucción de rol: unos suben más y otros se quedan atrás cuando su equipo ataca
  if (ataca) u += 7 * j.perfil.subida - 8 * j.perfil.caida;
  if (ataca && z === 'DEF') u += 9 * Math.max(0, j.perfil.subida); // laterales y carrileros que suben llegan más arriba
  else u -= 6 * j.perfil.repliegue - (j.posicion === 'DEF' ? 3 * j.perfil.anticipo : 0);
  // Ataque por banda: los del costado elegido suben y se abren para participar
  if (ataca) {
    const Jp = m.jugada[j.equipo];
    if (Jp.plan === 'banda' && (bV - ANCHO / 2) * Jp.lado > 12) u += 5;
  }
  // Transición: tras ganar la pelota, el equipo que contraataca sube rápido
  if (m.transicion[j.equipo] > 0 && k.transicion > 0 && z !== 'DEF') u += 16 * k.transicion * (z === 'DEL' ? 1 : 0.5) * Math.min(1, m.transicion[j.equipo] / 2);

  // Costo de subir: si se pierde la pelota, los defensores que habían subido tardan en volver y dejan espacio atrás
  const rival = (1 - j.equipo) as 0 | 1;
  if (!ataca && z === 'DEF' && m.transicion[rival] > 0) u += 22 * Math.max(0, j.perfil.subida) * Math.min(1, m.transicion[rival] / 3);

  // Roles y flechas: quien tiene más aporte ofensivo que lo normal para su zona se adelanta.
  const delta = j.rol.ata - j.rol.def - ADELANTE_NATURAL[z];
  u += delta * (ataca ? 8 : 3);
  let v = ANCHO / 2 + (bV - ANCHO / 2) * (ataca ? 1.05 + 0.2 * k.anchura : 0.88 + 0.1 * k.anchura) + (bola.v - ANCHO / 2) * SEGUIR_V[z] * (1 + 0.2 * est);
  if (ataca && m.jugada[j.equipo].plan === 'banda' && (bV - ANCHO / 2) * m.jugada[j.equipo].lado > 12) v += m.jugada[j.equipo].lado * 4;
  // Abrirse a la banda (+) o cerrarse hacia el centro (-), del lado donde juega
  v += 5 * j.perfil.ancho * (bV >= ANCHO / 2 ? 1 : -1);
  for (const id of j.flechas) {
    const f = buscarFlecha(id);
    if (!f) continue;
    u += -f.dy * (ataca ? 5 : 1.5);
    v += f.dx * (ataca ? 4 : 1);
  }

  // Libertad de movimiento: el ancla se corre hacia el espacio libre más cercano (con tope de radio)
  if (j.perfil.libertad > 0.05) {
    const R = 14 * j.perfil.libertad;
    let mejor = { du: 0, dv: 0 };
    let mejorP = -Infinity;
    for (const [du, dv] of [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R]]) {
      const cu = limitar(u + du, 8, LARGO - 3);
      const cv = limitar(v + dv, 2, ANCHO - 2);
      const w = aMundo(j.equipo, cu, cv);
      let libre = 12;
      for (const r of m.jug) if (r.equipo !== j.equipo && !r.expulsado) libre = Math.min(libre, Math.hypot(r.x - w.x, r.y - w.y));
      const p = libre - 0.08 * Math.hypot(cu - bola.u, cv - bola.v) - 0.04 * Math.hypot(du, dv);
      if (p > mejorP) {
        mejorP = p;
        mejor = { du, dv };
      }
    }
    j.libU += (mejor.du - j.libU) * 0.15;
    j.libV += (mejor.dv - j.libV) * 0.15;
    u += j.libU;
    v += j.libV;
  }
  // Barra de equipo "compacidad": el bloque se junta alrededor de la pelota, a lo largo y a lo ancho (compacto), o se estira y se separa (abierto)
  u += (bola.u - u) * 0.07 * k.compacidad;
  v += (bola.v - v) * 0.04 * k.compacidad; // bloque cerrado también a lo ancho: se juntan hacia el lado de la pelota; abierto: se separan
  // Juego asociado: quien acaba de dar un pase se mueve al espacio para ofrecerse de nuevo (pared / triangulación)
  if (ataca && k.ataque < 0 && z !== 'DEF' && m.t - j.tPaso < 2.5) {
    const s = -k.ataque;
    u += 8 * s;
    v += (v < ANCHO / 2 ? 1 : -1) * 3 * s;
  }
  // Juego asociado (barra de ataque hacia posesión): los compañeros cercanos al portador se ofrecen para el pase corto
  if (ataca && k.ataque < 0) {
    const du = bola.u - u;
    const dv = bola.v - v;
    const d = Math.hypot(du, dv);
    if (d > 9 && d < 32) {
      const f = 0.22 * -k.ataque * (1 - (d - 9) / 23) * (z === 'DEF' ? 0.5 : 1);
      u += du * f;
      v += dv * f;
    }
  }
  // Se desacomoda un poco según su posicionamiento; el arquero con comando ordena a los defensores
  {
    const gkProp = m.jug[j.equipo === 0 ? 0 : 11];
    const cmd = z === 'DEF' ? limitar((gkProp.d.comando - 65) / 10, -1, 1) : 0;
    const err = (1 - est) * 0.5 * (1 - 0.3 * cmd);
    u += err * 2.2 * Math.sin(m.t / 6 + j.idx * 2.1);
    v += err * 2.2 * Math.cos(m.t / 8 + j.idx * 1.3);
  }
  u = limitar(u, z === 'DEL' && !ataca ? 30 : 8, LARGO - 6);
  if (m.reinicio?.tipo === 'saque') u = Math.min(u, 47);
  v = limitar(v, 2, ANCHO - 2);
  if (j.conoc < 1) {
    // No conoce el puesto: llega tarde a su zona y se desacomoda
    const e = 1 - j.conoc;
    u += e * (-2 + 3 * Math.sin(m.t / 7 + j.idx));
    v += e * 3 * Math.cos(m.t / 9 + j.idx * 1.7);
  }
  const p = aMundo(j.equipo, u, v);
  return { x: p.x, y: p.y };
}

// Punto de la trayectoria de la pelota donde este jugador puede llegar primero, y por cuánto margen
// (negativo = llega antes que la pelota). Los pases por arriba terminan en su destino.
export function puntoEncuentro(m: Mundo, j: JugSim): { x: number; y: number; margen: number } {
  const b = m.pelota;
  const v = Math.sqrt((b.vx) ** 2 + (b.vy) ** 2);
  const react = reaccionDe(j);
  const vj = 0.85 * vmaxEfectiva(j);
  if (v < 0.3) {
    return { x: b.x, y: b.y, margen: Math.max(0, dist(j, b) - 0.7) / vj + react };
  }
  const ux = b.vx / v;
  const uy = b.vy / v;
  const aereo = b.tipo === 'pase' && b.aereo;
  const a = aereo ? 0 : ROZAMIENTO;
  let largo = aereo ? dist(b, b.destino) : Math.min((v * v) / (2 * ROZAMIENTO), 60);
  largo = Math.max(largo, 0.5);
  let mejor = { x: b.x, y: b.y, margen: Infinity };
  for (let s = 0; s <= largo + 1e-6; s += 1) {
    const px = limitar(b.x + ux * s, 0, LARGO);
    const py = limitar(b.y + uy * s, 0, ANCHO);
    const tB = tiempoBola(v, a, s);
    if (!Number.isFinite(tB)) break;
    const tJ = Math.max(0, Math.sqrt((j.x - px) ** 2 + (j.y - py) ** 2) - 0.7) / vj + react;
    const margen = tJ - tB;
    if (margen <= 0) return { x: px, y: py, margen };
    if (margen < mejor.margen) mejor = { x: px, y: py, margen };
  }
  return mejor;
}

// Posiciones en el área para un córner (metros desde la línea de fondo, y)
const SPOTS_ATAQUE = [
  [7, 34],
  [10, 29],
  [10, 39],
  [13, 34],
];
const SPOTS_DEFENSA = [
  [4, 30],
  [4, 38],
  [7, 27],
  [7, 41],
  [9, 34],
  [11, 31],
  [11, 37],
];

// Decide, para cada jugador, a dónde quiere ir y con qué urgencia. No mueve a nadie.
export function decidirMovimiento(m: Mundo): void {
  const b = m.pelota;
  const tick = Math.round(m.t / DT);
  for (let k = 0; k < 22; k++) {
    const j = m.jug[k];
    // Las anclas cambian despacio: se recalculan cada 3 ticks (escalonado), salvo en reanudaciones
    if (m.reinicio || !j.ancla || (tick + k) % 3 === 0) j.ancla = calcularAncla(m, j);
    j.objetivo = { ...j.ancla };
    j.estado = 'ancla';
    j.urgente = false;
    j.factor = 1;
    j.boost = 1;
  }

  const ocupado = new Set<number>();
  const marcar = (i: number, obj: Vec, estado: JugSim['estado'], urgente = true) => {
    const j = m.jug[i];
    j.objetivo = { x: obj.x, y: obj.y };
    j.estado = estado;
    j.urgente = urgente;
    ocupado.add(i);
  };

  const r = m.reinicio;
  if (r) {
    marcar(r.tomador, { x: r.x - (r.equipo === 0 ? 0.8 : -0.8), y: r.y }, 'saca', true);
    if (r.tipo === 'penal') {
      // todos fuera del área, el arquero sobre la línea
      const gxAt = r.equipo === 0 ? LARGO : 0;
      const s = r.equipo === 0 ? -1 : 1;
      const rival: 0 | 1 = r.equipo === 0 ? 1 : 0;
      const arq = rival === 0 ? 0 : 11;
      marcar(arq, { x: gxAt + s * 0.5, y: ANCHO / 2 }, 'ancla', false);
      const resto = m.jug.map((j, i) => ({ j, i })).filter(({ j, i }) => j.posicion !== 'POR' && i !== r.tomador);
      resto.forEach(({ i }, k) => {
        const y = 12 + (k * 44) / Math.max(1, resto.length - 1);
        marcar(i, { x: gxAt + s * 21, y }, 'ancla', false);
      });
    } else if (r.tipo === 'tiroLibre') {
      const gxAt = r.equipo === 0 ? LARGO : 0;
      const dGol = Math.sqrt((gxAt - r.x) ** 2 + (ANCHO / 2 - r.y) ** 2);
      const rival: 0 | 1 = r.equipo === 0 ? 1 : 0;
      if (dGol < 32) {
        // barrera a 9,15 m sobre la línea hacia el arco
        const dx = (gxAt - r.x) / dGol;
        const dy = (ANCHO / 2 - r.y) / dGol;
        const nx = -dy;
        const ny = dx;
        const barrera = m.jug
          .map((j, i) => ({ j, i }))
          .filter(({ j }) => j.equipo === rival && j.posicion !== 'POR')
          .sort((a, c) => dist(a.j, { x: r.x, y: r.y }) - dist(c.j, { x: r.x, y: r.y }))
          .slice(0, dGol < 22 ? 4 : 3);
        barrera.forEach(({ i }, k) => {
          const off = (k - (barrera.length - 1) / 2) * 0.9;
          marcar(i, { x: r.x + dx * 9.5 + nx * off, y: r.y + dy * 9.5 + ny * off }, 'ancla', false);
        });
        const gxRival = gxAt;
        const s = r.equipo === 0 ? -1 : 1;
        const atac = cabeceadores(m, r.equipo, [r.tomador], 3).map((i) => ({ i }));
        atac.forEach(({ i }, k) => marcar(i, { x: gxRival + s * SPOTS_ATAQUE[k][0] * 1.3, y: SPOTS_ATAQUE[k][1] }, 'ancla', false));
      }
    }
    if (r.tipo === 'corner') {
      const gx = r.equipo === 0 ? LARGO : 0;
      const s = r.equipo === 0 ? -1 : 1;
      const atacantes = cabeceadores(m, r.equipo, [r.tomador], SPOTS_ATAQUE.length).map((i) => ({ i }));
      atacantes.forEach(({ i }, k) => marcar(i, { x: gx + s * SPOTS_ATAQUE[k][0], y: SPOTS_ATAQUE[k][1] }, 'ancla', false));
      const rival: 0 | 1 = r.equipo === 0 ? 1 : 0;
      const defensores = cabeceadores(m, rival, [], SPOTS_DEFENSA.length).map((i) => ({ i }));
      defensores.forEach(({ i }, k) => marcar(i, { x: gx + s * SPOTS_DEFENSA[k][0], y: SPOTS_DEFENSA[k][1] }, 'ancla', false));
    }
  } else if (b.tipo === 'portada') {
    const c = m.jug[b.portador];
    if (c.posicion !== 'POR' && !b.contexto) {
      marcar(b.portador, objetivoConduccion(m, c), 'porta', false);
      c.factor = 0.8 + (0.1 * c.d.tecnica) / 100;
    } else {
      marcar(b.portador, { x: c.x, y: c.y }, 'porta', false);
    }
  } else if (b.tipo === 'pase' && b.receptor >= 0) {
    const rec = m.jug[b.receptor];
    const pe = puntoEncuentro(m, rec);
    marcar(b.receptor, pe, 'recibe');
    const eqPase = m.jug[b.ultimo].equipo;
    if (b.aereo) {
      // los que están cerca del lugar donde cae van a disputarla
      const cerca = m.jug
        .map((j, i) => ({ j, i, d: dist(j, b.destino) }))
        .filter(({ j, i, d }) => i !== b.receptor && d < 9 && j.posicion !== 'POR')
        .sort((a, c) => a.d - c.d)
        .slice(0, 4);
      for (const { i } of cerca) marcar(i, b.destino, 'intercepta');
    } else {
      const rivales = m.jug
        .map((j, i) => ({ j, i }))
        .filter(({ j }) => j.equipo !== eqPase)
        .map(({ j, i }) => ({ i, pe: puntoEncuentro(m, j) }))
        .filter((x) => x.pe.margen < 0.3)
        .sort((a, c) => a.pe.margen - c.pe.margen)
        .slice(0, 2);
      for (const { i, pe: p } of rivales) marcar(i, p, 'intercepta');
    }
  } else if (b.tipo === 'tiro' && b.plan) {
    const eq = m.jug[b.plan.tirador].equipo;
    const gk = m.jug[eq === 0 ? 11 : 0];
    marcar(eq === 0 ? 11 : 0, { x: gk.x, y: b.plan.destino.y }, 'intercepta');
    gk.boost = 2.2;
  } else if (b.tipo === 'libre') {
    const px = limitar(b.x + b.vx * 0.5, 0, LARGO);
    const py = limitar(b.y + b.vy * 0.5, 0, ANCHO);
    for (const eq of [0, 1] as const) {
      let mejor = -1;
      let dMin = Infinity;
      for (let i = 0; i < 22; i++) {
        const j = m.jug[i];
        if (j.equipo !== eq) continue;
        // el arquero solo sale si la pelota está en su área
        if (j.posicion === 'POR') {
          const sal = Math.max(0, j.perfil.anticipo);
          const enArea = Math.abs(b.x - xArcoPropio(eq)) < 16 + 10 * sal && Math.abs(b.y - ANCHO / 2) < 20 + 6 * sal;
          if (!enArea) continue;
        }
        const d = Math.sqrt((j.x - px) ** 2 + (j.y - py) ** 2);
        if (d < dMin) {
          dMin = d;
          mejor = i;
        }
      }
      if (mejor >= 0 && dMin < 40) marcar(mejor, { x: px, y: py }, 'persigue');
    }
  }

  // Comportamiento de equipo: presión y apoyo
  if (!r && (b.tipo === 'portada' || b.tipo === 'pase' || b.tipo === 'libre')) {
    for (const eq of [0, 1] as const) {
      const ataca = m.posesion === eq;
      const uBola = aEquipo(eq, b.x, b.y).u;
      // Disciplina de zona: los delanteros no bajan a presionar al fondo de su propia cancha
      const campo = m.jug.map((j, i) => ({ j, i })).filter(({ j, i }) => j.equipo === eq && j.posicion !== 'POR' && !ocupado.has(i) && (ataca || j.posicion !== 'DEL' || uBola > 38));
      const centro: Vec = { x: b.x, y: b.y };
      if (!ataca && b.tipo === 'portada') {
        const orden = [...campo].sort((a, c) => dist(a.j, centro) * (1 - 0.15 * a.j.perfil.presion) - dist(c.j, centro) * (1 - 0.15 * c.j.perfil.presion));
        const p1 = orden[0];
        const p2 = orden[1];
        const kt = m.tact[eq];
        const contra = m.t - m.tPerdida[eq] < 4 ? 1.4 : 1;
        if (p1 && dist(p1.j, centro) < (10 + p1.j.garra * 0.1) * (1 + 0.3 * kt.presion) * contra * (1 + 0.3 * p1.j.perfil.presion) * (1 + 0.4 * p1.j.perfil.anticipo)) {
          marcar(p1.i, { x: b.x + b.vx * 0.3, y: b.y + b.vy * 0.3 }, 'presiona');
        }
        if (p2 && dist(p2.j, centro) < 12) {
          const arco = aMundo(eq, 0, ANCHO / 2);
          const dx = arco.x - b.x;
          const dy = arco.y - b.y;
          const n = Math.sqrt((dx) ** 2 + (dy) ** 2) || 1;
          marcar(p2.i, { x: b.x + (dx / n) * 5, y: b.y + (dy / n) * 5 }, 'cubre', false);
        }
      } else if (ataca && (b.tipo === 'portada' || b.tipo === 'pase')) {
        const sentido = eq === 0 ? 1 : -1;
        const orden = [...campo].sort((a, c) => dist(a.j, centro) - dist(c.j, centro)).slice(0, 3);
        for (const { i, j } of orden) {
          const lado = j.y < b.y ? -1 : 1;
          const atras = m.jugada[eq].plan === 'paciente' && m.jugada[eq].pases < 7;
          const punto = { x: b.x + sentido * (atras ? -5 : 4), y: limitar(b.y + lado * 9, 3, ANCHO - 3) };
          j.objetivo = { x: (j.ancla.x + punto.x) / 2, y: (j.ancla.y + punto.y) / 2 };
          j.estado = 'apoya';
          ocupado.add(i);
        }
      }
    }
  }

  // Marcaje (zonal ↔ hombre a hombre) y desmarques
  if (!r && b.tipo === 'portada') {
    for (const eq of [0, 1] as const) {
      const k = m.tact[eq];
      const rivales = m.jug.map((x, i) => ({ x, i })).filter(({ x, i }) => x.equipo !== eq && x.posicion !== 'POR' && i !== b.portador);
      if (m.posesion !== eq) {
        const usados = new Set<number>();
        for (let i = 0; i < 22; i++) {
          const j = m.jug[i];
          const estM = limitar((j.d.marcaje - 65) / 10, -1, 1);
          const marcaJ = Math.max(0, Math.min(1, k.marcaje + 0.5 * j.perfil.marca + 0.12 * estM));
          if (j.equipo !== eq || j.posicion === 'POR' || j.posicion === 'DEL' || ocupado.has(i) || marcaJ <= 0) continue;
          let mejor: { x: JugSim; i: number } | null = null;
          let md = 14 + 2 * estM;
          for (const rv of rivales) {
            if (usados.has(rv.i)) continue;
            const dd = dist(rv.x, j.ancla);
            if (dd < md) { md = dd; mejor = rv; }
          }
          if (!mejor) continue;
          usados.add(mejor.i);
          const arco = aMundo(eq, 0, ANCHO / 2);
          const dx = arco.x - mejor.x.x;
          const dy = arco.y - mejor.x.y;
          const n = Math.sqrt((dx) ** 2 + (dy) ** 2) || 1;
          // un buen marcador se pega más; uno flojo deja metros
          const sep = 2 - 0.7 * estM;
          const pm = { x: mejor.x.x + (dx / n) * sep, y: mejor.x.y + (dy / n) * sep };
          const w = Math.min(1, marcaJ * (j.posicion === 'DEF' ? 1 : 0.7) * (1 + 0.15 * estM));
          j.objetivo = { x: limitar(j.ancla.x + (pm.x - j.ancla.x) * w, 1, LARGO - 1), y: limitar(j.ancla.y + (pm.y - j.ancla.y) * w, 1, ANCHO - 1) };
        }
      } else if (b.portador >= 0 && aEquipo(eq, b.x, b.y).u > 30) {
        const cj = m.jug[b.portador];
        const cu = aEquipo(eq, cj.x, cj.y).u;
        const lado = cj.y > ANCHO / 2 ? 1 : -1;
        const sentido = eq === 0 ? 1 : -1;
        const gx = eq === 0 ? LARGO : 0;
        const ancho = Math.abs(cj.y - ANCHO / 2) > 14 && cj.posicion !== 'POR';
        // Solapamiento: un compañero del mismo costado, más atrás, sube por fuera del que lleva la pelota
        if (ancho && m.jugada[eq].plan === 'banda' && cu > 35) {
          let mej = -1;
          let md = 40;
          for (let i = 0; i < 22; i++) {
            const j = m.jug[i];
            if (j.equipo !== eq || j.expulsado || j.posicion === 'POR' || ocupado.has(i) || i === b.portador) continue;
            if ((j.y - ANCHO / 2) * lado < 8 || aEquipo(eq, j.x, j.y).u > cu + 4 || j.perfil.solapa < -0.3) continue;
            const dd = dist(j, cj) - 12 * j.perfil.solapa;
            if (dd < md) { md = dd; mej = i; }
          }
          if (mej >= 0) {
            const jj = m.jug[mej];
            jj.objetivo = { x: limitar(cj.x + sentido * 11, 3, LARGO - 3), y: lado > 0 ? ANCHO - 5 : 5 };
            jj.estado = 'desmarca';
            jj.urgente = true;
            ocupado.add(mej);
          }
        }
        // Llegada al área para el centro: primer y segundo palo
        if (ancho && cu > 60 && m.jugada[eq].plan === 'banda') {
          const cand = m.jug
            .map((j, i) => ({ j, i }))
            .filter(({ j, i }) => j.equipo === eq && !j.expulsado && j.posicion !== 'POR' && j.posicion !== 'DEF' && i !== b.portador && !ocupado.has(i) && j.perfil.area > -0.3)
            .sort((a, c) => Math.abs(gx - a.j.x) - 10 * a.j.perfil.area - (Math.abs(gx - c.j.x) - 10 * c.j.perfil.area))
            .slice(0, 2);
          cand.forEach(({ i }, k) => {
            const j = m.jug[i];
            j.objetivo = { x: gx - sentido * (k === 0 ? 10 : 14), y: ANCHO / 2 + (k === 0 ? lado * 4 : -lado * 7) };
            j.estado = 'desmarca';
            j.urgente = true;
            ocupado.add(i);
          });
        }
        let ultima = 0;
        for (const rv of rivales) if (rv.x.posicion !== 'POR') ultima = Math.max(ultima, aEquipo(eq, rv.x.x, rv.x.y).u);
        if (ultima > 0) {
          for (let i = 0; i < 22; i++) {
            const j = m.jug[i];
            if (j.equipo !== eq || (j.posicion !== 'DEL' && !(j.posicion === 'MED' && j.perfil.desmarque > 0.5)) || j.perfil.desmarque < -0.3 || ocupado.has(i) || i === b.portador) continue;
            const a = aEquipo(eq, j.ancla.x, j.ancla.y);
            const uT = Math.max(a.u, ultima - 1.2);
            const w = limitar(0.3 + 0.4 * ((j.d.inteligencia + j.d.posicionamiento) / 200) + 0.15 * j.perfil.desmarque, 0.1, 0.9);
            const p = aMundo(eq, a.u + (Math.min(uT, LARGO - 9) - a.u) * w, a.v);
            j.objetivo = { x: p.x, y: p.y };
            j.estado = 'desmarca';
          }
        }
      }
    }
  }

  // Separación: dos compañeros no ocupan el mismo lugar.
  if (!r || !['corner', 'penal', 'tiroLibre'].includes(r.tipo)) {
    for (const eq of [0, 1] as const) {
      const propios = m.jug.filter((j) => j.equipo === eq);
      for (let a = 0; a < propios.length; a++) {
        for (let c = a + 1; c < propios.length; c++) {
          const A = propios[a];
          const B = propios[c];
          const d = dist(A.objetivo, B.objetivo);
          if (d < 4 && A.estado !== 'recibe' && B.estado !== 'recibe' && A.estado !== 'saca' && B.estado !== 'saca' && !(A.estado === 'presiona' && B.estado === 'presiona')) {
            const dx = A.objetivo.x - B.objetivo.x || (a - c) * 0.01;
            const dy = A.objetivo.y - B.objetivo.y || 0.01;
            const n = Math.sqrt((dx) ** 2 + (dy) ** 2);
            const e = (4 - d) * 0.5;
            A.objetivo = { x: A.objetivo.x + (dx / n) * e, y: A.objetivo.y + (dy / n) * e };
            B.objetivo = { x: B.objetivo.x - (dx / n) * e, y: B.objetivo.y - (dy / n) * e };
          }
        }
      }
    }
  }

  // Festejo: el goleador corre hacia la esquina, algunos compañeros se le juntan y después todos vuelven a su mitad
  if (m.celebracion && r?.tipo === 'saque') {
    const { t, goleador, equipo } = m.celebracion;
    const g = m.jug[goleador];
    const gx = equipo === 0 ? LARGO : 0;
    const s = equipo === 0 ? -1 : 1;
    const festejando = t > 5;
    if (festejando) {
      const spot = { x: gx + s * 7, y: g.y < ANCHO / 2 ? 5 : ANCHO - 5 };
      marcar(goleador, spot, 'ancla', true);
      m.jug[goleador].factor = 0.9;
      const cerca = m.jug
        .map((j, i) => ({ j, i, d: dist(j, g) }))
        .filter(({ j, i }) => j.equipo === equipo && i !== goleador && j.posicion !== 'POR' && !j.expulsado)
        .sort((a, c) => a.d - c.d)
        .slice(0, 4);
      cerca.forEach(({ i }, k) => {
        const ang = (k / 4) * Math.PI * 2 + 0.6;
        marcar(i, { x: spot.x + Math.cos(ang) * 2.4, y: spot.y + Math.sin(ang) * 2.4 }, 'ancla', true);
      });
    } else {
      // vuelta a posición: los que festejaron regresan rápido
      for (let i = 0; i < 22; i++) {
        const j = m.jug[i];
        if (j.equipo === equipo && !j.expulsado && j.posicion !== 'POR' && (equipo === 0 ? j.x > LARGO / 2 : j.x < LARGO / 2)) j.urgente = true;
      }
    }
  }

  // Los atacantes se ubican a la altura del penúltimo rival (o de la pelota): no se meten en posición adelantada a propósito
  if (!r && (b.tipo === 'portada' || b.tipo === 'pase')) {
    const eq = m.posesion;
    let may = -Infinity;
    let seg = -Infinity;
    for (const x of m.jug) {
      if (x.equipo === eq) continue;
      const u = aEquipo(eq, x.x, x.y).u;
      if (u > may) {
        seg = may;
        may = u;
      } else if (u > seg) seg = u;
    }
    const lim = Math.max(aEquipo(eq, b.x, b.y).u, seg) + 1.5;
    for (let i = 0; i < 22; i++) {
      const j = m.jug[i];
      if (j.equipo !== eq || j.expulsado || j.posicion === 'POR' || i === b.portador || i === b.receptor) continue;
      const o = aEquipo(eq, j.objetivo.x, j.objetivo.y);
      if (o.u > lim) {
        const p = aMundo(eq, lim, o.v);
        j.objetivo = { x: p.x, y: p.y };
      }
    }
  }

  // Nadie se mete a buscar algo fuera de la cancha.
  for (const j of m.jug) {
    if (j.expulsado) {
      j.objetivo = { x: j.x, y: j.y };
      continue;
    }
    j.objetivo = { x: limitar(j.objetivo.x, 0.5, LARGO - 0.5), y: limitar(j.objetivo.y, 0.5, ANCHO - 0.5) };
  }
}
