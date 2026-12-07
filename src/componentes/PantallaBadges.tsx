import { useMemo, useState } from 'react';
import { BADGES, NIVELES_BADGE, type Badge, type NivelBadge } from '../../engine/badges';
import { STATS_ARQUERO_PROPIAS, type NombreStat } from '../../engine/tipos';
import { COLOR_NIVEL, IconoBadge } from './IconoBadge';
import { STATS } from './DetalleJugador';

const NOMBRE_STAT: Record<string, string> = Object.fromEntries(STATS.map((s) => [s.clave, s.nombre]));
type Filtro = 'todos' | 'campo' | 'arquero';

// Los de arquero son los que suman a alguna stat propia del arquero.
const esDeArquero = (b: Badge) =>
  Object.values(b.niveles).some((m) => Object.keys(m ?? {}).some((k) => (STATS_ARQUERO_PROPIAS as readonly string[]).includes(k)));

const total = (m: Partial<Record<NombreStat, number>>) => Object.values(m).reduce((a, v) => a + (v as number), 0);

function Mods({ badge, nivel }: { badge: Badge; nivel: NivelBadge }) {
  const mods = badge.niveles[nivel];
  if (!mods) return <span style={{ color: 'var(--suave)' }}>-</span>;
  const lista = Object.entries(mods) as [NombreStat, number][];
  if (lista.length === 0) return <span style={{ color: 'var(--suave)' }}>Efecto especial</span>;
  return (
    <span style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 10px' }}>
      {lista.map(([k, v]) => (
        <span key={k} style={{ whiteSpace: 'nowrap' }}>
          {NOMBRE_STAT[k] ?? k} <b style={{ color: v > 0 ? '#3ddc84' : '#ff6b6b' }}>{v > 0 ? '+' : ''}{v}</b>
        </span>
      ))}
    </span>
  );
}

export function PantallaBadges() {
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const lista = useMemo(
    () => BADGES.filter((b) => (filtro === 'todos' ? true : filtro === 'arquero' ? esDeArquero(b) : !esDeArquero(b))),
    [filtro],
  );
  return (
    <main style={{ padding: '16px 24px', display: 'grid', gap: 16 }}>
      <section className="panel">
        <h2>Badges ({lista.length})</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 10 }}>
          <label>
            Mostrar{' '}
            <select value={filtro} onChange={(e) => setFiltro(e.target.value as Filtro)}>
              <option value="todos">Todos</option>
              <option value="campo">De campo</option>
              <option value="arquero">De arquero</option>
            </select>
          </label>
          <span className="ayuda">
            Cada badge suma a las stats del jugador, que lo tiene una sola vez y en un solo nivel. Entre paréntesis, el total de puntos que da cada nivel.
          </span>
        </div>
        <div className="tabla-scroll">
          <table className="tabla">
            <thead>
              <tr>
                <th>Badge</th>
                <th>Descripción</th>
                <th>Objetivo (plata / oro / platino)</th>
                {NIVELES_BADGE.map((n) => (
                  <th key={n} style={{ color: COLOR_NIVEL[n], textTransform: 'capitalize' }}>{n}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lista.map((b) => (
                <tr key={b.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <IconoBadge id={b.id} nivel={NIVELES_BADGE.find((n) => b.niveles[n]) ?? 'oro'} tam={32} />
                      <b>{b.nombre}</b>
                    </span>
                  </td>
                  <td style={{ color: 'var(--suave)', minWidth: 200 }}>{b.descripcion}</td>
                  <td style={{ minWidth: 220, verticalAlign: 'top' }}>
                    {b.objetivo.texto}
                    <div>
                      {b.objetivo.umbrales.map((u, i) => (
                        <b key={i} style={{ color: COLOR_NIVEL[NIVELES_BADGE[i]], marginRight: 8 }}>{u}</b>
                      ))}
                      {b.objetivo.contadorNuevo && <small style={{ color: 'var(--suave)' }} title="El motor todavía no registra este dato">(contador nuevo)</small>}
                    </div>
                  </td>
                  {NIVELES_BADGE.map((n) => (
                    <td key={n} style={{ verticalAlign: 'top' }}>
                      <Mods badge={b} nivel={n} />
                      {b.niveles[n] && Object.keys(b.niveles[n] ?? {}).length > 0 && (
                        <small style={{ color: 'var(--suave)' }}>({total(b.niveles[n] ?? {})} pts)</small>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
