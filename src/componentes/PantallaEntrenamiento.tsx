import { useMemo, useState } from 'react';
import type { Jugador, Posicion } from '../../engine/tipos';
import { mejoresPuestos } from '../../engine/valoracion';
import {
  ANCHO_SCOUT,
  CONFIG_ENTRENADOR,
  CUPOS_POR_PLAN,
  DIAS_POR_TEMPORADA,
  asignar,
  autoasignarPlanes,
  contratarEntrenador,
  contratarScout,
  despedirEntrenador,
  despedirScout,
  nivelScout,
  pasarDia,
  rangoVisible,
  statsRedondeadas,
  usosPlan,
  type EstadoEntrenamiento,
  type EstadoJugador,
  type NivelEntrenador,
} from '../../engine/entrenamiento';
import { colorValor } from '../utilidades';
import { STATS } from './DetalleJugador';
import { BarraForma, PastillaPos } from './Visuales';

const ETIQUETA: Record<string, string> = Object.fromEntries(STATS.map((s) => [s.clave, s.nombre]));
const nombreStat = (k: string) => ETIQUETA[k] ?? k;
const ORDEN_POS: Record<Posicion, number> = { POR: 0, DEF: 1, MED: 2, DEL: 3 };
const VERDE = 'var(--club)';
const ROJO = '#ff4d4d';

interface Props {
  plantel: Jugador[];
  estado: EstadoEntrenamiento;
  onEstado: (e: EstadoEntrenamiento) => void; // cambios de asignación o de staff
  onPasar: (e: EstadoEntrenamiento) => void; // después de pasar día(s): la app actualiza las stats y la forma del plantel
  onReiniciar: () => void;
}

const delta = (x: number, dec = 2) => (Math.abs(x) < 0.005 ? '–' : `${x > 0 ? '+' : ''}${x.toFixed(dec)}`);
const colorDelta = (x: number) => (x > 0.005 ? VERDE : x < -0.005 ? ROJO : 'var(--suave)');

function codificar(j: EstadoJugador): string {
  const a = j.asignacion;
  return a.modo === 'plan' ? `plan:${a.planId}` : a.modo === 'foco' ? `foco:${a.stat}` : 'ninguno';
}

