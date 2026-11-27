import type { Jugador } from '../../engine/tipos';
import { COLUMNAS, FILAS_TOTAL, FILA_ARQUERO, ZONAS } from '../formaciones';
import type { AjusteSlot, Celda, Slot } from '../formaciones';
import { buscarFlecha } from '../../engine/roles';
import { buscarPuestoVal, cortoDe } from '../../engine/valoracion';
import { ladoDeCol } from '../../engine/conocimiento';
import type { RolMezcla } from '../../engine/valoracion';
import { colorForma, colorValor } from '../utilidades';
import { CaraJugador } from './CaraJugador';
import { PastillaPos } from './Visuales';

interface Props {
  slots: Slot[];
  celdas: Celda[];
  alineacion: (string | null)[];
  jugadores: Record<string, Jugador>;
  formas: Record<string, number>;
  ajustes: AjusteSlot[];
  roles: RolMezcla[][]; // rol(es) efectivos de cada casillero
  familiaridad: (number | null)[]; // 0-100: cuánto conoce cada jugador el puesto donde está
  valoraciones: ({ valor: number; nombre: string } | null)[]; // valoración del jugador en el puesto donde está
  colorCamiseta: string;
  seleccionado: number | null;
  onSeleccionar: (indice: number) => void;
  onMover: (indice: number, destino: Celda) => void;
}

export function Cancha({
  slots,
  celdas,
  alineacion,
  jugadores,
  formas,
  ajustes,
  roles: rolesSlot,
  familiaridad,
  valoraciones,
  colorCamiseta,
  seleccionado,
  onSeleccionar,
  onMover,
}: Props) {
  const soltar = (e: React.DragEvent, destino: Celda) => {
    e.preventDefault();
    const i = Number(e.dataTransfer.getData('text/plain'));
    if (!Number.isNaN(i)) onMover(i, destino);
  };

  return (
    <div className="cancha">
      <div className="cancha-area cancha-area-arriba" />
      <div className="cancha-area cancha-area-abajo" />

      {/* Zonas */}
      {ZONAS.map((z) => (
        <div
          key={z.nombre}
          className="cancha-zona"
          style={{ top: `${(z.desde / FILAS_TOTAL) * 100}%`, height: `${((z.hasta - z.desde + 1) / FILAS_TOTAL) * 100}%` }}
        >
          <span>{z.nombre}</span>
        </div>
      ))}

      {/* Casilleros */}
      <div className="cancha-grilla" style={{ gridTemplateColumns: `repeat(${COLUMNAS}, 1fr)`, gridTemplateRows: `repeat(${FILAS_TOTAL}, 1fr)` }}>
        {Array.from({ length: FILAS_TOTAL * COLUMNAS }, (_, k) => {
          const fila = Math.floor(k / COLUMNAS);
          const col = k % COLUMNAS;
          const destino = { fila, col };
          const clases = ['cancha-celda'];
          if (seleccionado !== null && seleccionado !== 0 && fila !== FILA_ARQUERO) clases.push('cancha-celda-activa');
          return (
            <div
              key={k}
              className={clases.join(' ')}
              onClick={() => {
                if (seleccionado !== null) onMover(seleccionado, destino);
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => soltar(e, destino)}
            />
          );
        })}
      </div>

      {/* Flechas de movimiento */}
      <svg className="cancha-flechas" viewBox="0 0 900 1000" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <marker id="punta-flecha" markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto">
            <path d="M0 0 L6 3 L0 6 Z" fill="#facc15" />
          </marker>
        </defs>
        {slots.flatMap((slot, i) => {
          const dirs = Array.from(new Set((ajustes[i]?.flechas ?? []).filter(Boolean) as string[]));
          return dirs.map((id) => {
            const f = buscarFlecha(id);
            if (!f) return null;
            const largo = Math.hypot(f.dx, f.dy);
            const ux = f.dx / largo;
            const uy = f.dy / largo;
            const cx = slot.x * 9;
            const cy = slot.y * 10;
            const x1 = cx + ux * 45;
            const y1 = cy + uy * 45;
            return (
              <line
                key={`${i}-${id}`}
                x1={x1}
                y1={y1}
                x2={x1 + ux * 75}
                y2={y1 + uy * 75}
                stroke="#facc15"
                strokeWidth="9"
                strokeLinecap="round"
                markerEnd="url(#punta-flecha)"
              />
            );
          });
        })}
      </svg>

      {/* Fichas */}
      {slots.map((slot, i) => {
        const id = alineacion[i];
        const jugador = id ? jugadores[id] : undefined;
        const fam = familiaridad[i];
        const fueraDePosicion = fam !== null && fam !== undefined && fam < 90;
        const forma = jugador ? Math.round(formas[jugador.id] ?? 100) : 0;
        const clases = ['ficha'];
        if (seleccionado === i) clases.push('ficha-seleccionada');
        if (fueraDePosicion) clases.push('ficha-fuera');
        const roles = rolesSlot[i] ?? [];
        return (
          <div
            key={i}
            role="button"
            tabIndex={0}
            className={clases.join(' ')}
            style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
            draggable={i !== 0}
            onDragStart={(e) => {
              e.dataTransfer.setData('text/plain', String(i));
              e.dataTransfer.effectAllowed = 'move';
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => soltar(e, celdas[i])}
            onClick={(e) => {
              e.stopPropagation();
              onSeleccionar(i);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onSeleccionar(i);
            }}
            title={fam !== null && fam !== undefined ? `Conocimiento del puesto: ${Math.round(fam)}%` : undefined}
          >
            {jugador && <CaraJugador seed={jugador.caraSeed ?? i} colorCamiseta={colorCamiseta} className="ficha-cara" />}
            <div className="ficha-cabeza">
              <PastillaPos posicion={slot.posicion} />
              {valoraciones[i] && (
                <span
                  className="ficha-val"
                  style={{ color: colorValor(valoraciones[i]!.valor) }}
                  title={`Valoración como ${valoraciones[i]!.nombre}`}
                >
                  {valoraciones[i]!.valor}
                </span>
              )}
            </div>
            <span className="ficha-nombre">{jugador ? jugador.nombre : 'Vacío'}</span>
            {i !== 0 && roles.length > 0 && (
              <span className="ficha-rol">
                {roles.length === 1
                  ? cortoDe(buscarPuestoVal(roles[0].id), ladoDeCol(celdas[i].col))
                  : roles.map((r) => `${cortoDe(buscarPuestoVal(r.id), ladoDeCol(celdas[i].col))} ${r.pct}`).join(' · ')}
              </span>
            )}
            {fueraDePosicion && <span className="ficha-fam">{Math.round(fam as number)}%</span>}
            {jugador && (
              <span className="ficha-forma" style={{ color: colorForma(forma) }}>
                {forma}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
