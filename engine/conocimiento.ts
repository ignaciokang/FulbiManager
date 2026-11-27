import type { Jugador, Posicion } from './tipos';

// El conocimiento de un jugador se mide por "puesto": zona de la cancha (DEF, MED, DEL) + lado (I, C, D).
// El arquero tiene un único puesto: 'POR'.
export type Lado = 'I' | 'C' | 'D';
export const LADOS: Lado[] = ['I', 'C', 'D'];
export const ZONAS_CAMPO: Exclude<Posicion, 'POR'>[] = ['DEF', 'MED', 'DEL'];

// Cuánto rinde de menos un jugador que no conoce nada el puesto (0.2 = rinde 20% menos).
export const PENALIZACION_MAX = 0.2;

export function ladoDeCol(col: number, columnas = 9): Lado {
  // Bandas: dos columnas de cada lado; el resto es el centro
  return col < 2 ? 'I' : col > columnas - 3 ? 'D' : 'C';
}

export function puestoId(zona: Posicion, lado: Lado): string {
  return zona === 'POR' ? 'POR' : `${zona}-${lado}`;
}

// Valor guardado del puesto; si nunca se guardó nada, vale 100 en la zona natural y 0 en el resto.
function base(j: Pick<Jugador, 'posicion' | 'posicionNatural' | 'conocimiento'>, id: string, zona: Posicion): number {
  const guardado = j.conocimiento?.[id];
  if (guardado !== undefined) return guardado;
  return (j.posicionNatural ?? j.posicion) === zona ? 100 : 0;
}

// Cuánto de la experiencia en un puesto "se contagia" a otro puesto cercano.
function peso(dz: number, dl: number): number {
  if (dz === 0) return dl === 0 ? 1 : 0.6; // mismo sector, otro lado: sirve bastante
  if (dz === 1) return dl === 0 ? 0.4 : 0.25; // una zona más adelante o atrás
  return 0.1;
}

// Conocimiento efectivo (0-100) del jugador en un puesto, contando lo que aprovecha de puestos parecidos.
export function conocimientoEn(
  j: Pick<Jugador, 'posicion' | 'posicionNatural' | 'conocimiento'>,
  puesto: string,
): number {
  if (puesto === 'POR') return base(j, 'POR', 'POR');
  const [zonaP, ladoP] = puesto.split('-') as [Exclude<Posicion, 'POR'>, Lado];
  let mejor = 0;
  for (const z of ZONAS_CAMPO) {
    for (const l of LADOS) {
      const valor = base(j, puestoId(z, l), z) * peso(Math.abs(ZONAS_CAMPO.indexOf(z) - ZONAS_CAMPO.indexOf(zonaP)), Math.abs(LADOS.indexOf(l) - LADOS.indexOf(ladoP)));
      if (valor > mejor) mejor = valor;
    }
  }
  return Math.min(100, mejor);
}

// Multiplicador de rendimiento por conocer (o no) el puesto donde juega.
export function factorPuesto(j: Jugador): number {
  if (!j.puesto) return 1;
  return 1 - PENALIZACION_MAX * (1 - conocimientoEn(j, j.puesto) / 100);
}

// Devuelve el conocimiento actualizado después de jugar en un puesto (cada vez cuesta más subir).
export function sumarExperiencia(j: Jugador, puesto: string, partidos = 1): Record<string, number> {
  const zona: Posicion = puesto === 'POR' ? 'POR' : (puesto.split('-')[0] as Posicion);
  let valor = base(j, puesto, zona);
  for (let i = 0; i < partidos; i++) valor = Math.min(100, valor + 1 + (100 - valor) * 0.08);
  return { ...(j.conocimiento ?? {}), [puesto]: Math.round(valor * 10) / 10 };
}
