import { aEquipo } from './anclas';
import { decidir } from './decision';
import { jugadorMasCercano } from './acciones';
import { limitar, distSegmento, dist, ROZAMIENTO, gauss } from './geometria';
import { tomadorDesignado } from './parada';
import { ctlDe, pesoAereo, rend } from './evaluar';
import { ejecutarTiro } from './acciones';
import { ANCHO, LARGO, MEDIO_ARCO, type Mundo, type Reinicio } from './tipos';

const equipoDe = (i: number): 0 | 1 => (i < 11 ? 0 : 1);

// Tiempo que tarda en decidir quien acaba de recibir: depende de su inteligencia y de la presión.
function reaccion(m: Mundo, i: number): number {
  const j = m.jug[i];
  let t = 0.7 + ((100 - j.d.inteligencia) / 100) * 0.5 + m.rng() * 0.6;
  for (const r of m.jug) {
    if (r.equipo !== j.equipo && dist(r, j) < 1.8) {
      t = Math.min(t, 0.35);
      break;
    }
  }
  return t;
}

// ---------- Control de la pelota ----------

export const cuenta = (m: Mundo, k: string) => {
  m.diag[k] = (m.diag[k] ?? 0) + 1;
};

// Al ganar la pelota el equipo elige cómo atacar esta posesión (no siempre igual)
function nuevaJugada(m: Mundo, eq: 0 | 1): void {
  const k = m.tact[eq];
  // Lectura de espacios: si un costado rival está desguarnecido, se ataca por ahí
  let izq = 0;
  let der = 0;
  for (const r of m.jug) {
    if (r.equipo === eq || r.posicion === 'POR') continue;
    if (r.y < ANCHO / 2 - 14) izq++;
    else if (r.y > ANCHO / 2 + 14) der++;
  }
  const hueco = Math.abs(izq - der);
  const ladoLibre = izq < der ? -1 : 1;
  // Contra un bloque compacto las bandas quedan débiles: se ataca más por afuera
  const compactoRival = Math.max(0, m.tact[eq === 0 ? 1 : 0].compacidad);
  const pBanda = limitar(0.3 + 0.25 * k.anchura + 0.15 * compactoRival + (hueco >= 3 ? 0.1 * hueco : 0), 0.1, 0.85);
  const pPaciente = limitar(0.22 - 0.25 * k.directo - 0.1 * k.riesgo, 0.03, 0.5);
  const r = m.rng();
  const plan = r < pBanda ? 'banda' : r < pBanda + pPaciente ? 'paciente' : 'normal';
  m.jugada[eq] = { plan, lado: hueco >= 3 && plan === 'banda' ? ladoLibre : m.rng() < 0.5 ? 1 : -1, pases: 0 };
  if (plan === 'banda') m.stats[eq].jugadasBanda++;
  if (plan === 'paciente') m.stats[eq].jugadasPacientes++;
}

