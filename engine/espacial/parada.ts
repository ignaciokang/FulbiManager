import { aEquipo } from './anclas';
import { pesoAereo } from './evaluar';
import { ANCHO, LARGO, type Mundo, type Reinicio } from './tipos';

// Distancia al arco (m) hasta la que un tiro libre es "cercano"
export const LIBRE_CERCANO = 30;

type Tipo = Reinicio['tipo'];

const valido = (m: Mundo, i: number): boolean => {
  const j = m.jug[i];
  return !!j && !j.expulsado && j.posicion !== 'POR';
};

// Quién patea: el designado en la pestaña de pelota parada; si no está en la cancha (o no hay designado), se usa el criterio automático.
export function tomadorDesignado(m: Mundo, tipo: Tipo, equipo: 0 | 1, x: number, y: number): number {
  const pp = m.pp[equipo].pateadores;
  const lado = aEquipo(equipo, x, y).v >= ANCHO / 2 ? 'D' : 'I'; // derecha/izquierda desde la mirada del equipo que ataca
  let clave: keyof typeof pp | null = null;
  if (tipo === 'penal') clave = 'penales';
  else if (tipo === 'corner') clave = lado === 'D' ? 'cornerD' : 'cornerI';
  else if (tipo === 'tiroLibre') {
    const gx = equipo === 0 ? LARGO : 0;
    const cerca = Math.sqrt((gx - x) ** 2 + (ANCHO / 2 - y) ** 2) < LIBRE_CERCANO;
    clave = cerca ? (lado === 'D' ? 'libreCercanoD' : 'libreCercanoI') : lado === 'D' ? 'libreLejanoD' : 'libreLejanoI';
  }
  if (!clave) return -1;
  const idx = pp[clave];
  if (idx === undefined) return -1;
  const i = equipo * 11 + idx;
  return valido(m, i) ? i : -1;
}

// Quiénes van a cabecear (o a marcar de arriba) en una pelota parada: se recorre la lista ordenada del equipo,
// salteando al que patea y a los expulsados; si la lista no alcanza se completa con los mejores de juego aéreo.
export function cabeceadores(m: Mundo, equipo: 0 | 1, excluir: number[], n: number): number[] {
  const out: number[] = [];
  for (const idx of m.pp[equipo].cabeceadores) {
    const i = equipo * 11 + idx;
    if (out.length >= n) break;
    if (valido(m, i) && !excluir.includes(i) && !out.includes(i)) out.push(i);
  }
  if (out.length < n) {
    const resto = m.jug
      .map((j, i) => ({ j, i }))
      .filter(({ j, i }) => j.equipo === equipo && valido(m, i) && !excluir.includes(i) && !out.includes(i))
      .sort((a, c) => pesoAereo(c.j) - pesoAereo(a.j));
    for (const { i } of resto) {
      if (out.length >= n) break;
      out.push(i);
    }
  }
  return out;
}

// Puesto en la lista de cabeceadores (0 = primero); -1 si no figura
export const prioridadAerea = (m: Mundo, i: number): number => m.pp[m.jug[i].equipo].cabeceadores.indexOf(m.jug[i].idx);

