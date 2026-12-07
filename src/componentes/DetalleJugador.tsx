import { useRef, type MouseEvent, type ReactNode } from 'react';
import { statsDe, type Jugador, type NombreStat } from '../../engine/tipos';
import { BADGES, NIVELES_BADGE, bonusBadges, claveBadge, idDeBadge, leerBadge, type BadgeJugador } from '../../engine/badges';
import { COLOR_NIVEL, IconoBadge } from './IconoBadge';
import { buscarPuestoVal, PESO_PRIMARIA, PESO_PRINCIPAL, PESO_RESTO, PESO_SECUNDARIA } from '../../engine/valoracion';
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

// Orden de las stats de campo en el detalle: columna izquierda (físicas, mentales y defensivas) y derecha (con la pelota y juego aéreo)
export const COL_IZQ: NombreStat[] = ['velocidad', 'resistencia', 'fuerza', 'agilidad', 'garra', 'inteligencia', 'posicionamiento', 'anticipacion', 'marcaje', 'barrida'];
export const COL_DER: NombreStat[] = ['remate', 'tiroLargo', 'gambeta', 'control', 'paseCorto', 'paseLargo', 'cabezazo', 'salto', 'tecnica', 'aura'];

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
  onStat?: (clave: NombreStat, valor: number) => void; // si está, aparecen flechas para subir o bajar cada stat y ver cuánto cambia la valoración (para probar)
  colorCamiseta: string;
  forma: number;
  valor: number; // valoración en el puesto donde juega
  nombreRol: string;
  roles: RolMezcla[];
  acciones?: ReactNode; // botones (comparar, cambiar jugador, cerrar)
  children?: ReactNode; // instrucciones del puesto (roles, flechas, conocimiento)
}

