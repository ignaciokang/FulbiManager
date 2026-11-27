import { buscarFlecha } from '../roles';
import type { Posicion } from '../tipos';

// Perfil de comportamiento de un jugador (cada valor va de -1 a +1; 0 = neutro).
// Sale del rol (o mezcla de dos roles), de las flechas y de las instrucciones individuales.
export interface Perfil {
  // con la pelota
  regate: number; // disposición a encarar y llevarla
  lejos: number; // remate de media distancia
  centro: number; // tirar centros
  largo: number; // pase largo (+) o corto (-)
  vertical: number; // pase hacia adelante y entre líneas
  riesgo: number; // pases difíciles
  // sin la pelota
  presion: number; // sale a presionar
  marca: number; // marca al hombre
  solapa: number; // sube por fuera del compañero
  area: number; // llega al área rival
  ancho: number; // se abre a la banda (+) o se cierra (-)
  desmarque: number; // busca la espalda de la defensa
  subida: number; // sube (+) o se queda atrás (-) cuando su equipo ataca
  // instrucciones individuales de las barras (ver barras.ts)
  caida: number; // baja a buscar la pelota
  recPie: number; // pide la pelota al pie
  recEspacio: number; // pide el pase al espacio, a la espalda de la defensa
  recAereo: number; // es el objetivo de centros y pelotazos
  libertad: number; // se mueve libre hacia los espacios (+)
  repliegue: number; // vuelve a defender (+) o se queda arriba (-)
  tiro: number; // valora rematar
  asistencia: number; // valora el último pase / pivotear
  anticipo: number; // sale a cortar
  punos: number; // arquero: despeja de puños (+) o intenta atrapar (-) los centros
  saqueDirecto: number; // arquero: saques largos directos y rasantes (+) o llovidos (-)
  penalRiesgo: number; // arquero: se tira antes en los penales (+) o espera (-)
  agresion: number; // va fuerte al choque (+): gana más duelos pero comete más faltas y tarjetas; cuidadoso (-)
}

export const CLAVES_PERFIL = ['regate', 'lejos', 'centro', 'largo', 'vertical', 'riesgo', 'presion', 'marca', 'solapa', 'area', 'ancho', 'desmarque', 'subida', 'caida', 'recPie', 'recEspacio', 'recAereo', 'libertad', 'repliegue', 'tiro', 'asistencia', 'anticipo', 'punos', 'saqueDirecto', 'penalRiesgo', 'agresion'] as const;
export type ClavePerfil = (typeof CLAVES_PERFIL)[number];

export const PERFIL_NEUTRO = (): Perfil => ({ regate: 0, lejos: 0, centro: 0, largo: 0, vertical: 0, riesgo: 0, presion: 0, marca: 0, solapa: 0, area: 0, ancho: 0, desmarque: 0, subida: 0, caida: 0, recPie: 0, recEspacio: 0, recAereo: 0, libertad: 0, repliegue: 0, tiro: 0, asistencia: 0, anticipo: 0, punos: 0, saqueDirecto: 0, penalRiesgo: 0, agresion: 0 });

const P = (o: Partial<Perfil>): Perfil => ({ ...PERFIL_NEUTRO(), ...o });