export function controlar(m: Mundo, i: number, motivo: 'recepcion' | 'intercepcion' | 'duelo' | 'libre' | 'arquero' | 'saque'): void {
  const b = m.pelota;
  const j = m.jug[i];
  const eq = j.equipo;
  const posAntes = m.posesion;
  const cambio = eq !== posAntes || motivo === 'saque' || motivo === 'arquero';
  if (m.pase) {
    if (eq === m.pase.equipo && m.pase.fuera && i === b.receptor) {
      // Posición adelantada al recibir: el árbitro pita y el rival saca un tiro libre indirecto
      m.stats[eq].fuerasDeJuego++;
      m.eventos.push({ t: m.t, tipo: 'fueraDeJuego', equipo: eq, jugador: i });
      iniciarReinicio(m, 'tiroLibre', eq === 0 ? 1 : 0, limitar(j.x, 0.5, LARGO - 0.5), limitar(j.y, 0.5, ANCHO - 0.5), 8, true);
      return;
    }
    if (eq === m.pase.equipo) {
      const kk = m.pase.aereo ? 'ok_aereo' : 'ok_suelo';
      m.diag[kk] = (m.diag[kk] ?? 0) + 1;
      if (m.pase.aereo) { const k2 = `aer_${m.pase.forz ? 'forz' : 'juego'}_${m.pase.ctx}_ok`; m.diag[k2] = (m.diag[k2] ?? 0) + 1; }
      m.stats[eq].pasesOk++;
      m.jugada[eq].pases++;
      m.jug[m.pase.desde].est.pasesOk++;
      j.recibioDe = m.pase.desde;
      j.tRecibio = m.t;
      m.jug[m.pase.desde].tPaso = m.t;
      if (m.pase.aereo) j.est.recAereas++;
      m.eventos.push({ t: m.t, tipo: 'recepcion', equipo: eq, jugador: i, de: m.pase.desde });
    } else {
      if (motivo !== 'duelo') {
        m.stats[m.pase.equipo].perdidas++;
        m.stats[eq].recuperaciones++;
        m.jug[m.pase.desde].est.perdidas++;
        j.est.recuperaciones++;
      }
      m.eventos.push({ t: m.t, tipo: 'recuperacion', equipo: eq, jugador: i, detalle: motivo });
    }
    m.pase = null;
  } else if (eq !== m.posesion && motivo !== 'saque') {
    // Los duelos 1 a 1 se cuentan aparte (duelosGanados); recuperación = intercepción o pelota suelta
    if (motivo !== 'duelo') {
      m.stats[m.posesion].perdidas++;
      m.stats[eq].recuperaciones++;
      j.est.recuperaciones++;
      if (b.portador >= 0 && m.jug[b.portador].equipo !== eq) m.jug[b.portador].est.perdidas++;
    }
    m.eventos.push({ t: m.t, tipo: 'recuperacion', equipo: eq, jugador: i, detalle: motivo });
  }
  if (eq !== m.posesion && motivo !== 'saque' && motivo !== 'arquero') {
    m.transicion[eq] = 6;
    m.diag[`contra_n_${eq}`] = (m.diag[`contra_n_${eq}`] ?? 0) + 1;
    m.tPerdida[m.posesion] = m.t;
    if (aEquipo(eq, j.x, j.y).u > 52.5) m.stats[eq].recupAltas++;
  }
  b.portador = i;
  b.ultimo = i;
  b.tipo = 'portada';
  b.receptor = -1;
  b.vx = 0;
  b.vy = 0;
  b.plan = null;
  b.aereo = false;
  b.intentados = [];
  m.posesion = eq;
  if (cambio) nuevaJugada(m, eq);
  m.timerDecision = motivo === 'arquero' ? 1.5 + m.rng() * 1.5 : reaccion(m, i);
}

// ---------- Reanudaciones ----------

function elegirTomador(m: Mundo, tipo: Reinicio['tipo'], equipo: 0 | 1, x: number, y: number): number {
  if (tipo === 'tiroArco') return equipo === 0 ? 0 : 11;
  const designado = tomadorDesignado(m, tipo, equipo, x, y);
  if (designado >= 0) return designado;
  if (tipo === 'penal' || tipo === 'tiroLibre') {
    const gx = equipo === 0 ? LARGO : 0;
    const cerca = Math.sqrt((gx - x) ** 2 + (ANCHO / 2 - y) ** 2) < 30;
    if (tipo === 'penal' || cerca) {
      let mejor = -1;
      let mp = -Infinity;
      for (let i = 0; i < 22; i++) {
        const j = m.jug[i];
        if (j.equipo !== equipo || j.expulsado || j.posicion === 'POR') continue;
        if (tipo === 'tiroLibre' && Math.sqrt((j.x - x) ** 2 + (j.y - y) ** 2) > 40) continue;
        const peso = tipo === 'penal' ? j.d.remate * 0.6 + j.d.tecnica * 0.2 + j.d.aura * 0.2 : j.d.remate * 0.5 + j.d.tecnica * 0.5;
        if (peso > mp) {
          mp = peso;
          mejor = i;
        }
      }
      if (mejor >= 0) return mejor;
    }
    return jugadorMasCercano(m, equipo, x, y, true);
  }
  if (tipo === 'saque') {
    // el delantero más adelantado
    let mejor = -1;
    let mx = -Infinity;
    for (let i = 0; i < 22; i++) {
      const j = m.jug[i];
      if (j.equipo !== equipo || j.expulsado || j.posicion === 'POR') continue;
      const prof = equipo === 0 ? j.x : LARGO - j.x;
      if (prof > mx) {
        mx = prof;
        mejor = i;
      }
    }
    return mejor;
  }
  return jugadorMasCercano(m, equipo, x, y, true);
}