export function DetalleJugador({ jugador, onBadges, onStat, colorCamiseta, forma, valor, nombreRol, roles, acciones, children }: Props) {
  // Foto de las stats y la valoración al abrir al jugador, para mostrar cuánto cambió al tocar las flechas
  const inicio = useRef<{ id: string; stats: Partial<Record<NombreStat, number>>; valor: number }>({ id: '', stats: {}, valor: 0 });
  if (inicio.current.id !== jugador.id) {
    inicio.current = { id: jugador.id, stats: Object.fromEntries(statsDe(jugador.posicion).map((k) => [k, jugador[k]])), valor };
  }
  const difValor = valor - inicio.current.valor;
  const cambiar = (clave: NombreStat, paso: number, ev?: MouseEvent) => {
    const salto = ev?.shiftKey ? 5 : 1;
    onStat?.(clave, Math.max(1, Math.min(99, jugador[clave] + paso * salto)));
  };
  const restablecer = () => {
    for (const [k, v] of Object.entries(inicio.current.stats)) if (jugador[k as NombreStat] !== v) onStat?.(k as NombreStat, v as number);
  };
  // Stats a mostrar en dos columnas: los jugadores de campo con el orden fijo; el arquero, en el orden de siempre partido a la mitad
  const esCampo = jugador.posicion !== 'POR';
  const listaStats = esCampo
    ? [...COL_IZQ, ...COL_DER].map((k) => STATS.find((s) => s.clave === k)).filter((s): s is (typeof STATS)[number] => !!s)
    : STATS.filter((s) => statsDe(jugador.posicion).includes(s.clave));
  const filasStats = esCampo ? COL_IZQ.length : Math.ceil(listaStats.length / 2);
  // Las stats que más importan en el rol principal se marcan
  const principal = buscarPuestoVal(roles[0].id);
  const bonus = bonusBadges(jugador);
  const misBadges = (jugador.badges ?? []).map((c) => leerBadge(c)).filter((b): b is BadgeJugador => !!b);
  const disponibles = BADGES.filter((b) => !misBadges.some((m) => m.badge.id === b.id));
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
                {onStat && difValor !== 0 && (
                  <small style={{ color: difValor > 0 ? '#3ddc84' : '#ff6b6b', marginLeft: 6, fontSize: 14 }}>({difValor > 0 ? '+' : ''}{difValor})</small>
                )}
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
      <div className="detalle-stats" style={{ gridTemplateColumns: '1fr 1fr', gridTemplateRows: `repeat(${filasStats}, auto)`, gridAutoFlow: 'column' }}>
        {listaStats.map((s) => {
          const base = jugador[s.clave];
          const plus = bonus[s.clave] ?? 0;
          const v = base + plus;
          const marca = principal.principales.includes(s.clave) ? 'principal' : principal.primarias.includes(s.clave) ? 'primaria' : principal.secundarias.includes(s.clave) ? 'secundaria' : '';
          const peso = marca === 'principal' ? PESO_PRINCIPAL : marca === 'primaria' ? PESO_PRIMARIA : marca === 'secundaria' ? PESO_SECUNDARIA : PESO_RESTO;
          const dif = jugador[s.clave] - (inicio.current.stats[s.clave] ?? jugador[s.clave]);
          return (
            <div key={s.clave} className={`stat-fila ${marca} ${onStat ? 'stat-fila-edit' : ''}`} title={`Peso en la valoración de ${principal.nombre}: x${peso}${marca ? ` (${marca})` : ''}`}>
              <span className="stat-nombre">{s.nombre}</span>
              <div className="stat-barra">
                <div style={{ width: `${Math.min(100, v)}%`, background: colorValor(Math.min(99, v)) }} />
              </div>
              <b style={{ color: colorValor(Math.min(99, v)) }}>
                {onStat && (
                  <button type="button" className="stat-flecha" aria-label={`Bajar ${s.nombre}`} title="Bajar 1 (Shift: 5)" onClick={(ev) => cambiar(s.clave, -1, ev)}>
                    ◀
                  </button>
                )}
                {v}
                {plus !== 0 && <small style={{ color: plus > 0 ? '#3ddc84' : '#ff6b6b', marginLeft: 4 }}>({plus > 0 ? '+' : ''}{plus})</small>}
                {onStat && (
                  <button type="button" className="stat-flecha" aria-label={`Subir ${s.nombre}`} title="Subir 1 (Shift: 5)" onClick={(ev) => cambiar(s.clave, 1, ev)}>
                    ▶
                  </button>
                )}
                {onStat && dif !== 0 && <small style={{ color: dif > 0 ? '#3ddc84' : '#ff6b6b', marginLeft: 4 }}>{dif > 0 ? '+' : ''}{dif}</small>}
              </b>
            </div>
          );
        })}
      </div>
      {onStat && (
        <div style={{ margin: '6px 0' }}>
          <button type="button" onClick={restablecer} disabled={difValor === 0 && Object.entries(inicio.current.stats).every(([k, v]) => jugador[k as NombreStat] === v)}>
            Restablecer stats
          </button>
          <span className="ayuda" style={{ marginLeft: 8 }}>Las flechas suben o bajan 1 (con Shift, 5) y la valoración se recalcula.</span>
        </div>
      )}
      {(misBadges.length > 0 || onBadges) && (
        <div className="detalle-badges" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '8px 0' }}>
          {misBadges.map(({ badge, nivel, mods }) => (
            <span key={badge.id} title={`${badge.descripcion} (${nivel}) ${Object.entries(mods).map(([k, x]) => `${k} ${x > 0 ? '+' : ''}${x}`).join(', ')}`} style={{ border: `1px solid ${COLOR_NIVEL[nivel]}`, color: COLOR_NIVEL[nivel], borderRadius: 12, padding: '2px 8px 2px 4px', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <IconoBadge id={badge.id} nivel={nivel} />
              {badge.nombre}
              {onBadges && (
                <button type="button" aria-label={`Quitar ${badge.nombre}`} onClick={() => onBadges((jugador.badges ?? []).filter((x) => idDeBadge(x) !== badge.id))} style={{ marginLeft: 4, background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}>×</button>
              )}
            </span>
          ))}
          {onBadges && disponibles.length > 0 && (
            <select value="" onChange={(e) => e.target.value && onBadges([...(jugador.badges ?? []), e.target.value])} aria-label="Agregar badge">
              <option value="">+ Agregar badge…</option>
              {disponibles.map((b) => (
                <optgroup key={b.id} label={b.nombre}>
                  {NIVELES_BADGE.filter((n) => b.niveles[n]).map((n) => (
                    <option key={n} value={claveBadge(b.id, n)}>{b.nombre} · {n}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          )}
        </div>
      )}
      <p className="ayuda">
        Las stats resaltadas son las que más pesan en el rol principal ({principal.nombre}): más fuertes las principales (las 2 que definen al puesto),
        después las primarias y suaves las secundarias.
      </p>
      {children}
    </div>
  );
}
