import { ejecutarDespeje, ejecutarPase, ejecutarPenal, ejecutarTiro } from './acciones';
import { aEquipo } from './anclas';
import {
  evaluarConduccion,
  evaluarPase,
  evaluarTiro,
  pesoAereo,
  type OpcionPase,
} from './evaluar';
import { prioridadAerea } from './parada';
import { dist, limitar, xArcoRival } from './geometria';
import { ANCHO, type Mundo } from './tipos';

type Opcion =
  | { tipo: 'tiro'; util: number }
  | { tipo: 'pase'; util: number; pase: OpcionPase; centro?: boolean }
  | { tipo: 'conducir'; util: number }
  | { tipo: 'despeje'; util: number };

// Qué hace el que tiene la pelota. Cada opción tiene un valor; el que decide elige con algo de ruido:
// cuanta menos inteligencia, más se equivoca de opción.
// Devuelve true si ya pateó/pasó, false si decidió seguir conduciendo.
export function decidir(m: Mundo, ci: number): boolean {
  const c = m.jug[ci];
  const eq = c.equipo;

  // Penal: patea el que lo tiene que patear
  if (m.pelota.contexto === 'penal') {
    ejecutarPenal(m, ci);
    return true;
  }

  // Córner: centro al área, buscando al mejor de cabeza
  if (m.pelota.contexto === 'corner') {
    let mejor = -1;
    let mejorPeso = -Infinity;
    for (let i = 0; i < 22; i++) {
      const j = m.jug[i];
      if (j.equipo !== eq || i === ci || j.posicion === 'POR') continue;
      const enArea = Math.abs(j.x - xArcoRival(eq)) < 16 && Math.abs(j.y - ANCHO / 2) < 14;
      if (!enArea) continue;
      const rango = prioridadAerea(m, i);
      const peso = pesoAereo(j) + m.rng() * 15 + (rango >= 0 ? Math.max(0, 14 - 3 * rango) : 0); // los primeros de la lista son el blanco preferido (sin ser a rajatabla)
      if (peso > mejorPeso) {
        mejorPeso = peso;
        mejor = i;
      }
    }
    if (mejor >= 0) {
      ejecutarPase(m, ci, mejor, { aereo: true });
      return true;
    }
  }

  const opciones: Opcion[] = [];

  // Remate
  const dGol = dist(c, { x: xArcoRival(eq), y: ANCHO / 2 });
  const indirecto = m.pelota.contexto === 'tiroLibre' && m.indirecto;
  if (dGol < 30 && c.posicion !== 'POR' && !indirecto) {
    const info = evaluarTiro(m, c, c.x, c.y);
    let util = info.xg - 0.034 + 0.006 * c.perfil.lejos * (dGol > 18 ? 1 : 0) + 0.03 * c.perfil.tiro;
    // Remate de media distancia: a veces, con espacio y ángulo, el jugador se anima a patear de lejos
    if (dGol >= 15 && info.presion === 0 && info.bloqueadores <= 1 && !m.pelota.contexto) {
      const gana = 0.42 + (c.d.remate - 65) * 0.0015 + (c.d.aura - 50) * 0.0002 + 0.1 * c.perfil.lejos;
      if (m.rng() < limitar(gana, 0.02, 0.4)) util += 0.12;
    }
    // Con el camino libre desde media distancia a veces conviene patear antes de seguir entrando
    if (dGol >= 10 && dGol < 26 && info.bloqueadores <= 1 && info.presion <= 1) util += 0.06;
    // Volante que llega al borde del área con espacio: se anima a definir
    if (c.posicion === 'MED' && dGol >= 14 && dGol < 26 && info.presion === 0 && info.bloqueadores <= 1) util += 0.025;
    if (dGol < 8) util = util * 0.7 - 0.03; // desde muy cerca prefiere asegurar el último pase o definir con más calma
    if (dGol < 20 && info.xg < 0.07) util -= 0.03; // ángulo cerrado: mejor descargar que patear
    opciones.push({ tipo: 'tiro', util });
  }

  // Pases
  for (let i = 0; i < 22; i++) {
    const j = m.jug[i];
    if (j.equipo !== eq || i === ci) continue;
    if (m.pelota.contexto === 'lateral' && dist(j, c) > 28) continue;
    const op = evaluarPase(m, ci, i);
    if (op) opciones.push({ tipo: 'pase', util: op.util, pase: op });
  }

  // Centro al área desde la banda
  if (c.posicion !== 'POR' && dGol < (m.jugada[eq].plan === 'banda' ? 48 : 42) + 24 * Math.max(0, c.perfil.centro) + (c.posicion === 'DEF' ? 10 * Math.max(0, c.perfil.subida) : 0) + 6 * m.tact[eq].anchura && Math.abs(c.y - ANCHO / 2) > 15 && m.pelota.contexto !== 'lateral') {
    const gx = xArcoRival(eq);
    for (let i = 0; i < 22; i++) {
      const j = m.jug[i];
      if (j.equipo !== eq || i === ci || j.posicion === 'POR') continue;
      if (Math.abs(j.x - gx) > 16 || Math.abs(j.y - ANCHO / 2) > 14) continue;
      const op = evaluarPase(m, ci, i, true);
      if (op) opciones.push({ tipo: 'pase', util: op.util + 0.003 + 0.035 * c.perfil.centro + (c.posicion === 'DEF' ? 0.06 + 0.06 * Math.max(0, c.perfil.subida) : 0) + (m.jugada[eq].plan === 'banda' ? 0.01 : 0) + 0.015 * Math.max(0, m.tact[eq === 0 ? 1 : 0].compacidad), pase: op, centro: true });
    }
  }

  // Conducir (el arquero no sale con la pelota)
  // Tiro libre directo cerca del área: al arco si está de frente; si está de un costado, centro al área
  if (m.pelota.contexto === 'tiroLibre' && !m.indirecto && c.posicion !== 'POR') {
    const dG = dist(c, { x: xArcoRival(eq), y: ANCHO / 2 });
    const lat = Math.abs(c.y - ANCHO / 2);
    if (dG < 27 && lat <= 14) {
      ejecutarTiro(m, ci);
      return true;
    }
    if (dG < 40 && lat > 14) {
      let mejor = -1;
      let mejorPeso = -Infinity;
      for (let i = 0; i < 22; i++) {
        const j = m.jug[i];
        if (j.equipo !== eq || i === ci || j.posicion === 'POR') continue;
        if (Math.abs(j.x - xArcoRival(eq)) > 18 || Math.abs(j.y - ANCHO / 2) > 14) continue;
        const peso = pesoAereo(j) + m.rng() * 15;
        if (peso > mejorPeso) {
          mejorPeso = peso;
          mejor = i;
        }
      }
      if (mejor >= 0) {
        ejecutarPase(m, ci, mejor, { aereo: true });
        return true;
      }
    }
  }

  if (c.posicion !== 'POR' && !m.pelota.contexto) {
    const cond = evaluarConduccion(m, ci);
    // Adentro del área chica ya no se sigue conduciendo: hay que definir o descargar
    const cerca = dGol < 14 ? 0.01 : 0;
    opciones.push({ tipo: 'conducir', util: cond.util - cerca });
  }

  // Despeje: en el último tercio propio y apretado, es la salida segura
  if (c.posicion !== 'POR' && !m.pelota.contexto) {
    const { u: uc } = aEquipo(eq, c.x, c.y);
    if (uc < 24) {
      let presion = 0;
      for (const r of m.jug) if (r.equipo !== eq && dist(r, c) < 3) presion++;
      if (presion > 0) opciones.push({ tipo: 'despeje', util: 0.001 + 0.007 * (1 - uc / 24) });
    }
  }

  // Cerca del arco rival seguir conduciendo no puede ser lo más atractivo: define o descarga.
  // (esto evita ver a los delanteros entrar gambeteando hasta el área chica; a veces igual lo hacen)
  if (dGol < 9) {
    const otras = opciones.filter((o) => o.tipo !== 'conducir');
    if (otras.length) {
      const mejorOtra = Math.max(...otras.map((o) => o.util));
      const tope = mejorOtra - 0.01;
      for (const o of opciones) if (o.tipo === 'conducir' && o.util > tope) o.util = tope;
    }
  }

  if (opciones.length === 0) return false;

  // Elección con ruido (softmax)
  const T = 0.008 + ((100 - c.d.inteligencia) / 100) * 0.03;
  const mejorUtil = Math.max(...opciones.map((o) => o.util));
  const pesos = opciones.map((o) => Math.exp((o.util - mejorUtil) / T));
  const total = pesos.reduce((a, b) => a + b, 0);
  let r = m.rng() * total;
  let elegida = opciones[0];
  for (let k = 0; k < opciones.length; k++) {
    r -= pesos[k];
    if (r <= 0) {
      elegida = opciones[k];
      break;
    }
  }

  switch (elegida.tipo) {
    case 'tiro':
      ejecutarTiro(m, ci);
      return true;
    case 'pase':
      ejecutarPase(m, ci, elegida.pase.idx, elegida.centro ? { aereo: true } : {});
      return true;
    case 'despeje':
      ejecutarDespeje(m, ci);
      return true;
    default: {
      c.est.conducciones++;
      // Si está muy atrás y apretado, despeja en vez de arriesgar
      const { u } = aEquipo(eq, c.x, c.y);
      if (u < 14 && opciones.every((o) => o.util < -0.01)) {
        ejecutarDespeje(m, ci);
        return true;
      }
      return false;
    }
  }
}