export function iniciarReinicio(m: Mundo, tipo: Reinicio['tipo'], equipo: 0 | 1, x: number, y: number, espera = 8, indirecto = false): void {
  const b = m.pelota;
  b.tipo = 'muerta';
  b.portador = -1;
  b.receptor = -1;
  b.vx = 0;
  b.vy = 0;
  b.x = x;
  b.y = y;
  b.plan = null;
  b.aereo = false;
  m.pase = null;
  const tiempo =
    tipo === 'saque' ? 2 : tipo === 'corner' ? 3 : tipo === 'tiroArco' ? 2.5 : tipo === 'tiroLibre' ? 3 : tipo === 'penal' ? 4 : 1.2;
  m.reinicio = { tipo, equipo, x, y, timer: tiempo, espera, indirecto, tomador: elegirTomador(m, tipo, equipo, x, y) };
  if (tipo === 'corner') m.stats[equipo].corners++;
  if (tipo === 'lateral') m.stats[equipo].laterales++;
  if (tipo === 'tiroArco') m.stats[equipo].tiroArco++;
  if (tipo === 'penal') m.stats[equipo].penales++;
  m.eventos.push({ t: m.t, tipo, equipo, jugador: m.reinicio.tomador });
}

function manejarReinicio(m: Mundo, dt: number): void {
  const r = m.reinicio;
  if (!r) return;
  const b = m.pelota;
  b.x = r.x;
  b.y = r.y;
  if (m.celebracion) {
    m.celebracion.t -= dt;
    if (m.celebracion.t > 0) return;
  }
  const toma = m.jug[r.tomador];
  const cerca = dist(toma, r) < 1.6;
  // En un penal esperan a que todos estén fuera del área
  let area = false;
  if (r.tipo === 'penal') {
    const gx = r.equipo === 0 ? LARGO : 0;
    area = m.jug.some(
      (j, i) => i !== r.tomador && j.posicion !== 'POR' && Math.abs(j.x - gx) < 16.8 && Math.abs(j.y - ANCHO / 2) < 20.4,
    );
  }
  // Tras un gol el saque espera a que el que festejó vuelva a su mitad
  if (r.tipo === 'saque' && m.celebracion) {
    const ge = m.celebracion.equipo;
    const lejos = m.jug.some((j) => j.equipo === ge && !j.expulsado && (ge === 0 ? j.x > LARGO / 2 + 1 : j.x < LARGO / 2 - 1));
    if (lejos) area = true;
  }
  // Tiempo mínimo para que los equipos se acomoden antes de reanudar (según el tipo de reinicio)
  const minimo = { lateral: 4, tiroArco: 5, corner: 6, tiroLibre: 4, penal: 5, saque: 0 }[r.tipo];
  const acomodando = (r.total ?? 0) < minimo;
  if (cerca && !acomodando && !(area && (r.total ?? 0) < 14)) r.timer -= dt;
  else r.espera -= dt;
  r.total = (r.total ?? 0) + dt;
  if ((r.timer <= 0 && !acomodando) || r.total > 25) {
    if (!cerca) {
      toma.x = r.x - (toma.equipo === 0 ? 0.8 : -0.8);
      toma.y = r.y;
      toma.vx = 0;
      toma.vy = 0;
    }
    m.reinicio = null;
    m.celebracion = null;
    controlar(m, r.tomador, 'saque');
    b.contexto = r.tipo;
    m.indirecto = !!r.indirecto;
    m.timerDecision = r.tipo === 'saque' ? 0.4 : r.tipo === 'penal' ? 0.6 : 0.3;
    if (r.tipo === 'tiroArco') m.timerDecision = 0.8;
  }
}

// ---------- Faltas ----------

function sacarTarjeta(m: Mundo, i: number, directa: boolean): void {
  const j = m.jug[i];
  if (j.expulsado || j.posicion === 'POR') return;
  if (!directa) {
    j.amarillas++;
    m.stats[j.equipo].amarillas++;
    m.eventos.push({ t: m.t, tipo: 'amarilla', equipo: j.equipo, jugador: i });
    if (j.amarillas < 2) return;
  }
  // roja (directa o por doble amarilla)
  j.expulsado = true;
  m.stats[j.equipo].rojas++;
  m.eventos.push({ t: m.t, tipo: 'roja', equipo: j.equipo, jugador: i, detalle: directa ? 'directa' : 'doble amarilla' });
  j.x = -20;
  j.y = ANCHO / 2;
  j.vx = 0;
  j.vy = 0;
  j.objetivo = { x: j.x, y: j.y };
}

