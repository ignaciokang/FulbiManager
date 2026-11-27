import { useEffect, useMemo, useRef, useState } from 'react';
import type { Equipo, Resultado, TurnoLog } from '../../engine/tipos';
import type { Slot } from '../formaciones';
import { CaraJugador } from './CaraJugador';

interface Props {
  resultado: Resultado;
  local: Equipo;
  visitante: Equipo;
  slotsLocal: Slot[];
  slotsVisitante: Slot[];
  colorLocal: string;
  colorVisitante: string;
  nombreLocal: string;
  nombreVisitante: string;
}

const VELOCIDADES = [1, 2, 4, 8];
const SEG_POR_TURNO = 0.9; // a 1x, un minuto de juego dura 0,9 segundos
const PROFUNDIDAD = { frenado: 0.3, sinRemate: 0.65, remate: 1 } as const;
const ETIQUETA = { gol: '⚽ Gol', atajada: '🧤 Atajada', desviado: '↗ Desviado' } as const;

interface Punto {
  x: number; // % del ancho de la cancha
  y: number; // % del alto
}

// Posición base de una ficha en la cancha horizontal. El local ataca hacia la derecha y el visitante hacia la izquierda.
// En el slot, y = 0 es la línea de ataque y y = 100 el arco propio; x es el lado (0 = izquierda mirando al arco rival).
function posBase(slot: Slot, esLocal: boolean): Punto {
  const profundidad = 1 - slot.y / 100; // 0 = arco propio, 1 = línea de ataque
  const avance = profundidad * 47; // cada equipo ocupa su mitad
  if (esLocal) return { x: 3 + avance, y: 10 + slot.x * 0.8 };
  return { x: 97 - avance, y: 90 - slot.x * 0.8 };
}

