import { useState, type CSSProperties } from 'react';
import type { ConfigClub } from '../club';
import {
  CAPACIDAD_ESTADIO, ESTADIOS, OCUPACION_PROVISORIA, PRECIO_ENTRADA, SECTORES, capacidadTotal, fichaDe, recaudacionEstimada,
  type ColoresEstadio, type ConfigEstadio, type ModeloEstadio, type SectorEstadio,
} from '../estadio';
import { VistaEstadio } from './VistaEstadio';

interface Props {
  club: ConfigClub;
  estadio: ConfigEstadio;
  onCambiar: (e: ConfigEstadio) => void;
}

const num = (n: number) => n.toLocaleString('es-AR');
const plata = (n: number) => `$ ${n.toLocaleString('es-AR')}`;
const CAMPOS_COLOR: { clave: keyof ColoresEstadio; etiqueta: string }[] = [
  { clave: 'asientos', etiqueta: 'Asientos (plateas)' },
  { clave: 'hinchada1', etiqueta: 'Hinchada: color 1' },
  { clave: 'hinchada2', etiqueta: 'Hinchada: color 2' },
  { clave: 'palcos', etiqueta: 'Palcos VIP' },
  { clave: 'cesped', etiqueta: 'Césped' },
  { clave: 'fachada', etiqueta: 'Fachada / exterior' },
];
const tarjeta: CSSProperties = { border: '1px solid var(--borde)', borderRadius: 10, padding: 10, background: 'var(--bg-elev)', marginBottom: 10 };

export function PantallaEstadio({ club, estadio, onCambiar }: Props) {
  const [resaltado, setResaltado] = useState<SectorEstadio | null>(null);
  const [vista, setVista] = useState<ModeloEstadio>(estadio.modelo); // el modelo que se está mirando (puede no ser el del club)
  const mirado = fichaDe(vista);
  const esElTuyo = vista === estadio.modelo;
  const camiseta = club.camisetaTitular;
  const porDefecto: Record<keyof ColoresEstadio, string> = {
    asientos: camiseta.colorPrincipal, hinchada1: camiseta.colorPrincipal, hinchada2: camiseta.colorSecundario,
    palcos: '#f5c542', cesped: '#2f8f46', fachada: '#b9aa88',
  };
  const cambiarColor = (k: keyof ColoresEstadio, v: string) => onCambiar({ ...estadio, colores: { ...estadio.colores, [k]: v } });
  const hayColores = Object.values(estadio.colores).some(Boolean);
  const nombre = estadio.nombre.trim() || `Estadio de ${club.nombre}`;

  return (
    <main style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) minmax(300px, 1fr)', gap: 12, padding: '12px 24px', alignItems: 'start' }}>
      <section className="panel">
        <h2>{nombre}</h2>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <VistaEstadio club={club} modelo={vista} colores={estadio.colores} seleccion={resaltado} ancho={720} />
        </div>
        <label style={{ display: 'block', marginTop: 10, fontSize: 12 }}>
          Nombre del estadio
          <input type="text" maxLength={28} value={estadio.nombre} placeholder={`Estadio de ${club.nombre}`} onChange={(e) => onCambiar({ ...estadio, nombre: e.target.value })} />
        </label>

        <div style={{ marginTop: 14 }}>
          <b style={{ fontSize: 13 }}>Catálogo de estadios</b>
          <p className="ayuda" style={{ margin: '2px 0 8px' }}>Todos tienen la misma capacidad y funcionan igual: elegí el que más te guste. Tocá uno para verlo.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>
            {ESTADIOS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={vista === f.id}
                onClick={() => setVista(f.id)}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 4, padding: 5, background: 'var(--bg-elev)', border: vista === f.id ? '2px solid var(--club)' : '1px solid var(--borde)', borderRadius: 10, color: 'var(--texto)', cursor: 'pointer', fontSize: 11, textAlign: 'left' }}
              >
                <VistaEstadio club={club} modelo={f.id} colores={estadio.colores} ancho={140} />
                <b style={{ fontSize: 12 }}>{f.nombre}</b>
                {f.id === estadio.modelo && <span style={{ fontSize: 10, color: 'var(--club)' }}>● Tu estadio</span>}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="panel" style={{ maxHeight: 'calc(100vh - 110px)', overflowY: 'auto' }}>
        <h2>{mirado.nombre}</h2>
        <p className="ayuda" style={{ margin: '0 0 8px' }}>{mirado.descripcion}</p>

        <div style={tarjeta}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <b>Capacidad total</b>
            <b style={{ fontSize: 16 }}>{num(capacidadTotal())}</b>
          </div>
          <div style={{ fontSize: 12, marginTop: 6 }}>
            Recaudación estimada por partido: <b>{plata(recaudacionEstimada())}</b>
            <span className="ayuda"> (con {Math.round(OCUPACION_PROVISORIA * 100)}% de ocupación; valores provisorios)</span>
          </div>
        </div>

        {SECTORES.map((s) => {
          const lugares = CAPACIDAD_ESTADIO[s.id];
          return (
            <div
              key={s.id}
              style={{ ...tarjeta, opacity: lugares > 0 ? 1 : 0.6, outline: resaltado === s.id ? '2px solid var(--club)' : 'none' }}
              onMouseEnter={() => setResaltado(s.id)}
              onMouseLeave={() => setResaltado(null)}
              onFocus={() => setResaltado(s.id)}
              onBlur={() => setResaltado(null)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <b>{s.nombre}</b>
                <span style={{ fontSize: 13 }}>
                  {lugares > 0 ? <b>{num(lugares)}</b> : '—'}
                  {lugares > 0 && <span className="ayuda"> lugares</span>}
                </span>
              </div>
              <p className="ayuda" style={{ margin: '2px 0 0' }}>
                {lugares > 0 ? `${s.ayuda} Entrada: ${plata(PRECIO_ENTRADA[s.id])}.` : 'Este estadio no tiene este sector.'}
              </p>
            </div>
          );
        })}

        <div style={tarjeta}>
          <b>Colores</b>
          <p className="ayuda" style={{ margin: '2px 0 8px' }}>Se aplican a todos los modelos. Lo que no cambies sigue los colores del club.</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {CAMPOS_COLOR.map((c) => (
              <label key={c.clave} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                <input type="color" value={estadio.colores[c.clave] ?? porDefecto[c.clave]} onChange={(e) => cambiarColor(c.clave, e.target.value)} style={{ width: 34, height: 26, padding: 0, flex: 'none' }} />
                {c.etiqueta}
              </label>
            ))}
          </div>
          <button type="button" disabled={!hayColores} onClick={() => onCambiar({ ...estadio, colores: {} })} style={{ marginTop: 8 }}>
            Colores del club
          </button>
        </div>

        <div style={tarjeta}>
          {esElTuyo ? (
            <b>Este es el estadio del club.</b>
          ) : (
            <button type="button" onClick={() => onCambiar({ ...estadio, modelo: mirado.id })}>
              Usar este estadio
            </button>
          )}
          <p className="ayuda" style={{ margin: '8px 0 0' }}>
            La capacidad y los precios son provisorios: se definen cuando esté la economía.
          </p>
        </div>
      </section>
    </main>
  );
}