// Penal si la falta fue dentro del área de quien la cometió; si no, tiro libre.
function cometerFalta(m: Mundo, infractor: number, victima: number): void {
  const inf = m.jug[infractor];
  const vic = m.jug[victima];
  const eq = inf.equipo;
  m.stats[eq].faltas++;
  inf.est.faltas++;
  m.eventos.push({ t: m.t, tipo: 'falta', equipo: eq, jugador: infractor });
  // Tarjetas: los que juegan fuerte (garra) y no tienen barrida limpia se llevan más amarillas
  const enSuArea0 = Math.abs(vic.x - (eq === 0 ? 0 : LARGO)) < 16.5 && Math.abs(vic.y - ANCHO / 2) < 20.16;
  const pAmarilla = limitar(0.19 + (inf.garra - 60) * 0.002 - (inf.d.inteligencia - 65) * 0.002 + 0.1 * inf.perfil.agresion, 0.05, 0.4);
  if (inf.posicion !== 'POR' && m.rng() < (0.003 + 0.003 * Math.max(0, inf.perfil.agresion)) * (enSuArea0 ? 2 : 1)) {
    sacarTarjeta(m, infractor, true);
  } else if (m.rng() < pAmarilla * (inf.amarillas > 0 ? 0.2 : 1)) {
    sacarTarjeta(m, infractor, false);
  }
  const gx = eq === 0 ? 0 : LARGO; // arco de quien cometió la falta
  const enArea = Math.abs(vic.x - gx) < 16.5 && Math.abs(vic.y - ANCHO / 2) < 20.16;
  const beneficiario: 0 | 1 = eq === 0 ? 1 : 0;
  if (enArea) {
    iniciarReinicio(m, 'penal', beneficiario, gx + (eq === 0 ? 11 : -11), ANCHO / 2, 16);
  } else {
    iniciarReinicio(m, 'tiroLibre', beneficiario, limitar(vic.x, 0.5, LARGO - 0.5), limitar(vic.y, 0.5, ANCHO - 0.5), 16);
  }
}

// ---------- Salidas, goles ----------

function gol(m: Mundo, eq: 0 | 1): void {
  m.marcador[eq]++;
  m.stats[eq].goles++;
  const b = m.pelota;
  const tirador = b.plan ? b.plan.tirador : b.ultimo;
  m.jug[tirador].est.goles++;
  m.eventos.push({ t: m.t, tipo: 'gol', equipo: eq, jugador: tirador, xg: b.plan?.xg });
  iniciarReinicio(m, 'saque', eq === 0 ? 1 : 0, LARGO / 2, ANCHO / 2, 14);
  // Pausa: el que convirtió festeja con sus compañeros y el otro equipo espera a que se acomoden
  m.celebracion = { t: 9.5, goleador: tirador, equipo: eq };
}

function pelotaSalio(m: Mundo): void {
  const b = m.pelota;
  const ultimoEq = b.ultimo >= 0 ? equipoDe(b.ultimo) : m.posesion;
  const otro = (e: 0 | 1): 0 | 1 => (e === 0 ? 1 : 0);
  if (b.y < 0 || b.y > ANCHO) {
    const x = limitar(b.x, 2, LARGO - 2);
    iniciarReinicio(m, 'lateral', otro(ultimoEq), x, b.y < 0 ? 0.2 : ANCHO - 0.2);
    return;
  }
  // línea de fondo: x < 0 es el arco del equipo 0; x > LARGO es el del equipo 1
  const defiende: 0 | 1 = b.x < 0 ? 0 : 1;
  if (ultimoEq === defiende) {
    const atacante = otro(defiende);
    iniciarReinicio(m, 'corner', atacante, b.x < 0 ? 0.3 : LARGO - 0.3, b.y < ANCHO / 2 ? 0.3 : ANCHO - 0.3);
  } else {
    iniciarReinicio(m, 'tiroArco', defiende, b.x < 0 ? 5.5 : LARGO - 5.5, ANCHO / 2);
  }
}

// ---------- Tiros ----------