const acotar = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function PartidoFichas({
  resultado,
  local,
  visitante,
  slotsLocal,
  slotsVisitante,
  colorLocal,
  colorVisitante,
  nombreLocal,
  nombreVisitante,
}: Props) {
  const turnos = resultado.turnos;
  const total = turnos.length;
  const [t, setT] = useState(0); // tiempo en turnos (con decimales); el partido va de 0 a total
  const [jugando, setJugando] = useState(false);
  const [vel, setVel] = useState(2);
  const ultimoFrame = useRef<number | null>(null);

  // Al cambiar de partido, vuelve al principio
  useEffect(() => {
    setT(0);
    setJugando(false);
  }, [resultado]);

  useEffect(() => {
    if (!jugando) return;
    let id = 0;
    const paso = (ahora: number) => {
      if (ultimoFrame.current === null) ultimoFrame.current = ahora;
      const dt = (ahora - ultimoFrame.current) / 1000;
      ultimoFrame.current = ahora;
      setT((prev) => {
        const nuevo = prev + (dt * vel) / SEG_POR_TURNO;
        if (nuevo >= total) {
          setJugando(false);
          return total;
        }
        return nuevo;
      });
      id = requestAnimationFrame(paso);
    };
    ultimoFrame.current = null;
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [jugando, vel, total]);

  const turnoIdx = Math.min(total - 1, Math.floor(t));
  const frac = t >= total ? 1 : t - Math.floor(t);
  const turno: TurnoLog | undefined = turnos[turnoIdx];

  // Marcador hasta el turno actual (el gol cuenta cuando la pelota ya llegó al arco)
  const golesHasta = useMemo(() => {
    let gl = 0;
    let gv = 0;
    for (let i = 0; i < turnos.length; i++) {
      const tr = turnos[i];
      const contado = i < turnoIdx || (i === turnoIdx && frac > 0.8);
      if (contado && tr.resultado === 'gol') {
        if (tr.ataca === 'local') gl++;
        else gv++;
      }
    }
    return { gl, gv };
  }, [turnos, turnoIdx, frac]);

  const basesL = useMemo(() => slotsLocal.map((s) => posBase(s, true)), [slotsLocal]);
  const basesV = useMemo(() => slotsVisitante.map((s) => posBase(s, false)), [slotsVisitante]);

  // Posición de cada ficha en este turno: el que ataca se adelanta, el que defiende retrocede un poco,
  // y los que tocan la pelota se acercan a la jugada.
  function posFicha(i: number, esLocal: boolean): Punto {
    const base = (esLocal ? basesL : basesV)[i];
    if (!turno) return base;
    const dir = esLocal ? 1 : -1;
    const ataca = (turno.ataca === 'local') === esLocal;
    const prof = PROFUNDIDAD[turno.llegada];
    let dx = ataca ? 9 * prof : -4 * prof;
    // Los de la defensa suben menos que los de arriba
    const factorLinea = 0.4 + 0.6 * (1 - (esLocal ? slotsLocal : slotsVisitante)[i].y / 100);
    dx *= ataca ? factorLinea * 1.4 : 1;
    let dy = 0;
    if (ataca && turno.cadena.includes(i)) {
      dx += 3 * prof;
      dy = (50 - base.y) * 0.08;
    }
    return { x: acotar(base.x + dir * dx, 2, 98), y: acotar(base.y + dy, 5, 95) };
  }

  // Posición de la pelota: va pasando de ficha en ficha de la cadena y, si hay remate, vuela al arco
  function posPelota(): Punto {
    if (!turno) return { x: 50, y: 50 };
    const esLocal = turno.ataca === 'local';
    const cad = turno.cadena;
    const pts = cad.map((i) => posFicha(i, esLocal));
    const dir = esLocal ? 1 : -1;
    const arco: Punto = { x: esLocal ? 98 : 2, y: 50 + (turno.cadena.length % 2 ? 4 : -4) };
    if (turno.llegada === 'remate' && pts.length) {
      // 0-0.65: pases; 0.65-1: vuelo al arco
      if (frac >= 0.65) {
        const k = (frac - 0.65) / 0.35;
        const p = pts[pts.length - 1];
        return { x: p.x + (arco.x - p.x) * k, y: p.y + (arco.y - p.y) * k };
      }
      return interpolar(pts, frac / 0.65);
    }
    if (!pts.length) return { x: 50 + dir * 5, y: 50 };
    return interpolar(pts, frac);
  }

  function interpolar(pts: Punto[], k: number): Punto {
    if (pts.length === 1) return pts[0];
    const seg = k * (pts.length - 1);
    const i = Math.min(pts.length - 2, Math.floor(seg));
    const f = seg - i;
    return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * f, y: pts[i].y + (pts[i + 1].y - pts[i].y) * f };
  }

  const pelota = posPelota();
  const minuto = Math.min(90, turnoIdx + 1);
  const eventos = resultado.eventos;
  const textoJugada = turno
    ? turno.llegada === 'remate' && turno.resultado
      ? `${ETIQUETA[turno.resultado]} — ${(turno.ataca === 'local' ? local : visitante).jugadores[turno.cadena[turno.cadena.length - 1]].nombre}`
      : turno.llegada === 'sinRemate'
        ? `${turno.ataca === 'local' ? nombreLocal : nombreVisitante} llega al área pero no define`
        : `${turno.ataca === 'local' ? nombreLocal : nombreVisitante} ataca, la jugada se frena en el medio`
    : '';

  // Transición suave de las fichas: más corta cuanto más rápida la reproducción
  const trans = `left ${(0.7 / vel).toFixed(2)}s ease, top ${(0.7 / vel).toFixed(2)}s ease`;

  const hayGolAhora = turno?.resultado === 'gol' && frac > 0.8;

  return (
    <div className="pf">
      <div className="pf-marcador">
        <span className="pf-equipo" style={{ borderColor: colorLocal }}>
          {nombreLocal}
        </span>
        <b className="pf-goles">
          {golesHasta.gl} - {golesHasta.gv}
        </b>
        <span className="pf-equipo" style={{ borderColor: colorVisitante }}>
          {nombreVisitante}
        </span>
        <span className="pf-reloj">{minuto}'</span>
      </div>

      <div className="pf-cancha">
        <svg className="pf-lineas" viewBox="0 0 105 68" preserveAspectRatio="none" aria-hidden="true">
          <g fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="0.35">
            <rect x="0.5" y="0.5" width="104" height="67" />
            <line x1="52.5" y1="0.5" x2="52.5" y2="67.5" />
            <circle cx="52.5" cy="34" r="9.15" />
            <rect x="0.5" y="13.85" width="16.5" height="40.3" />
            <rect x="0.5" y="24.85" width="5.5" height="18.3" />
            <rect x="88" y="13.85" width="16.5" height="40.3" />
            <rect x="99" y="24.85" width="5.5" height="18.3" />
          </g>
        </svg>

        {local.jugadores.map((j, i) => {
          const p = posFicha(i, true);
          const activo = turno?.ataca === 'local' && turno.cadena.includes(i);
          return (
            <div
              key={`l${j.id}`}
              className={`pf-ficha ${activo ? 'pf-activa' : ''}`}
              style={{ left: `${p.x}%`, top: `${p.y}%`, borderColor: colorLocal, transition: trans }}
              title={j.nombre}
            >
              <CaraJugador seed={j.caraSeed ?? 0} colorCamiseta={colorLocal} className="pf-cara" />
            </div>
          );
        })}
        {visitante.jugadores.map((j, i) => {
          const p = posFicha(i, false);
          const activo = turno?.ataca === 'visitante' && turno.cadena.includes(i);
          return (
            <div
              key={`v${j.id}`}
              className={`pf-ficha ${activo ? 'pf-activa' : ''}`}
              style={{ left: `${p.x}%`, top: `${p.y}%`, borderColor: colorVisitante, transition: trans }}
              title={j.nombre}
            >
              <CaraJugador seed={j.caraSeed ?? 0} colorCamiseta={colorVisitante} className="pf-cara" />
            </div>
          );
        })}

        <div className="pf-pelota" style={{ left: `${pelota.x}%`, top: `${pelota.y}%` }} />
        {hayGolAhora && <div className="pf-gol">¡GOL!</div>}
      </div>

      <p className="pf-texto">{textoJugada}</p>

      <div className="pf-controles">
        <button
          type="button"
          className="boton-principal"
          onClick={() => {
            if (t >= total) setT(0);
            setJugando((j) => !j);
          }}
        >
          {jugando ? 'Pausa' : t >= total ? 'Ver de nuevo' : 'Reproducir'}
        </button>
        <button
          type="button"
          onClick={() => {
            setT(0);
            setJugando(false);
          }}
        >
          Reiniciar
        </button>
        <span className="pf-vel">
          Velocidad
          {VELOCIDADES.map((v) => (
            <button key={v} type="button" className={v === vel ? 'boton-principal' : ''} onClick={() => setVel(v)}>
              {v}x
            </button>
          ))}
        </span>
      </div>

      {/* Línea de tiempo: un casillero por minuto. Color = quién tuvo la pelota, intensidad = qué tan lejos llegó. */}
      <div className="pf-tiempo" role="group" aria-label="Línea de tiempo del partido">
        {turnos.map((tr, i) => {
          const color = tr.ataca === 'local' ? colorLocal : colorVisitante;
          const op = tr.llegada === 'frenado' ? 0.3 : tr.llegada === 'sinRemate' ? 0.6 : 1;
          return (
            <button
              key={i}
              type="button"
              className={`pf-tick ${i === turnoIdx ? 'pf-tick-actual' : ''} ${tr.importante ? 'pf-tick-imp' : ''}`}
              style={{ background: color, opacity: op }}
              title={`${tr.minuto}' ${tr.resultado ? ETIQUETA[tr.resultado] : tr.llegada}`}
              onClick={() => {
                setT(i);
                setJugando(false);
              }}
            >
              {tr.resultado === 'gol' ? '⚽' : ''}
            </button>
          );
        })}
      </div>
      <p className="pf-leyenda">
        Cada casillero es un minuto. Color más fuerte = la jugada llegó más lejos; ⚽ = gol; borde claro = momento importante (donde
        actúa el aura). Tocá un casillero para saltar a ese minuto.
      </p>

      <ul className="pf-eventos">
        {eventos.map((ev, i) => (
          <li
            key={i}
            className={ev.tipo === 'gol' ? 'evento-gol' : ''}
            onClick={() => {
              setT(Math.max(0, ev.minuto - 3));
              setJugando(false);
            }}
          >
            <span className="evento-min">{ev.minuto}'</span> {ETIQUETA[ev.tipo]} - {ev.jugador} (
            {ev.equipo === 'local' ? nombreLocal : nombreVisitante})
          </li>
        ))}
      </ul>
    </div>
  );
}
