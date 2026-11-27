import type { Jugador } from '../../engine/tipos';
import type { ClavePateador } from '../../engine/espacial/tipos';

// Pelota parada guardada en cada táctica: se guardan ids de jugador, el motor las traduce a casilleros.
export interface PelotaParadaGuardada {
  pateadores: Partial<Record<ClavePateador, string>>;
  cabeceadores: string[]; // orden de prioridad (los que faltan se agregan al final automáticamente)
}

export const PARADA_VACIA = (): PelotaParadaGuardada => ({ pateadores: {}, cabeceadores: [] });

export const PATEADORES: { clave: ClavePateador; nombre: string }[] = [
  { clave: 'penales', nombre: 'Penales' },
  { clave: 'cornerD', nombre: 'Córner derecho' },
  { clave: 'cornerI', nombre: 'Córner izquierdo' },
  { clave: 'libreCercanoD', nombre: 'Tiro libre cercano derecho' },
  { clave: 'libreCercanoI', nombre: 'Tiro libre cercano izquierdo' },
  { clave: 'libreLejanoD', nombre: 'Tiro libre lejano derecho' },
  { clave: 'libreLejanoI', nombre: 'Tiro libre lejano izquierdo' },
];

const aereo = (j: Jugador) => j.cabezazo * 0.8 + j.salto * 0.2 + 0.4 * ((j.altura ?? 178) - 178);

// Orden efectivo de cabeceadores: lo elegido (solo titulares de campo) y después los mejores de juego aéreo
export function ordenCabeceadores(guardado: string[], campo: Jugador[]): Jugador[] {
  const porId = new Map(campo.map((j) => [j.id, j]));
  const out: Jugador[] = [];
  for (const id of guardado) {
    const j = porId.get(id);
    if (j && !out.includes(j)) out.push(j);
  }
  const resto = campo.filter((j) => !out.includes(j)).sort((a, b) => aereo(b) - aereo(a));
  return [...out, ...resto];
}

interface Props {
  campo: Jugador[]; // los 10 titulares sin el arquero
  valor: PelotaParadaGuardada;
  onCambio: (v: PelotaParadaGuardada) => void;
  nombreTactica: string;
}

export function PantallaParada({ campo, valor, onCambio, nombreTactica }: Props) {
  const orden = ordenCabeceadores(valor.cabeceadores, campo);
  const mover = (i: number, d: -1 | 1) => {
    const n = [...orden];
    const k = i + d;
    if (k < 0 || k >= n.length) return;
    [n[i], n[k]] = [n[k], n[i]];
    onCambio({ ...valor, cabeceadores: n.map((j) => j.id) });
  };
  return (
    <main className="grilla">
      <section className="panel">
        <h2>Pateadores</h2>
        <p className="ayuda">Táctica: {nombreTactica}. Derecha e izquierda son desde el punto de vista de tu equipo atacando. Si el elegido no está en la cancha, patea el que el motor considere mejor.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: '8px 12px', alignItems: 'center' }}>
          {PATEADORES.map(({ clave, nombre }) => (
            <label key={clave} style={{ display: 'contents' }}>
              <span>{nombre}</span>
              <select
                value={valor.pateadores[clave] ?? ''}
                onChange={(e) => {
                  const p = { ...valor.pateadores };
                  if (e.target.value) p[clave] = e.target.value;
                  else delete p[clave];
                  onCambio({ ...valor, pateadores: p });
                }}
              >
                <option value="">Automático</option>
                {campo.map((j) => (
                  <option key={j.id} value={j.id}>
                    {`${j.nombre} (${j.posicion})`}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>Cabeceadores</h2>
        <p className="ayuda">
          Orden de prioridad de los 10 jugadores de campo. En un córner van hasta 4 (más los que marcan del otro lado, hasta 7) y en un tiro libre cercano van 3: se toman de arriba hacia abajo, salteando al que patea. El primero de la lista también es el blanco preferido del centro.
        </p>
        <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 4 }}>
          {orden.map((j, i) => (
            <li key={j.id} style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: i < 4 ? 1 : 0.7 }}>
              <strong style={{ width: 22, textAlign: 'right' }}>{i + 1}</strong>
              <span style={{ flex: 1 }}>{`${j.nombre} (${j.posicion}) · ${j.altura ?? '-'} cm · cabezazo ${Math.round(j.cabezazo)}`}</span>
              <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} aria-label="Subir">↑</button>
              <button type="button" onClick={() => mover(i, 1)} disabled={i === orden.length - 1} aria-label="Bajar">↓</button>
            </li>
          ))}
        </ol>
        <div className="controles">
          <button type="button" onClick={() => onCambio({ ...valor, cabeceadores: [] })}>Orden automático</button>
        </div>
      </section>
    </main>
  );
}

export interface Capitanes {
  capitan: string | null;
  sub: string | null;
}

export function PantallaCapitanes({ plantel, valor, onCambio }: { plantel: Jugador[]; valor: Capitanes; onCambio: (v: Capitanes) => void }) {
  const opciones = (excluir: string | null) => plantel.filter((j) => j.id !== excluir);
  return (
    <main className="grilla">
      <section className="panel">
        <h2>Capitanía</h2>
        <p className="ayuda">Elegí al capitán y al subcapitán. Si el capitán no está en la cancha, la cinta pasa al subcapitán.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: '8px 12px', alignItems: 'center' }}>
          <label style={{ display: 'contents' }}>
            <span>Capitán</span>
            <select value={valor.capitan ?? ''} onChange={(e) => onCambio({ capitan: e.target.value || null, sub: valor.sub === e.target.value ? null : valor.sub })}>
              <option value="">Sin elegir</option>
              {opciones(valor.sub).map((j) => (
                <option key={j.id} value={j.id}>{`${j.nombre} (${j.posicion})`}</option>
              ))}
            </select>
          </label>
          <label style={{ display: 'contents' }}>
            <span>Subcapitán</span>
            <select value={valor.sub ?? ''} onChange={(e) => onCambio({ ...valor, sub: e.target.value || null })}>
              <option value="">Sin elegir</option>
              {opciones(valor.capitan).map((j) => (
                <option key={j.id} value={j.id}>{`${j.nombre} (${j.posicion})`}</option>
              ))}
            </select>
          </label>
        </div>
      </section>
    </main>
  );
}