// Qué hace cada rol (ids de engine/valoracion.ts)
export const PERFILES: Record<string, Perfil> = {
  arquero: P({ riesgo: -0.5, largo: 0.5, subida: -1 }),
  lateral: P({ regate: 0.1, lejos: -0.3, centro: 0.8, largo: 0.2, vertical: 0.1, presion: 0.1, marca: 0.3, solapa: 0.9, area: -0.3, ancho: 0.5, subida: 0.55 }),
  carrilero: P({ regate: 0.3, lejos: -0.1, centro: 0.9, largo: 0.2, vertical: 0.2, riesgo: 0.2, presion: 0.1, marca: 0.1, solapa: 1, area: -0.1, ancho: 0.7, desmarque: 0.2, subida: 0.8 }),
  libero: P({ libertad: -0.4, regate: -0.6, lejos: -0.9, centro: -0.8, largo: 0.2, vertical: -0.2, riesgo: -0.7, presion: -0.4, marca: 0.2, solapa: -0.9, ancho: -0.2, desmarque: -0.6, subida: -0.9 }),
  central: P({ libertad: -0.3, regate: -0.6, lejos: -0.8, centro: -0.8, largo: 0.3, vertical: -0.2, riesgo: -0.6, presion: -0.2, marca: 0.5, solapa: -0.8, ancho: -0.2, desmarque: -0.5, subida: -0.6 }),
  contencion: P({ libertad: -0.2, regate: -0.3, lejos: -0.4, centro: -0.6, largo: -0.1, vertical: -0.3, riesgo: -0.5, presion: 0.6, marca: 0.4, solapa: -0.6, area: -0.5, ancho: -0.3, desmarque: -0.3, subida: -0.4 }),
  mediocentro: P({ lejos: 0.3, centro: -0.2, largo: 0.2, vertical: 0.1, presion: 0.2, solapa: -0.1, area: 0.2, desmarque: 0.1 }),
  volanteBanda: P({ libertad: 0.1, regate: 0.5, centro: 0.7, largo: 0.2, vertical: 0.2, riesgo: 0.2, presion: 0.2, marca: 0.1, solapa: 0.4, area: 0.1, ancho: 0.7, desmarque: 0.2, subida: 0.2 }),
  enganche: P({ libertad: 0.3, regate: 0.4, lejos: 0.6, centro: -0.2, largo: 0.1, vertical: 0.8, riesgo: 0.5, presion: -0.4, marca: -0.3, solapa: -0.2, area: 0.4, ancho: -0.4, desmarque: 0.6, subida: 0.3 }),
  extremo: P({ libertad: 0.15, regate: 0.8, lejos: 0.2, centro: 0.6, vertical: 0.4, riesgo: 0.4, marca: -0.2, solapa: 0.2, area: 0.4, ancho: 0.8, desmarque: 0.6, subida: 0.5 }),
  mediaPunta: P({ libertad: 0.5, regate: 0.3, lejos: 0.3, centro: -0.3, largo: 0.1, vertical: 0.4, riesgo: 0.3, presion: 0.1, marca: -0.3, solapa: -0.3, area: 0.1, ancho: -0.2, desmarque: 0.5, subida: 0.1 }),
  delanteroCentro: P({ regate: -0.1, lejos: -0.3, centro: -0.3, largo: 0.1, vertical: 0.2, riesgo: 0.1, presion: 0.3, marca: -0.3, solapa: -0.6, area: 0.9, ancho: -0.3, desmarque: 0.5, subida: 0.5 }),
};

const lim = (x: number) => Math.max(-1, Math.min(1, x));

// Perfil final: mezcla de los roles (según su %), más la intención de las flechas, más lo que el usuario ajuste.
// `lado` = +1 si juega por la derecha, -1 por la izquierda (en el sistema del equipo), 0 en el centro.
export function perfilDe(
  roles: readonly { id: string; pct: number }[],
  flechas: readonly string[],
  posicion: Posicion,
  lado: number,
  extra?: Partial<Perfil>,
): Perfil {
  const out = PERFIL_NEUTRO();
  const total = roles.reduce((s, r) => s + r.pct, 0) || 1;
  for (const r of roles) {
    const base = PERFILES[r.id] ?? PERFIL_NEUTRO();
    for (const k of CLAVES_PERFIL) out[k] += base[k] * (r.pct / total);
  }
  // Flechas: la intención del movimiento (el arquero no tiene)
  for (const id of posicion === 'POR' ? [] : flechas) {
    const f = buscarFlecha(id);
    if (!f) continue;
    if (f.dy < 0) {
      out.subida += 0.35;
      out.area += 0.2;
    } else if (f.dy > 0) {
      out.subida -= 0.35;
    }
    // hacia afuera (la banda de donde juega) = abrirse; hacia adentro = cerrarse
    if (f.dx !== 0) out.ancho += 0.3 * (lado === 0 ? 0 : f.dx * lado > 0 ? 1 : -1);
  }
  if (extra) for (const k of CLAVES_PERFIL) if (extra[k] !== undefined) out[k] += extra[k]!;
  // Lo que implica cada tipo de recepción
  out.regate += 1.0 * out.recPie; // pide al pie: después encara
  out.tiro += 0.5 * out.recEspacio; // pide al espacio: después remata de primera
  out.desmarque += 0.6 * out.recEspacio;
  out.area -= 0.6 * out.caida; // si baja a buscarla, llega menos al área
  for (const k of CLAVES_PERFIL) out[k] = lim(out[k]);
  return out;
}
