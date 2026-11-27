import type { Jugador, NombreStat, Posicion } from './tipos';
import { statsDe } from './tipos';
import type { Lado } from './conocimiento';
import { aplicarBadges, TOPE_STAT } from './badges';

export type Linea = 'def' | 'med' | 'ata';

// Peso de cada grupo de stats al calcular la valoración de un jugador en un puesto.
export const PESO_PRIMARIA = 3;
export const PESO_SECUNDARIA = 1.5;
export const PESO_RESTO = 0.25; // las que "no suman mucho" casi no cuentan

export interface PuestoVal {
  id: string;
  nombre: string;
  corto: string;
  zona: Posicion; // zona natural del puesto
  lineas: Partial<Record<Linea, number>>; // cuánto de su aporte va a cada línea (suma 1)
  primarias: NombreStat[]; // 4
  secundarias: NombreStat[]; // 6
  // el resto de las stats pesa PESO_RESTO
}

export const PUESTOS_VAL: PuestoVal[] = [
  {
    id: 'arquero',
    corto: 'ARQ',
    zona: 'POR',
    lineas: {},
    nombre: 'Arquero',
    primarias: ['reflejos', 'atajada', 'corteCentros', 'posicionamiento'],
    secundarias: ['achique', 'salto', 'anticipacion', 'agilidad', 'juegoConPies', 'atajapenales', 'comando', 'inteligencia', 'garra'],
  },
  {
    id: 'lateral',
    corto: 'DFI/DFD',
    zona: 'DEF',
    lineas: { def: 0.85, med: 0.15 },
    nombre: 'Lateral izquierdo/Lateral derecho',
    primarias: ['barrida', 'marcaje', 'velocidad', 'agilidad', 'resistencia', 'paseLargo'],
    secundarias: ['garra', 'inteligencia', 'tecnica', 'control', 'anticipacion', 'posicionamiento', 'gambeta', 'paseCorto'],
  },
  {
    id: 'carrilero',
    corto: 'LI/LD',
    zona: 'DEF',
    lineas: { def: 0.6, med: 0.3, ata: 0.1 },
    nombre: 'Carrilero izquierdo/Carrilero derecho',
    primarias: ['velocidad', 'resistencia', 'agilidad', 'paseLargo', 'gambeta', 'tecnica'],
    secundarias: ['control', 'paseCorto', 'inteligencia', 'barrida', 'marcaje', 'garra', 'posicionamiento', 'anticipacion'],
  },
  {
    id: 'central',
    corto: 'DFC',
    zona: 'DEF',
    lineas: { def: 1 },
    nombre: 'Defensor central',
    primarias: ['anticipacion', 'posicionamiento', 'barrida', 'marcaje', 'fuerza', 'cabezazo'],
    secundarias: ['velocidad', 'agilidad', 'garra', 'inteligencia', 'resistencia', 'paseCorto', 'paseLargo', 'salto'],
  },
  {
    id: 'libero',
    corto: 'LIB',
    zona: 'DEF',
    lineas: { def: 1 },
    nombre: 'Líbero',
    primarias: ['anticipacion', 'posicionamiento', 'barrida', 'inteligencia', 'velocidad', 'marcaje'],
    secundarias: ['garra', 'fuerza', 'agilidad', 'paseCorto', 'paseLargo', 'resistencia', 'cabezazo', 'salto'],
  },
  {
    id: 'contencion',
    corto: 'MCD',
    zona: 'MED',
    lineas: { def: 0.35, med: 0.65 },
    nombre: 'Mediocampista defensivo',
    primarias: ['anticipacion', 'posicionamiento', 'paseCorto', 'inteligencia', 'resistencia'],
    secundarias: ['barrida', 'marcaje', 'garra', 'tecnica', 'control', 'fuerza', 'paseLargo', 'velocidad', 'agilidad'],
  },
  {
    id: 'mediocentro',
    corto: 'MC',
    zona: 'MED',
    lineas: { med: 1 },
    nombre: 'Mediocampista',
    primarias: ['paseCorto', 'inteligencia', 'tecnica', 'control', 'resistencia'],
    secundarias: ['paseLargo', 'anticipacion', 'posicionamiento', 'gambeta', 'velocidad', 'agilidad', 'garra', 'remate', 'tiroLargo'],
  },
  {
    id: 'volanteBanda',
    corto: 'MI/MD',
    zona: 'MED',
    lineas: { med: 0.8, ata: 0.2 },
    nombre: 'Mediocampista izquierdo/Mediocampista derecho',
    primarias: ['velocidad', 'agilidad', 'resistencia', 'gambeta', 'paseLargo'],
    secundarias: ['tecnica', 'control', 'paseCorto', 'inteligencia', 'remate', 'tiroLargo', 'anticipacion', 'posicionamiento', 'fuerza'],
  },
  {
    id: 'enganche',
    corto: 'MCO',
    zona: 'MED',
    lineas: { med: 0.55, ata: 0.45 },
    nombre: 'Mediocampista ofensivo',
    primarias: ['tecnica', 'control', 'gambeta', 'paseCorto', 'remate', 'tiroLargo'],
    secundarias: ['inteligencia', 'velocidad', 'agilidad', 'paseLargo', 'resistencia', 'garra', 'anticipacion', 'posicionamiento'],
  },
  {
    id: 'extremo',
    corto: 'EI/ED',
    zona: 'DEL',
    lineas: { ata: 0.8, med: 0.2 },
    nombre: 'Extremo izquierdo/Extremo derecho',
    primarias: ['velocidad', 'agilidad', 'gambeta', 'tecnica', 'control', 'remate', 'tiroLargo'],
    secundarias: ['paseCorto', 'paseLargo', 'resistencia', 'inteligencia', 'anticipacion', 'posicionamiento', 'fuerza'],
  },
  {
    id: 'mediaPunta',
    corto: 'MP',
    zona: 'DEL',
    lineas: { ata: 0.6, med: 0.4 },
    nombre: 'Media punta',
    primarias: ['tecnica', 'control', 'paseCorto', 'inteligencia', 'gambeta', 'remate'],
    secundarias: ['paseLargo', 'tiroLargo', 'velocidad', 'agilidad', 'anticipacion', 'posicionamiento', 'resistencia'],
  },
  {
    id: 'delanteroCentro',
    corto: 'DC',
    zona: 'DEL',
    lineas: { ata: 1 },
    nombre: 'Delantero centro',
    primarias: ['remate', 'tiroLargo', 'cabezazo', 'fuerza', 'anticipacion', 'posicionamiento'],
    secundarias: ['velocidad', 'agilidad', 'gambeta', 'tecnica', 'control', 'inteligencia', 'garra', 'resistencia', 'salto'],
  },
];

