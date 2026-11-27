import { useState } from 'react';
import { analizarPlantel, analizarTactica, compararTacticas, type Consejo, type Nivel } from '../analisisTactica';
import { celdasDeFormacion, FORMACIONES, type Celda } from '../formaciones';
import { instruccionesDe, type Instrucciones } from '../../engine/espacial/estilos';
import type { Estilo, Formacion, Jugador } from '../../engine/tipos';

const ICONO: Record<Nivel, string> = { alerta: '⛔', aviso: '⚠️', info: 'ℹ️', ok: '✅' };
const COLOR: Record<Nivel, string> = { alerta: '#b91c1c', aviso: '#b45309', info: '#475569', ok: '#15803d' };

function Lista({ consejos }: { consejos: Consejo[] }) {
  return (
    <ul style={{ margin: '6px 0 0', padding: 0, listStyle: 'none', display: 'grid', gap: 4 }}>
      {consejos.map((c, i) => (
        <li key={i} style={{ color: COLOR[c.nivel] }}>
          <span aria-hidden="true">{ICONO[c.nivel]}</span> {c.texto}
        </li>
      ))}
    </ul>
  );
}

const caja = { border: '1px solid #cbd5e1', borderRadius: 8, padding: '8px 12px', margin: '8px 0', fontSize: 13 } as const;

// Dos cajas: el análisis de la táctica propia (formación + plantel) y la comparación contra otra formación.
// Más adelante el rival saldrá del scouteo; por ahora se elige una formación y un estilo.
export function AnalisisTactica({ celdas, ins, jugadores }: { celdas: Celda[]; ins: Instrucciones; jugadores: Jugador[] | null }) {
  const [rivalForm, setRivalForm] = useState<Formacion | ''>('');
  const rivalEstilo: Estilo = 'equilibrado';
  const propios = [...analizarTactica(celdas, ins, 'propio'), ...(jugadores ? analizarPlantel(jugadores, celdas, ins) : [])];
  const orden: Record<Nivel, number> = { alerta: 0, aviso: 1, info: 2, ok: 3 };
  propios.sort((a, b) => orden[a.nivel] - orden[b.nivel]);
  // si hay problemas, el "equilibrada" no corresponde
  const conProblemas = propios.some((c) => c.nivel === 'alerta' || c.nivel === 'aviso');
  const lista = conProblemas ? propios.filter((c) => c.nivel !== 'ok') : propios;
  const cmp = rivalForm
    ? compararTacticas({ celdas, ins }, { celdas: celdasDeFormacion(rivalForm), ins: instruccionesDe(rivalEstilo, {}) })
    : null;
  return (
    <>
      <aside style={caja} aria-label="Análisis de la táctica">
        <strong>Análisis de tu táctica</strong>
        <Lista consejos={lista} />
      </aside>
      <aside style={caja} aria-label="Comparación con un rival">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <strong>Comparar con un rival</strong>
          <select value={rivalForm} onChange={(e) => setRivalForm(e.target.value as Formacion | '')} aria-label="Formación del rival">
            <option value="">Elegí una formación…</option>
            {FORMACIONES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
        {cmp && <Lista consejos={cmp} />}
      </aside>
    </>
  );
}
