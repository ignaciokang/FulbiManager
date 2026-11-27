import type { ReactNode } from 'react';
import { statsDe, type Jugador, type NombreStat } from '../../engine/tipos';
import { BADGES, bonusBadges, buscarBadge, type Badge } from '../../engine/badges';
import { buscarPuestoVal } from '../../engine/valoracion';
import type { RolMezcla } from '../../engine/valoracion';
import { colorForma, colorValor } from '../utilidades';
import { CaraJugador } from './CaraJugador';
import { PastillaPos } from './Visuales';

export const STATS: { clave: NombreStat; nombre: string }[] = [
  { clave: 'velocidad', nombre: 'Velocidad' },
  { clave: 'resistencia', nombre: 'Resistencia' },
  { clave: 'fuerza', nombre: 'Fuerza' },
  { clave: 'garra', nombre: 'Garra' },
  { clave: 'marcaje', nombre: 'Marcaje' },
  { clave: 'posicionamiento', nombre: 'Posicionamiento' },
  { clave: 'agilidad', nombre: 'Agilidad' },
  { clave: 'control', nombre: 'Control' },
  { clave: 'tiroLargo', nombre: 'Tiro largo' },
  { clave: 'inteligencia', nombre: 'Inteligencia' },
  { clave: 'tecnica', nombre: 'Técnica' },
  { clave: 'remate', nombre: 'Remate' },
  { clave: 'gambeta', nombre: 'Gambeta' },
  { clave: 'paseCorto', nombre: 'Pase corto' },
  { clave: 'paseLargo', nombre: 'Pase largo' },
  { clave: 'cabezazo', nombre: 'Cabezazo' },
  { clave: 'salto', nombre: 'Salto' },
  { clave: 'barrida', nombre: 'Barrida' },
  { clave: 'anticipacion', nombre: 'Anticipación' },
  { clave: 'reflejos', nombre: 'Reflejos' },
  { clave: 'atajada', nombre: 'Atajada' },
  { clave: 'corteCentros', nombre: 'Corte en los centros' },
  { clave: 'achique', nombre: 'Achique' },
  { clave: 'atajapenales', nombre: 'Atajapenales' },
  { clave: 'juegoConPies', nombre: 'Juego con los pies' },
  { clave: 'comando', nombre: 'Comando de área' },
  { clave: 'aura', nombre: 'Aura' },
];

// Pie hábil, pierna inhábil (0-5 estrellas) y altura del jugador
export function DatosFisicos({ jugador }: { jugador: Jugador }) {
  const est = jugador.piernaInhabil ?? 3;
  return (
    <div className="datos-fisicos" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', fontSize: 12, color: 'var(--suave)', margin: '6px 0' }}>
      <span title="Pierna con la que juega mejor">Pie hábil: <b style={{ color: 'var(--texto)' }}>{jugador.pieHabil === 'I' ? 'Izquierdo' : 'Derecho'}</b></span>
      <span title="Qué tan bien juega con la otra pierna (5 = ambidiestro)">
        Pierna inhábil: <b style={{ color: 'var(--texto)', letterSpacing: 1 }}>{'★'.repeat(est)}{'☆'.repeat(5 - est)}</b>
      </span>
      <span title="Solo cuenta en el juego aéreo y los cabezazos">Altura: <b style={{ color: 'var(--texto)' }}>{jugador.altura ?? (jugador.posicion === 'POR' ? 188 : 178)} cm</b></span>
    </div>
  );
}

interface Props {
  jugador: Jugador;
  onBadges?: (ids: string[]) => void; // si está, se pueden agregar y quitar badges (para probar)
  colorCamiseta: string;
  forma: number;
  valor: number; // valoración en el puesto donde juega
  nombreRol: string;
  roles: RolMezcla[];
  acciones?: ReactNode; // botones (comparar, cambiar jugador, cerrar)
  children?: ReactNode; // instrucciones del puesto (roles, flechas, conocimiento)
}

