import type { Posicion } from './tipos';
import { buscarPuestoVal } from './valoracion';
import type { Linea } from './valoracion';

export type { Linea } from './valoracion';

// dy < 0 = hacia el arco rival (arriba en la cancha)
export const FLECHAS = [
  { id: 'N', simbolo: '↑', etiqueta: 'Adelante', dx: 0, dy: -1 },
  { id: 'NE', simbolo: '↗', etiqueta: 'Adelante a la derecha', dx: 1, dy: -1 },
  { id: 'E', simbolo: '→', etiqueta: 'Derecha', dx: 1, dy: 0 },
  { id: 'SE', simbolo: '↘', etiqueta: 'Atrás a la derecha', dx: 1, dy: 1 },
  { id: 'S', simbolo: '↓', etiqueta: 'Atrás', dx: 0, dy: 1 },
  { id: 'SO', simbolo: '↙', etiqueta: 'Atrás a la izquierda', dx: -1, dy: 1 },
  { id: 'O', simbolo: '←', etiqueta: 'Izquierda', dx: -1, dy: 0 },
  { id: 'NO', simbolo: '↖', etiqueta: 'Adelante a la izquierda', dx: -1, dy: -1 },
] as const;

export type Flecha = (typeof FLECHAS)[number]['id'];

export function buscarFlecha(id: string | null | undefined) {
  return FLECHAS.find((f) => f.id === id);
}

export type PesosLinea = Record<Linea, number>;

const LINEA_ARRIBA: Record<Exclude<Posicion, 'POR'>, Linea> = { DEF: 'med', MED: 'ata', DEL: 'ata' };
const LINEA_ABAJO: Record<Exclude<Posicion, 'POR'>, Linea> = { DEF: 'def', MED: 'def', DEL: 'med' };
const CANTIDAD_FLECHA = 0.12;

// Reparte el aporte del jugador (suma 1) entre las líneas según sus roles (con %) y flechas.
// Sin roles, todo el aporte va a la línea de la zona donde está parado.
export function pesosLinea(
  posicion: Posicion,
  roles: readonly { id: string; pct: number }[] = [],
  flechas: readonly string[] = [],
): PesosLinea {
  const w: PesosLinea = { def: 0, med: 0, ata: 0 };
  if (posicion === 'POR') return w;
  const zona: Linea = posicion === 'DEF' ? 'def' : posicion === 'MED' ? 'med' : 'ata';
  const total = roles.reduce((s, r) => s + r.pct, 0);
  if (roles.length > 0 && total > 0) {
    for (const rol of roles) {
      const dist = buscarPuestoVal(rol.id).lineas;
      for (const l of ['def', 'med', 'ata'] as Linea[]) w[l] += (dist[l] ?? 0) * (rol.pct / total);
    }
    if (w.def + w.med + w.ata === 0) w[zona] = 1;
  } else {
    w[zona] = 1;
  }
  const mover = (hacia: Linea, a: number) => {
    w.def *= 1 - a;
    w.med *= 1 - a;
    w.ata *= 1 - a;
    w[hacia] += a;
  };
  for (const id of flechas) {
    const f = buscarFlecha(id);
    if (!f || f.dy === 0) continue;
    mover(f.dy < 0 ? LINEA_ARRIBA[posicion] : LINEA_ABAJO[posicion], CANTIDAD_FLECHA);
  }
  return w;
}
