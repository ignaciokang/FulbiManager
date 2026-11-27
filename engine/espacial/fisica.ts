import type { Jugador } from '../tipos';
import { consumoTotalPartido } from '../forma';
import { ANCHO, LARGO, type JugSim, type Vec } from './tipos';

// De las stats a capacidades físicas reales (m/s, m/s²).
export function capacidades(j: Jugador) {
  return {
    vmax: 6.0 + (j.velocidad / 99) * 3.4, // 1 -> ~6 m/s (21 km/h), 99 -> 9.4 m/s (34 km/h)
    acel: 3.2 + (j.velocidad * 0.4 + j.agilidad * 0.6) * 0.028, // aceleración máxima
    // Puntos de energía por segundo a ritmo medio (2 m/s): el partido completo gasta lo mismo que el motor de forma.
    drenaje: consumoTotalPartido(j) / (90 * 60),
  };
}

// La fatiga recorta la velocidad máxima disponible.
export function vmaxEfectiva(p: JugSim): number {
  return p.vmax * (0.85 + 0.15 * (p.energia / 100)) * p.factor * p.boost;
}

// Velocidad a la que conviene ir hacia un objetivo: trota si está lejos, camina si está cerca, frena al llegar.
function velocidadDeseada(p: JugSim, dist: number): number {
  const tope = vmaxEfectiva(p);
  if (p.urgente) return Math.min(tope, dist * 2.2);
  const crucero = Math.min(tope * 0.85, 1.2 + dist * 0.12);
  return Math.min(crucero, dist * 1.2);
}

// Un paso de física: acelera hacia el objetivo respetando aceleración, velocidad máxima y fatiga.
export function moverHacia(p: JugSim, obj: Vec, dt: number): void {
  const dx = obj.x - p.x;
  const dy = obj.y - p.y;
  const dist = Math.sqrt((dx) ** 2 + (dy) ** 2);
  const vel = dist > 1e-6 ? velocidadDeseada(p, dist) : 0;
  const deseadoX = dist > 1e-6 ? (dx / dist) * vel : 0;
  const deseadoY = dist > 1e-6 ? (dy / dist) * vel : 0;

  let ax = deseadoX - p.vx;
  let ay = deseadoY - p.vy;
  const mod = Math.sqrt((ax) ** 2 + (ay) ** 2);
  // Frenar es más fácil que acelerar
  const frenando = vel < Math.sqrt((p.vx) ** 2 + (p.vy) ** 2);
  const limite = p.acel * p.boost * (frenando ? 1.5 : 1) * dt;
  if (mod > limite) {
    ax = (ax / mod) * limite;
    ay = (ay / mod) * limite;
  }
  p.vx += ax;
  p.vy += ay;

  const v = Math.sqrt((p.vx) ** 2 + (p.vy) ** 2);
  const tope = vmaxEfectiva(p);
  if (v > tope) {
    p.vx *= tope / v;
    p.vy *= tope / v;
  }

  p.x += p.vx * dt;
  p.y += p.vy * dt;
  // Los límites de la cancha frenan al jugador
  if (p.x < 0 || p.x > LARGO) {
    p.x = Math.min(LARGO, Math.max(0, p.x));
    p.vx = 0;
  }
  if (p.y < 0 || p.y > ANCHO) {
    p.y = Math.min(ANCHO, Math.max(0, p.y));
    p.vy = 0;
  }
  const paso = Math.sqrt((p.vx) ** 2 + (p.vy) ** 2) * dt;
  p.distancia += paso;

  const vAct = Math.sqrt((p.vx) ** 2 + (p.vy) ** 2);
  if (vAct > 0.5) {
    // gira suavemente hacia donde corre
    p.dirX += (p.vx / vAct - p.dirX) * 0.25;
    p.dirY += (p.vy / vAct - p.dirY) * 0.25;
    const n = Math.sqrt((p.dirX) ** 2 + (p.dirY) ** 2) || 1;
    p.dirX /= n;
    p.dirY /= n;
  }

  // Gasto de energía: caminar casi no cansa, correr rápido cansa de forma no lineal.
  const costo = vAct < 1 ? 0.25 : Math.pow(vAct / 2.4, 1.6);
  p.energia = Math.max(0, p.energia - p.drenaje * costo * dt);
}

export function esSprint(p: JugSim): boolean {
  return Math.sqrt((p.vx) ** 2 + (p.vy) ** 2) > 0.8 * p.vmax;
}