export function DetalleJugador({ jugador, onBadges, colorCamiseta, forma, valor, nombreRol, roles, acciones, children }: Props) {
  // Las stats que más importan en el rol principal se marcan
  const principal = buscarPuestoVal(roles[0].id);
  const bonus = bonusBadges(jugador);
  const misBadges = (jugador.badges ?? []).map((id) => buscarBadge(id)).filter((b): b is Badge => !!b);
  const disponibles = BADGES.filter((b) => !(jugador.badges ?? []).includes(b.id));
  return (
    <div className="detalle">
      {acciones && <div className="detalle-acciones">{acciones}</div>}
      <div className="detalle-cabeza">
        <CaraJugador seed={jugador.caraSeed ?? 0} colorCamiseta={colorCamiseta} forma="cuadrado" className="detalle-cara" />
        <div className="detalle-datos">
          <div className="detalle-nombre">{jugador.nombre}</div>
          <div className="detalle-sub">
            <PastillaPos posicion={jugador.posicionNatural ?? jugador.posicion} />
            <span>{nombreRol}</span>
          </div>
          <div className="detalle-barras">
            <div>
              <small>Valoración</small>
              <b className="detalle-valor" style={{ color: colorValor(valor) }}>
                {valor}
              </b>
            </div>
            <div>
              <small>Forma</small>
              <b className="detalle-valor" style={{ color: colorForma(forma) }}>
                {Math.round(forma)}
              </b>
            </div>
          </div>
        </div>
      </div>

      <DatosFisicos jugador={jugador} />
      <div className="detalle-stats">
        {STATS.filter((s) => statsDe(jugador.posicion).includes(s.clave)).map((s) => {
          const base = jugador[s.clave];
          const plus = bonus[s.clave] ?? 0;
          const v = base + plus;
          const marca = principal.primarias.includes(s.clave) ? 'primaria' : principal.secundarias.includes(s.clave) ? 'secundaria' : '';
          return (
            <div key={s.clave} className={`stat-fila ${marca}`} title={marca ? `Stat ${marca} para ${principal.nombre}` : undefined}>
              <span className="stat-nombre">{s.nombre}</span>
              <div className="stat-barra">
                <div style={{ width: `${Math.min(100, v)}%`, background: colorValor(Math.min(99, v)) }} />
              </div>
              <b style={{ color: colorValor(Math.min(99, v)) }}>
                {v}
                {plus !== 0 && <small style={{ color: plus > 0 ? '#3ddc84' : '#ff6b6b', marginLeft: 4 }}>({plus > 0 ? '+' : ''}{plus})</small>}
              </b>
            </div>
          );
        })}
      </div>
      {(misBadges.length > 0 || onBadges) && (
        <div className="detalle-badges" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '8px 0' }}>
          {misBadges.map((b) => (
            <span key={b.id} title={`${b.descripcion} ${Object.entries(b.mods).map(([k, x]) => `${k} ${x > 0 ? '+' : ''}${x}`).join(', ')}`} style={{ border: '1px solid currentColor', borderRadius: 12, padding: '2px 8px', fontSize: 12 }}>
              🏅 {b.nombre}
              {onBadges && (
                <button type="button" aria-label={`Quitar ${b.nombre}`} onClick={() => onBadges((jugador.badges ?? []).filter((x) => x !== b.id))} style={{ marginLeft: 4, background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}>×</button>
              )}
            </span>
          ))}
          {onBadges && disponibles.length > 0 && (
            <select value="" onChange={(e) => e.target.value && onBadges([...(jugador.badges ?? []), e.target.value])} aria-label="Agregar badge">
              <option value="">+ Agregar badge…</option>
              {disponibles.map((b) => (
                <option key={b.id} value={b.id}>{b.nombre}</option>
              ))}
            </select>
          )}
        </div>
      )}
      <p className="ayuda">
        Las stats resaltadas son las que más pesan en el rol principal ({principal.nombre}): más fuertes las primarias,
        suaves las secundarias.
      </p>
      {children}
    </div>
  );
}