export function PantallaEntrenamiento({ plantel, estado, onEstado, onPasar, onReiniciar }: Props) {
  const [seleccionadoId, setSeleccionadoId] = useState<string | null>(null);
  const [verReal, setVerReal] = useState(false);
  const [nivelEnt, setNivelEnt] = useState<NivelEntrenador>('basico');
  const [nivelSc, setNivelSc] = useState<1 | 2 | 3>(1);
  const [aviso, setAviso] = useState('');
  // Lo que cambió en el último avance (por jugador y por stat), para ver cuánto suben
  const [cambios, setCambios] = useState<Record<string, Record<string, number>>>({});
  const [diasAvanzados, setDiasAvanzados] = useState(0);

  const nScout = nivelScout(estado);
  const filas = useMemo(() => {
    const r = plantel
      .filter((j) => estado.jugadores[j.id])
      .map((j) => {
        const e = estado.jugadores[j.id];
        const actual = mejoresPuestos({ ...j, ...statsRedondeadas(e) } as Jugador)[0].valor;
        const inicial = mejoresPuestos({ ...j, ...Object.fromEntries(Object.entries(e.inicial).map(([k, v]) => [k, Math.round(v)])) } as Jugador)[0].valor;
        return { j, e, actual, inicial };
      });
    r.sort((a, b) => ORDEN_POS[a.j.posicion] - ORDEN_POS[b.j.posicion] || b.actual - a.actual);
    return r;
  }, [plantel, estado]);

  const sel = filas.find((f) => f.j.id === seleccionadoId) ?? null;
  const etiquetaPlan = (planId: string) => {
    const p = estado.planes.find((x) => x.id === planId);
    if (!p) return planId;
    const ent = estado.entrenadores.find((x) => x.id === p.entrenadorId);
    const n = p.id.split('-p')[1];
    return `Plan ${n} (${ent ? ent.nombre : '?'}): ${p.stats.map(nombreStat).join(' + ')}`;
  };

  function avanzar(dias: number) {
    const antes = estado;
    let e = estado;
    const temporada0 = estado.temporada;
    for (let i = 0; i < dias; i++) e = pasarDia(e);
    const dif: Record<string, Record<string, number>> = {};
    for (const [id, j] of Object.entries(e.jugadores)) {
      const a = antes.jugadores[id];
      if (!a) continue;
      dif[id] = {};
      for (const k of Object.keys(j.valor)) dif[id][k] = j.valor[k] - (a.valor[k] ?? 0);
    }
    setCambios(dif);
    setDiasAvanzados(dias);
    setAviso(
      e.temporada !== temporada0
        ? `Terminó la temporada ${temporada0}: todos cumplieron un año (el declive físico ya se aplicó), los planes se renovaron y hay que volver a asignarlos.`
        : '',
    );
    onPasar(e);
  }

  function cambiarAsignacion(id: string, valor: string) {
    if (valor === 'ninguno') onEstado(asignar(estado, id, { asignacion: { modo: 'ninguno' } }));
    else if (valor.startsWith('plan:')) onEstado(asignar(estado, id, { asignacion: { modo: 'plan', planId: valor.slice(5) } }));
    else if (valor.startsWith('foco:')) onEstado(asignar(estado, id, { asignacion: { modo: 'foco', stat: valor.slice(5) } }));
  }

  return (
    <main style={{ padding: '16px 24px', display: 'grid', gap: 16 }}>
      <section className="panel">
        <h2>
          Entrenamiento · Temporada {estado.temporada} · Día {estado.dia} de {DIAS_POR_TEMPORADA}
        </h2>
        <div className="controles" style={{ alignItems: 'center' }}>
          <button type="button" className="boton-principal" onClick={() => avanzar(1)}>
            ▶ Pasar día
          </button>
          <button type="button" onClick={() => avanzar(DIAS_POR_TEMPORADA)}>
            ⏩ Pasar semana ({DIAS_POR_TEMPORADA} días)
          </button>
          <button type="button" onClick={() => onEstado(autoasignarPlanes(estado))} title="Le da a cada jugador de campo el plan que más le sirve, respetando los cupos">
            Autoasignar planes
          </button>
          <button type="button" onClick={onReiniciar} title="Vuelve a sortear potenciales y deja stats y edades como están en el plantel original">
            Reiniciar prueba
          </button>
          <label className="casilla" style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <input type="checkbox" checked={verReal} onChange={(e) => setVerReal(e.target.checked)} />
            Modo prueba: ver nivel de talento
          </label>
        </div>
        {aviso && <p className="ayuda" style={{ color: 'var(--alerta)' }}>{aviso}</p>}
        <p className="ayuda">
          Cada día entrena una sesión. Entrenar no cansa. Los arqueros solo usan foco individual. Los
          rangos de potencial se afinan con scouts, con la edad y al acercarse al techo.
        </p>
      </section>

      <section className="panel">
        <h2>Staff</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
          <div>
            <div className="controles" style={{ alignItems: 'center' }}>
              <select value={nivelEnt} onChange={(e) => setNivelEnt(e.target.value as NivelEntrenador)}>
                {(Object.keys(CONFIG_ENTRENADOR) as NivelEntrenador[]).map((n) => (
                  <option key={n} value={n}>
                    {CONFIG_ENTRENADOR[n].nombre} · {CONFIG_ENTRENADOR[n].planes} planes · potencia {CONFIG_ENTRENADOR[n].potencia}
                  </option>
                ))}
              </select>
              <button type="button" onClick={() => onEstado(contratarEntrenador(estado, nivelEnt))}>
                + Contratar entrenador
              </button>
            </div>
            {estado.entrenadores.length === 0 && <p className="ayuda">Sin entrenadores: solo se puede usar foco individual.</p>}
            {estado.entrenadores.map((ent) => (
              <div key={ent.id} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <b>{ent.nombre}</b>
                  <button type="button" onClick={() => onEstado(despedirEntrenador(estado, ent.id))}>
                    Despedir
                  </button>
                </div>
                <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 13, color: 'var(--suave)' }}>
                  {estado.planes
                    .filter((p) => p.entrenadorId === ent.id)
                    .map((p) => (
                      <li key={p.id}>
                        {p.stats.map(nombreStat).join(' + ')}{' '}
                        <span style={{ color: usosPlan(estado, p.id) >= CUPOS_POR_PLAN ? 'var(--alerta)' : 'var(--texto)' }}>
                          ({usosPlan(estado, p.id)}/{CUPOS_POR_PLAN})
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
          <div>
            <div className="controles" style={{ alignItems: 'center' }}>
              <select value={nivelSc} onChange={(e) => setNivelSc(Number(e.target.value) as 1 | 2 | 3)}>
                {[1, 2, 3].map((n) => (
                  <option key={n} value={n}>
                    Scout nivel {n} · rango ±{ANCHO_SCOUT[n]}
                  </option>
                ))}
              </select>
              <button type="button" onClick={() => onEstado(contratarScout(estado, nivelSc))}>
                + Contratar scout
              </button>
            </div>
            <p className="ayuda">Rango actual de potencial: ±{ANCHO_SCOUT[nScout]}{nScout === 0 ? ' (sin scout)' : ` (mejor scout: nivel ${nScout})`}. Se achica a la mitad desde los 26 años.</p>
            {estado.scouts.map((s) => (
              <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <b>{s.nombre}</b>
                <button type="button" onClick={() => onEstado(despedirScout(estado, s.id))}>
                  Despedir
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>Jugadores</h2>
        <div className="tabla-scroll">
          <table className="tabla">
            <thead>
              <tr>
                <th>Jugador</th>
                <th>Edad</th>
                <th>Valoración</th>
                <th>Forma</th>
                <th>Entrenamiento</th>
                <th>Último avance</th>
              </tr>
            </thead>
            <tbody>
              {filas.map(({ j, e, actual, inicial }) => {
                const avance = Object.values(cambios[j.id] ?? {}).reduce((s, x) => s + x, 0);
                const esArquero = j.posicion === 'POR';
                return (
                  <tr key={j.id} className={`fila-elegible ${j.id === seleccionadoId ? 'fila-titular' : ''}`} onClick={() => setSeleccionadoId(j.id)}>
                    <td>
                      <PastillaPos posicion={j.posicion} /> <span className="celda-nombre">{j.nombre}</span>
                      {verReal && <span className="estado"> · {e.talento}</span>}
                    </td>
                    <td>{e.edad}</td>
                    <td>
                      <span className="valor-stat" style={{ color: colorValor(actual) }}>{actual}</span>{' '}
                      <span style={{ fontSize: 11, color: colorDelta(actual - inicial) }}>{actual === inicial ? '' : `(${actual > inicial ? '+' : ''}${actual - inicial})`}</span>
                    </td>
                    <td>
                      <div className="celda-forma">
                        <BarraForma valor={e.forma} />
                      </div>
                    </td>
                    <td onClick={(ev) => ev.stopPropagation()}>
                      <select value={codificar(e)} onChange={(ev) => cambiarAsignacion(j.id, ev.target.value)} style={{ maxWidth: 300 }}>
                        <option value="ninguno">Sin entrenar</option>
                        {!esArquero && estado.planes.length > 0 && (
                          <optgroup label="Planes de entrenadores">
                            {estado.planes.map((p) => (
                              <option key={p.id} value={`plan:${p.id}`} disabled={usosPlan(estado, p.id) >= CUPOS_POR_PLAN && codificar(e) !== `plan:${p.id}`}>
                                {etiquetaPlan(p.id)} ({usosPlan(estado, p.id)}/{CUPOS_POR_PLAN})
                              </option>
                            ))}
                          </optgroup>
                        )}
                        <optgroup label="Foco individual">
                          {Object.keys(e.potencial).map((k) => (
                            <option key={k} value={`foco:${k}`}>
                              {nombreStat(k)}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </td>
                    <td style={{ color: colorDelta(avance), fontWeight: 600 }}>{diasAvanzados ? delta(avance) : '–'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {sel && (
        <section className="panel">
          <h2>
            {sel.j.nombre} · {sel.e.edad} años · valoración {sel.actual} (inicial {sel.inicial})
          </h2>
          <div className="tabla-scroll">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Stat</th>
                  <th>Actual</th>
                  <th>Potencial real</th>
                  <th>Potencial visible (scouts)</th>
                  <th>Subió desde el inicio</th>
                  <th>Último avance{diasAvanzados ? ` (${diasAvanzados} d)` : ''}</th>
                </tr>
              </thead>
              <tbody>
                {Object.keys(sel.e.potencial).map((k) => {
                  const r = rangoVisible(sel.e, k, nScout);
                  const total = sel.e.valor[k] - sel.e.inicial[k];
                  const d = cambios[sel.j.id]?.[k] ?? 0;
                  return (
                    <tr key={k}>
                      <td>{nombreStat(k)}</td>
                      <td>
                        <span className="valor-stat" style={{ color: colorValor(Math.round(sel.e.valor[k])) }}>{sel.e.valor[k].toFixed(1)}</span>
                      </td>
                      <td>
                        <span className="valor-stat" style={{ color: colorValor(sel.e.potencial[k]) }}>{sel.e.potencial[k]}</span>
                      </td>
                      <td>{r.techo ? <b style={{ color: 'var(--alerta)' }}>Techo alcanzado ({r.max})</b> : `${r.min}–${r.max}`}</td>
                      <td style={{ color: colorDelta(total) }}>{delta(total)}</td>
                      <td style={{ color: colorDelta(d) }}>{diasAvanzados ? delta(d) : '–'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