function llegaTiro(m: Mundo): void {
  const b = m.pelota;
  const plan = b.plan;
  if (!plan) return;
  const tirador = m.jug[plan.tirador];
  const eq = tirador.equipo;
  const gkIdx = eq === 0 ? 11 : 0;
  const gk = m.jug[gkIdx];

  if (plan.resultado === 'bloqueado') {
    const bl = plan.bloqueador >= 0 ? m.jug[plan.bloqueador] : null;
    const ang = m.rng() * Math.PI * 2;
    const v = 4 + m.rng() * 5;
    b.tipo = 'libre';
    b.vx = Math.cos(ang) * v;
    b.vy = Math.sin(ang) * v;
    if (m.rng() < 0.5) {
      // se desvía hacia su propia línea de fondo: córner
      const atras = eq === 0 ? 1 : -1;
      b.vx = atras * (6 + m.rng() * 4);
      b.vy = (m.rng() - 0.5) * 8;
    }
    b.ultimo = plan.bloqueador >= 0 ? plan.bloqueador : b.ultimo;
    b.plan = null;
    b.intentados = [];
    b.tDesdePateo = 0;
    if (bl) {
      b.x = bl.x;
      b.y = bl.y;
    }
    return;
  }
  if (plan.resultado === 'gol') {
    gol(m, eq);
    return;
  }
  if (plan.resultado === 'atajada') {
    const retiene = limitar(0.5 + (((gk.d.reflejos * 0.6 + gk.d.atajada * 0.4) - 60) / 150), 0.25, 0.85);
    b.ultimo = gkIdx;
    if (m.rng() < retiene) {
      b.x = gk.x;
      b.y = gk.y;
      m.tAtajada = m.t;
      controlar(m, gkIdx, 'arquero');
    } else {
      // rechazo: sale hacia afuera del área, de costado
      const sentido = eq === 0 ? -1 : 1;
      const lado = m.rng() < 0.5 ? -1 : 1;
      b.tipo = 'libre';
      b.x = gk.x;
      b.y = gk.y;
      const alFondo = m.rng() < 0.5;
      b.vx = (alFondo ? -sentido : sentido) * (4 + m.rng() * 4);
      b.vy = lado * (3 + m.rng() * 5);
      if (alFondo) b.ultimo = gkIdx;
      b.plan = null;
      b.intentados = [];
      b.tDesdePateo = 0;
      m.pase = null;
    }
    return;
  }
  // desviado: la pelota sigue y sale por la línea de fondo (a veces roza a un defensor o al arquero: córner)
  b.plan = null;
  b.tipo = 'libre';
  if (m.rng() < 0.4) b.ultimo = gkIdx;
  pelotaSalio(m);
}

// ---------- Disputa por arriba ----------

