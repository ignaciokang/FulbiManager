import { dist, distSegmento, gauss, limitar, xArcoRival } from './geometria';
import {
  DIST_AEREO,
  enFueraDeJuego,
  evaluarPase,
  evaluarTiro,
  calidadAtajada,
  calidadPenal,
  habPase,
  rend,
  velocidadPase,
  velocidadPaseAereo,
} from './evaluar';
import { ANCHO, MEDIO_ARCO, type JugSim, type Mundo, type PlanTiro } from './tipos';

// Escala global de la probabilidad de gol de un remate (calibración contra partidos reales)
const K_GOL = 0.72;

// El pase sale con el error propio de quien lo da: cuanto mejor técnica y menor distancia, más preciso.
export function ejecutarPase(m: Mundo, ci: number, i: number, opciones: { aereo?: boolean } = {}): void {
  const c = m.jug[ci];
  const op = evaluarPase(m, ci, i, false, true);
  const t = m.jug[i];
  const fuera = enFueraDeJuego(m, ci, i);
  const ctx0 = m.pelota.contexto;
  const T = op ? op.destino : { x: t.x, y: t.y };
  const d = dist(c, T);
  const aereo = opciones.aereo ?? d > DIST_AEREO;
  const s = habPase(c, d) * rend(c);
  const sigma = (0.012 + (1 - s / 100) * 0.05 + d * 0.0006) * (1 + 1.2 * (1 - c.conoc));
  const ang = Math.atan2(T.y - c.y, T.x - c.x) + gauss(m.rng) * sigma;
  const v0 = (aereo ? velocidadPaseAereo(d) : velocidadPase(d)) * (aereo && c.posicion === 'POR' ? 1 + 0.08 * c.perfil.saqueDirecto : 1) * (1 + gauss(m.rng) * 0.03);
  const b = m.pelota;
  b.x = c.x + Math.cos(ang) * 0.6;
  b.y = c.y + Math.sin(ang) * 0.6;
  b.vx = Math.cos(ang) * v0;
  b.vy = Math.sin(ang) * v0;
  b.tipo = 'pase';
  b.portador = -1;
  b.ultimo = ci;
  b.receptor = i;
  b.destino = T;
  b.aereo = aereo;
  b.plan = null;
  b.tDesdePateo = 0;
  b.intentados = [];
  b.contexto = null;
  m.pase = { equipo: c.equipo, desde: ci, p: op?.p, aereo, d, fuera, forz: !!opciones.aereo, ctx: ctx0 ?? 'juego' };
  if (aereo) m.diag[`aer_${opciones.aereo ? 'forz' : 'juego'}_${ctx0 ?? 'juego'}_n`] = (m.diag[`aer_${opciones.aereo ? 'forz' : 'juego'}_${ctx0 ?? 'juego'}_n`] ?? 0) + 1;
  if (aereo && !opciones.aereo) m.stats[c.equipo].pasesLargos++;
  if (aereo && !opciones.aereo) c.est.pasesLargos++;
  if (aereo && c.posicion === 'POR') {
    m.diag[`gk_largo_n_${c.equipo}`] = (m.diag[`gk_largo_n_${c.equipo}`] ?? 0) + 1;
    if (t.posicion === 'DEL') m.diag[`gk_largo_del_${c.equipo}`] = (m.diag[`gk_largo_del_${c.equipo}`] ?? 0) + 1;
  }
  {
    const antes = ctx0;
    const sent = c.equipo === 0 ? 1 : -1;
    if (opciones.aereo && antes !== 'corner' && Math.abs(c.y - ANCHO / 2) > 15) {
      m.stats[c.equipo].centros++;
      c.est.centros++;
    }
    if ((T.x - c.x) * sent > 15) c.est.pasesVerticales++;
    if ((T.x - c.x) * sent < 3) m.stats[c.equipo].pasesAtras++;
    if ((c.x - 52.5) * sent > 0 && (c.y - ANCHO / 2) * (T.y - ANCHO / 2) < 0 && Math.abs(c.y - ANCHO / 2) > 12 && Math.abs(T.y - ANCHO / 2) > 12 && Math.abs(T.y - c.y) > 30) m.stats[c.equipo].cambiosFrente++;
  }
  m.stats[c.equipo].pases++;
  c.est.pases++;
  m.diag[aereo ? 'eval_aereo_n' : 'eval_suelo_n'] = (m.diag[aereo ? 'eval_aereo_n' : 'eval_suelo_n'] ?? 0) + 1;
  m.diag[aereo ? 'eval_aereo_p' : 'eval_suelo_p'] = (m.diag[aereo ? 'eval_aereo_p' : 'eval_suelo_p'] ?? 0) + (op?.p ?? 0);
  m.eventos.push({ t: m.t, tipo: 'pase', equipo: c.equipo, jugador: ci });
}