export function buscarPuestoVal(id: string): PuestoVal {
  return PUESTOS_VAL.find((p) => p.id === id) ?? PUESTOS_VAL[0];
}

// Puesto automático de un casillero según su zona y lado (si el usuario no eligió otro rol).
export function puestoValDe(zona: Posicion, lado: Lado): PuestoVal {
  if (zona === 'POR') return buscarPuestoVal('arquero');
  if (zona === 'DEF') return buscarPuestoVal(lado === 'C' ? 'central' : 'lateral');
  if (zona === 'MED') return buscarPuestoVal(lado === 'C' ? 'mediocentro' : 'volanteBanda');
  return buscarPuestoVal(lado === 'C' ? 'delanteroCentro' : 'extremo');
}

// Roles disponibles según la zona del casillero y su lado (I / C / D): solo los que tienen sentido ahí.
const ROLES_DISPONIBLES: Record<string, string[]> = {
  'DEF-C': ['central', 'libero'],
  'DEF-B': ['lateral', 'carrilero'],
  'MED-C': ['contencion', 'mediocentro', 'enganche'],
  'MED-B': ['volanteBanda', 'mediocentro'],
  'DEL-C': ['delanteroCentro', 'mediaPunta'],
  'DEL-B': ['extremo', 'mediaPunta'],
};

// Sigla del puesto según el lado del casillero: 'DFI/DFD' se ve DFI a la izquierda y DFD a la derecha
export function cortoDe(p: PuestoVal, lado: Lado): string {
  const partes = p.corto.split('/');
  if (partes.length < 2) return p.corto;
  return lado === 'I' ? partes[0] : lado === 'D' ? partes[1] : p.corto;
}