function aterrizaje(m: Mundo): void {
  const b = m.pelota;
  const T = b.destino;
  b.x = T.x;
  b.y = T.y;
  b.aereo = false;
  const eqPase = m.pase ? m.pase.equipo : m.posesion;
  const cand: { i: number; w: number }[] = [];
  for (let i = 0; i < 22; i++) {
    const j = m.jug[i];
    const d = dist(j, T);
    const alcance = j.posicion === 'POR' ? 5.5 + 1.5 * j.perfil.anticipo : 4.5; // el arquero domina más espacio en su área
    if (d > alcance) continue;
    let w = pesoAereo(j) * (1 - d / (alcance + 1));
    if (j.posicion === 'POR') w *= 1 + 0.4 * j.perfil.anticipo; // el que sale a cortar llega más a los centros
    if (i === b.receptor) w *= 6;
    cand.push({ i, w: Math.max(w, 1) });
  }
  cuenta(m, 'aereo');
  if (cand.length === 0) {
    cuenta(m, 'aereo_nadie');
    // nadie: cae y rueda
    b.tipo = 'libre';
    const v = Math.sqrt((b.vx) ** 2 + (b.vy) ** 2) || 1;
    b.vx = (b.vx / v) * 3;
    b.vy = (b.vy / v) * 3;
    b.intentados = [];
    return;
  }
  const total = cand.reduce((a, c) => a + c.w, 0);
  let r = m.rng() * total;
  let ganador = cand[0].i;
  for (const c of cand) {
    r -= c.w;
    if (r <= 0) {
      ganador = c.i;
      break;
    }
  }
  const g = m.jug[ganador];
  const jugadaPropia = g.equipo === eqPase;
  if (g.equipo !== eqPase) m.stats[g.equipo].duelosGanados++;
  const enArea = Math.abs(g.x - (g.equipo === 0 ? LARGO : 0)) < 16 && Math.abs(g.y - ANCHO / 2) < 14;
  cuenta(m, jugadaPropia ? 'aereo_gana_propio' : 'aereo_gana_rival');
  if (jugadaPropia && ganador === b.receptor && !enArea) {
    controlar(m, ganador, 'recepcion');
    return;
  }
  if (g.equipo === eqPase && enArea && g.posicion !== 'POR') {
    // a veces la baja de cabeza o la controla en vez de cabecear al arco
    if (m.rng() < 0.78) {
      controlar(m, ganador, 'recepcion');
      return;
    }
    cuenta(m, 'cabezazos');
    // cabezazo al arco
    m.pase = null;
    b.portador = ganador;
    b.ultimo = ganador;
    ejecutarTiro(m, ganador, true);
    return;
  }
  if (g.equipo !== eqPase && g.posicion !== 'POR') {
    // despeje de cabeza del defensor
    const sentido = g.equipo === 0 ? 1 : -1;
    const lado = g.y < ANCHO / 2 ? -1 : 1;
    m.stats[eqPase].perdidas++;
    m.stats[g.equipo].recuperaciones++;
    m.pase = null;
    b.tipo = 'libre';
    b.ultimo = ganador;
    const atras = enArea && m.rng() < 0.3;
    b.vx = (atras ? -sentido : sentido) * (atras ? 9 + m.rng() * 6 : 8 + m.rng() * 6);
    b.vy = lado * (2 + m.rng() * 6);
    b.intentados = [];
    b.tDesdePateo = 0;
    return;
  }
  if (g.posicion === 'POR' && g.equipo !== eqPase) {
    // El arquero sale a un centro: atrapa (más control pero se le puede caer con tráfico) o despeja de puños (seguro, pero el rebote queda vivo)
    cuenta(m, 'gk_centro');
    const trafico = m.jug.filter((r) => r.equipo === eqPase && r.posicion !== 'POR' && dist(r, g) < 5).length;
    const pPunos = limitar(0.3 + 0.4 * g.perfil.punos + 0.06 * trafico, 0.05, 0.92);
    const sentido = g.equipo === 0 ? 1 : -1;
    const lado = g.y < ANCHO / 2 ? -1 : 1;
    if (m.rng() < pPunos) {
      cuenta(m, 'gk_punos');
      m.pase = null;
      b.tipo = 'libre';
      b.ultimo = ganador;
      b.vx = sentido * (7 + m.rng() * 5);
      b.vy = lado * (3 + m.rng() * 6);
      b.intentados = [];
      b.tDesdePateo = 0;
      m.stats[eqPase].perdidas++;
      return;
    }
    const pCae = limitar(0.04 + (1 - g.d.corteCentros / 100) * 0.12 + 0.05 * trafico, 0.02, 0.4);
    if (m.rng() < pCae) {
      cuenta(m, 'gk_cae');
      m.pase = null;
      b.tipo = 'libre';
      b.ultimo = ganador;
      b.vx = sentido * (1 + m.rng() * 3);
      b.vy = (m.rng() - 0.5) * 6;
      b.intentados = [];
      b.tDesdePateo = 0;
      return;
    }
    cuenta(m, 'gk_atrapa');
    m.tAtajada = m.t;
    controlar(m, ganador, 'arquero');
    return;
  }
  controlar(m, ganador, g.equipo === eqPase ? 'recepcion' : 'intercepcion');
}

// ---------- Paso de la pelota ----------