// Un despeje: sin destinatario, hacia adelante y a los costados.
export function ejecutarDespeje(m: Mundo, ci: number): void {
  const c = m.jug[ci];
  const sentido = c.equipo === 0 ? 1 : -1;
  const lado = c.y < ANCHO / 2 ? -1 : 1;
  const ang = Math.atan2(lado * (0.4 + m.rng() * 0.5), 1);
  const v0 = 12.5 + m.rng() * 3.5;
  const b = m.pelota;
  b.x = c.x + Math.cos(ang) * 0.6 * sentido;
  b.y = c.y + Math.sin(ang) * 0.6;
  b.vx = Math.cos(ang) * v0 * sentido;
  b.vy = Math.sin(ang) * v0;
  b.tipo = 'libre';
  b.portador = -1;
  b.ultimo = ci;
  b.receptor = -1;
  b.aereo = false;
  b.plan = null;
  b.tDesdePateo = 0;
  b.intentados = [];
  b.contexto = null;
  m.pase = null;
}

// Un remate: se decide acá cómo termina (gol, atajada, desviado, bloqueado) con las probabilidades del tiro,
// del arquero y de los defensores; después la pelota viaja hacia ese destino y se ve.
export function ejecutarTiro(m: Mundo, ci: number, cabeza = false): void {
  const c = m.jug[ci];
  const eq = c.equipo;
  const info = evaluarTiro(m, c, c.x, c.y, cabeza);
  const gx = xArcoRival(eq);
  const gkIdx = eq === 0 ? 11 : 0;
  const gk = m.jug[gkIdx];

  const calidadGK = calidadAtajada(gk, dist(c, { x: gx, y: ANCHO / 2 }), info.bloqueadores === 0 && info.presion === 0);
  const xgPortero = limitar(info.xg * K_GOL * (1 - ((calidadGK - 60) / 100) * 0.5), 0.001, 0.95);
  const pBloq = limitar(0.16 + 0.12 * info.bloqueadores + 0.04 * info.presion, 0, 0.6);
  const pArco = Math.max(limitar(0.3 + (info.skill - 60) / 200 - info.presion * 0.04, 0.2, 0.7), xgPortero / 0.92);
  const pGolArco = limitar(xgPortero / pArco, 0, 0.95);

  const r1 = m.rng();
  const r2 = m.rng();
  const r3 = m.rng();
  let resultado: PlanTiro['resultado'];
  let bloqueador = -1;
  let destino = { x: gx + (eq === 0 ? 0.3 : -0.3), y: ANCHO / 2 };
  const tira = (dy: number) => ({ x: gx + (eq === 0 ? 0.3 : -0.3), y: ANCHO / 2 + dy });

  if (r1 < pBloq) {
    // el más cercano a la línea de tiro lo bloquea
    let mejor = Infinity;
    for (let i = 0; i < 22; i++) {
      const r = m.jug[i];
      if (r.equipo === eq || r.posicion === 'POR') continue;
      const s = distSegmento(r, c, { x: gx, y: ANCHO / 2 });
      const puntaje = s.d + (s.t < 0.08 ? 5 : 0);
      if (puntaje < mejor) {
        mejor = puntaje;
        bloqueador = i;
      }
    }
    resultado = 'bloqueado';
    if (bloqueador >= 0) destino = { x: m.jug[bloqueador].x, y: m.jug[bloqueador].y };
  } else if (r2 < pArco) {
    if (r3 < pGolArco) {
      resultado = 'gol';
      // a un rincón, lejos de donde está el arquero
      const lado = gk.y >= ANCHO / 2 ? -1 : 1;
      destino = tira(lado * (1.8 + m.rng() * (MEDIO_ARCO - 2.0)));
      if (Math.abs(gk.y - destino.y) < 1.2) destino = tira(-Math.sign(destino.y - ANCHO / 2 || 1) * 2.8);
    } else {
      resultado = 'atajada';
      destino = tira(limitar(gk.y - ANCHO / 2 + gauss(m.rng) * 0.5, -MEDIO_ARCO + 0.3, MEDIO_ARCO - 0.3));
    }
  } else {
    resultado = 'desviado';
    const lado = m.rng() < 0.5 ? -1 : 1;
    destino = tira(lado * (MEDIO_ARCO + 0.6 + m.rng() * 4));
  }

  lanzar(m, ci, resultado, destino, info.xg, xgPortero * (1 - pBloq), cabeza, bloqueador);
}