// Nombre del puesto según el lado: 'Extremo izquierdo/Extremo derecho' se ve completo según el casillero
export function nombreDe(p: PuestoVal, lado: Lado = 'C'): string {
  const partes = p.nombre.split('/');
  if (partes.length < 2) return p.nombre;
  return lado === 'I' ? partes[0] : lado === 'D' ? partes[1] : p.nombre.replace('/', ' / ');
}

export function puestosPermitidos(zona: Posicion, lado: Lado = 'C'): PuestoVal[] {
  if (zona === 'POR') return PUESTOS_VAL.filter((p) => p.zona === 'POR');
  const ids = ROLES_DISPONIBLES[`${zona}-${lado === 'C' ? 'C' : 'B'}`] ?? [];
  return PUESTOS_VAL.filter((p) => ids.includes(p.id));
}

export interface RolMezcla {
  id: string;
  pct: number;
}

// Instrucción de un puesto: rol principal (o el automático).
export interface RolesElegidos {
  rol1: string | null;
}

// Un solo rol por puesto: el elegido o el automático.
export function rolesEfectivos(r: RolesElegidos, autoId: string): RolMezcla[] {
  const id = r.rol1 && PUESTOS_VAL.some((p) => p.id === r.rol1) ? r.rol1 : autoId; // un rol que ya no existe cae al del casillero
  return [{ id, pct: 100 }];
}

export function nombreMezcla(roles: RolMezcla[], lado: Lado = 'C'): string {
  return roles.length === 1
    ? nombreDe(buscarPuestoVal(roles[0].id), lado)
    : roles.map((r) => `${r.pct}% ${nombreDe(buscarPuestoVal(r.id), lado)}`).join(' + ');
}

// Escala estirada por arriba (como la media de FIFA): hasta 70 el promedio queda igual y de ahí cada tramo vale más.
// Cada punto de promedio entre 70-80 vale 1.25, entre 80-90 vale 1.3, entre 90-95 vale 1.35 y de 95 para arriba 1.4.
const TRAMOS_ESTIRE: [number, number][] = [[70, 1.25], [80, 1.3], [90, 1.35], [95, 1.4]]; // [desde, factor]
export function estirar(media: number): number {
  if (media <= 70) return media;
  let v = 70;
  for (let i = 0; i < TRAMOS_ESTIRE.length; i++) {
    const [desde, f] = TRAMOS_ESTIRE[i];
    const hasta = i + 1 < TRAMOS_ESTIRE.length ? TRAMOS_ESTIRE[i + 1][0] : Infinity;
    v += (Math.min(media, hasta) - desde) * f;
    if (media <= hasta) break;
  }
  return v;
}

// Valoración 0-99: promedio ponderado de las stats del jugador según el puesto.
export function valoracion(jug: Pick<Jugador, NombreStat> & { badges?: string[] }, puesto: PuestoVal): number {
  const j = aplicarBadges(jug); // los badges valen en cualquier puesto
  let suma = 0;
  let pesos = 0;
  for (const s of statsDe(puesto.zona)) {
    if (s === 'aura') continue; // el aura es independiente del puesto (como la forma): no entra en la valoración
    const w = puesto.primarias.includes(s) ? PESO_PRIMARIA : puesto.secundarias.includes(s) ? PESO_SECUNDARIA : PESO_RESTO;
    suma += j[s] * w;
    pesos += w;
  }
  return Math.round(Math.min(TOPE_STAT, estirar(suma / pesos)));
}

// Los puestos donde mejor rinde el jugador, de mayor a menor valoración.
export function mejoresPuestos(j: Pick<Jugador, NombreStat> & { badges?: string[] }): { puesto: PuestoVal; valor: number }[] {
  return PUESTOS_VAL.map((p) => ({ puesto: p, valor: valoracion(j, p) })).sort((a, b) => b.valor - a.valor);
}

// Valoración cuando el jugador mezcla dos roles: promedio ponderado por el porcentaje de cada uno.
export function valoracionMezcla(j: Pick<Jugador, NombreStat>, roles: RolMezcla[]): number {
  return Math.round(roles.reduce((s, r) => s + (valoracion(j, buscarPuestoVal(r.id)) * r.pct) / 100, 0));
}
