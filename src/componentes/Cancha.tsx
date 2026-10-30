import type { Jugador } from '../../engine/tipos';
import type { Slot } from '../formaciones';
import { colorForma } from '../utilidades';
import { PastillaPos } from './Visuales';

interface Props {
  slots: Slot[];
  alineacion: (string | null)[];
  jugadores: Record<string, Jugador>;
  formas: Record<string, number>;
  seleccionado: number | null;
  onSeleccionar: (indice: number) => void;
}

export function Cancha({ slots, alineacion, jugadores, formas, seleccionado, onSeleccionar }: Props) {
  return (
    <div className="cancha">
      <div className="cancha-area cancha-area-arriba" />
      <div className="cancha-centro" />
      <div className="cancha-area cancha-area-abajo" />
      {slots.map((slot, i) => {
        const id = alineacion[i];
        const jugador = id ? jugadores[id] : undefined;
        const fueraDePosicion = jugador !== undefined && jugador.posicion !== slot.posicion;
        const forma = jugador ? Math.round(formas[jugador.id] ?? 100) : 0;
        const clases = ['ficha'];
        if (seleccionado === i) clases.push('ficha-seleccionada');
        if (fueraDePosicion) clases.push('ficha-fuera');
        return (
          <button
            key={i}
            type="button"
            className={clases.join(' ')}
            style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
            onClick={() => onSeleccionar(i)}
            title={fueraDePosicion ? 'Jugador fuera de su posición natural' : undefined}
          >
            <PastillaPos posicion={slot.posicion} />
            <span className="ficha-nombre">{jugador ? jugador.nombre : 'Vacío'}</span>
            {jugador && (
              <span className="ficha-forma" style={{ color: colorForma(forma) }}>
                {forma}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