// Pone la pelota en viaje hacia el destino ya decidido y registra el remate.
function lanzar(
  m: Mundo,
  ci: number,
  resultado: PlanTiro['resultado'],
  destino: { x: number; y: number },
  xg: number,
  xgNeto: number,
  cabeza: boolean,
  bloqueador: number,
): void {
  const c = m.jug[ci];
  const eq = c.equipo;
  const v0 = 20 + (c.d.remate / 100) * 10;
  const dx = destino.x - c.x;
  const dy = destino.y - c.y;
  const n = Math.sqrt((dx) ** 2 + (dy) ** 2) || 1;
  const b = m.pelota;
  b.x = c.x + (dx / n) * 0.6;
  b.y = c.y + (dy / n) * 0.6;
  b.vx = (dx / n) * v0;
  b.vy = (dy / n) * v0;
  b.tipo = 'tiro';
  b.portador = -1;
  b.ultimo = ci;
  b.receptor = -1;
  b.aereo = false;
  b.destino = destino;
  b.plan = { resultado, xg, tirador: ci, cabeza, bloqueador, destino };
  b.tDesdePateo = 0;
  b.intentados = [];
  b.contexto = null;
  m.pase = null;

  m.stats[eq].remates++;
  if (m.transicion[eq] > 0) m.diag[`contra_remates_${eq}`] = (m.diag[`contra_remates_${eq}`] ?? 0) + 1; // remate dentro de los 6 s de una recuperación
  c.est.remates++;
  if (Math.sqrt((c.x - xArcoRival(eq)) ** 2 + (c.y - ANCHO / 2) ** 2) > 20) c.est.lejanos++;
  c.est.xg += xg;
  m.stats[eq].xg += xgNeto;
  if (resultado === 'gol' || resultado === 'atajada') m.stats[eq].alArco++;
  m.eventos.push({ t: m.t, tipo: 'remate', equipo: eq, jugador: ci, detalle: resultado, xg, x: c.x, y: c.y, dist: Math.sqrt((c.x - xArcoRival(eq)) ** 2 + (c.y - ANCHO / 2) ** 2) });
}

// Penal: el resultado sale de la habilidad del que patea contra la del arquero.
export function ejecutarPenal(m: Mundo, ci: number): void {
  const c = m.jug[ci];
  const eq = c.equipo;
  const gx = xArcoRival(eq);
  const gk = m.jug[eq === 0 ? 11 : 0];
  const skill = (c.d.remate * 0.6 + c.d.tecnica * 0.2 + c.d.aura * 0.2) * rend(c);
  const calidadGK = calidadPenal(gk);
  const pDesv = limitar(0.1 - ((skill - 60) / 100) * 0.06, 0.03, 0.2);
  const pGol = limitar(0.76 + ((skill - 60) / 100) * 0.2 - ((calidadGK - 60) / 100) * 0.15 * (1 + 0.5 * gk.perfil.penalRiesgo), 0.5, 0.92); // se arriesga: amplifica la calidad del arquero (si es bueno ataja más, si no queda vendido)
  const tira = (dy: number) => ({ x: gx + (eq === 0 ? 0.3 : -0.3), y: ANCHO / 2 + dy });
  const r1 = m.rng();
  const r2 = m.rng();
  let resultado: PlanTiro['resultado'];
  let destino;
  if (r1 < pDesv) {
    resultado = 'desviado';
    destino = tira((m.rng() < 0.5 ? -1 : 1) * (MEDIO_ARCO + 0.5 + m.rng() * 2));
  } else if (r2 < pGol / (1 - pDesv)) {
    resultado = 'gol';
    destino = tira((m.rng() < 0.5 ? -1 : 1) * (1.8 + m.rng() * (MEDIO_ARCO - 2.0)));
  } else {
    resultado = 'atajada';
    destino = tira(limitar(gk.y - ANCHO / 2 + gauss(m.rng) * 0.6, -MEDIO_ARCO + 0.3, MEDIO_ARCO - 0.3));
  }
  lanzar(m, ci, resultado, destino, pGol, pGol, false, -1);
}

export function jugadorMasCercano(m: Mundo, equipo: 0 | 1, x: number, y: number, sinArquero = true): number {
  let mejor = -1;
  let dMin = Infinity;
  for (let i = 0; i < 22; i++) {
    const j: JugSim = m.jug[i];
    if (j.equipo !== equipo || j.expulsado) continue;
    if (sinArquero && j.posicion === 'POR') continue;
    const d = Math.sqrt((j.x - x) ** 2 + (j.y - y) ** 2);
    if (d < dMin) {
      dMin = d;
      mejor = i;
    }
  }
  return mejor;
}