export function avanzarPelota(m: Mundo, dt: number): void {
  const b = m.pelota;

  if (m.reinicio) {
    manejarReinicio(m, dt);
    return;
  }

  if (b.tipo === 'portada') {
    const c = m.jug[b.portador];
    b.x = c.x + c.dirX * 0.7;
    b.y = c.y + c.dirY * 0.7;
    b.vx = c.vx;
    b.vy = c.vy;
    // (medición) segundos con la pelota conducida dentro del área chica rival
    {
      const gx = c.equipo === 0 ? LARGO : 0;
      if (Math.abs(c.x - gx) < 5.5 && Math.abs(c.y - ANCHO / 2) < 9.2 && c.posicion !== 'POR') m.diag['seg_area_chica'] = (m.diag['seg_area_chica'] ?? 0) + dt;
    }
    // El arquero que acaba de atajar está protegido: nadie se la saca de las manos
    const protegido = c.posicion === 'POR' && m.t - m.tAtajada < 4;
    // Duelo: el rival que está encima intenta sacársela
    for (let i = 0; i < 22 && !protegido; i++) {
      const r = m.jug[i];
      if (r.equipo === c.equipo) continue;
      if (dist(r, b) > 1.4) continue;
      const atq = c.d.gambeta * 0.45 + c.d.agilidad * 0.15 + c.d.fuerza * 0.2 + c.d.control * 0.2;
      const def = r.d.barrida * 0.3 + r.d.marcaje * 0.25 + r.d.garra * 0.25 + r.d.anticipacion * 0.2;
      const pSeg = limitar((0.22 + ((def * rend(r) - atq * rend(c)) / 100) * 0.7) * (1 + 0.3 * m.tact[r.equipo].presion) * (1 + 0.12 * r.perfil.agresion) * (1 + 0.14 * limitar(r.perfil.repliegue, -1, 1)), 0.05, 0.6);
      // Juego asociado: con compañeros cerca para descargar, al que tiene la pelota le cuesta más perderla
      let apoyos = 0;
      for (const o of m.jug) if (o.equipo === c.equipo && o !== c && dist(o, c) < 14) apoyos++;
      const pSegF = pSeg * (1 - 0.32 * Math.max(0, -m.tact[c.equipo].ataque) * Math.min(1, apoyos / 2));
      const pTick = 1 - Math.pow(1 - pSegF, dt);
      if (m.rng() < pTick) {
        const pFalta = limitar(0.056 + (r.d.garra - 60) * 0.0006 - ((r.d.barrida + r.d.marcaje) / 2 - 60) * 0.0006 + (atq > def ? 0.015 : 0) + 0.05 * r.perfil.agresion, 0.01, 0.15) * (r.amarillas > 0 ? 0.7 : 1);
        // Los defensores se cuidan de cometer penal: dentro de su área casi no la hacen
        const enSuArea = Math.abs(c.x - (r.equipo === 0 ? 0 : LARGO)) < 16.5 && Math.abs(c.y - ANCHO / 2) < 20.16;
        if (m.rng() < pFalta * (enSuArea ? 0.04 : 1)) {
          cometerFalta(m, i, b.portador);
          return;
        }
        m.stats[r.equipo].duelosGanados++;
        r.est.entradas++;
        controlar(m, i, 'duelo');
        return;
      }
    }
    m.timerDecision -= dt;
    if (m.timerDecision <= 0) {
      const hizo = decidir(m, b.portador);
      if (!hizo) {
        // cerca del arco rival piensa más seguido (si patear o seguir), en vez de entrar hasta la línea de fondo
        const dGolC = Math.hypot(c.x - (c.equipo === 0 ? LARGO : 0), c.y - ANCHO / 2);
        m.timerDecision = dGolC < 18 ? 0.3 + m.rng() * 0.25 : 1.0 + m.rng() * 0.8;
      }
    }
    return;
  }

  // Pelota en movimiento
  b.tDesdePateo += dt;
  const x0 = b.x;
  const y0 = b.y;
  const rueda = b.tipo === 'libre' || (b.tipo === 'pase' && !b.aereo);
  if (rueda) {
    const v = Math.sqrt((b.vx) ** 2 + (b.vy) ** 2);
    const nv = Math.max(0, v - ROZAMIENTO * dt);
    if (v > 1e-6) {
      b.vx *= nv / v;
      b.vy *= nv / v;
    }
  }
  b.x += b.vx * dt;
  b.y += b.vy * dt;

  // Aterriza el pase por arriba: cae en el punto de su trayectoria más cercano al destino (con el error del que pateó)
  if (b.tipo === 'pase' && b.aereo) {
    const v = Math.sqrt((b.vx) ** 2 + (b.vy) ** 2) || 1;
    const proj = ((b.destino.x - x0) * b.vx + (b.destino.y - y0) * b.vy) / v;
    const paso = v * dt;
    if (proj <= paso) {
      const l = Math.max(0, proj);
      b.x = x0 + (b.vx / v) * l;
      b.y = y0 + (b.vy / v) * l;
      b.destino = { x: limitar(b.x, 0, LARGO), y: limitar(b.y, 0, ANCHO) };
      if (b.x < 0 || b.x > LARGO || b.y < 0 || b.y > ANCHO) {
        if (m.pase) {
          m.stats[m.pase.equipo].perdidas++;
          m.pase = null;
        }
        pelotaSalio(m);
        return;
      }
      aterrizaje(m);
      return;
    }
  }

  // Tiro
  if (b.tipo === 'tiro' && b.plan) {
    const plan = b.plan;
    if (plan.resultado === 'bloqueado') {
      const resto = dist({ x: x0, y: y0 }, plan.destino);
      if (Math.sqrt((b.vx * dt) ** 2 + (b.vy * dt) ** 2) >= resto - 0.01) {
        llegaTiro(m);
        return;
      }
    } else {
      const eq = m.jug[plan.tirador].equipo;
      const gx = eq === 0 ? LARGO : 0;
      const cruzo = eq === 0 ? b.x >= gx : b.x <= gx;
      if (cruzo) {
        llegaTiro(m);
        return;
      }
    }
    return;
  }

  // Salió
  if (b.x < 0 || b.x > LARGO || b.y < 0 || b.y > ANCHO) {
    if (b.tipo === 'pase' && m.pase) {
      cuenta(m, 'pase_fuera');
      m.stats[m.pase.equipo].perdidas++;
      m.pase = null;
    }
    pelotaSalio(m);
    return;
  }

  // Quién la toca en este tramo
  const p0 = { x: x0, y: y0 };
  const p1 = { x: b.x, y: b.y };
  if (b.tipo === 'pase' && !b.aereo) {
    const vel = Math.sqrt((b.vx) ** 2 + (b.vy) ** 2);
    let elegido = -1;
    let dMejor = Infinity;
    for (let i = 0; i < 22; i++) {
      if (i === b.ultimo && b.tDesdePateo < 0.4) continue;
      if (b.intentados.includes(i)) continue;
      const sg = distSegmento(m.jug[i], p0, p1);
      const radio = i === b.receptor ? 2.2 : 1.1;
      if (sg.d <= radio && sg.d < dMejor) {
        dMejor = sg.d;
        elegido = i;
      }
    }
    if (elegido >= 0) {
      const j = m.jug[elegido];
      b.intentados.push(elegido);
      if (elegido === b.receptor) {
        const pCtl = limitar(0.96 - (vel - 6) * 0.01 + (ctlDe(j) - 60) * 0.002, 0.55, 0.99);
        if (m.rng() < pCtl) {
          cuenta(m, 'pase_recibido');
          controlar(m, elegido, 'recepcion');
        } else {
          cuenta(m, 'pase_malControl');
          // mal control: la pelota rebota lejos
          const ang = Math.atan2(b.vy, b.vx) + gauss(m.rng) * 1.0;
          b.vx = Math.cos(ang) * (vel * 0.5 + 1.5);
          b.vy = Math.sin(ang) * (vel * 0.5 + 1.5);
          b.tipo = 'libre';
          b.ultimo = elegido;
        }
      } else if (j.equipo !== m.jug[b.ultimo].equipo) {
        const pInt = limitar(0.21 + ((j.d.anticipacion * 0.5 + j.d.posicionamiento * 0.3 + j.d.marcaje * 0.2) - 60) * 0.004 - (vel - 8) * 0.01 + 0.05 * limitar(j.perfil.repliegue, -1, 1), 0.12, 0.7);
        if (m.rng() < pInt) {
          cuenta(m, 'pase_interceptado');
          controlar(m, elegido, 'intercepcion');
        }
      }
    }
  } else if (b.tipo === 'libre') {
    const vel = Math.sqrt((b.vx) ** 2 + (b.vy) ** 2);
    let elegido = -1;
    let dMejor = Infinity;
    for (let i = 0; i < 22; i++) {
      if (i === b.ultimo && b.tDesdePateo < 0.6) continue;
      const sg = distSegmento(m.jug[i], p0, p1);
      if (sg.d <= 1.2 && sg.d < dMejor) {
        dMejor = sg.d;
        elegido = i;
      }
    }
    if (elegido >= 0 && vel < 14) {
      const j = m.jug[elegido];
      const pCtl = limitar(0.9 - vel * 0.015 + (ctlDe(j) - 60) * 0.002, 0.5, 0.97);
      if (m.rng() < pCtl) controlar(m, elegido, 'libre');
      else {
        const ang = Math.atan2(b.vy, b.vx) + gauss(m.rng) * 1.2;
        b.vx = Math.cos(ang) * (vel * 0.5 + 1);
        b.vy = Math.sin(ang) * (vel * 0.5 + 1);
        b.ultimo = elegido;
        b.tDesdePateo = 0;
      }
    }
  }
}

export { MEDIO_ARCO };
