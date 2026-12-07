// Estadio del club: el usuario elige una forma y después le va sumando mejoras (anillos, palcos, techo, luces, fachada).
// Por ahora solo cambia el aspecto; la capacidad es la misma para todos.
// Capacidad y precios son provisorios hasta diseñar la economía.
export type SectorEstadio = 'populares' | 'plateas' | 'palcos';

// Las 4 primeras son etapas iniciales (estadios chicos que no se amplían): por ahora están fuera del catálogo pero el dibujo sigue en VistaEstadio. Las otras 4 son formas a las que se les suman mejoras.
export type ModeloEstadio = 'potrero' | 'barrio' | 'pista' | 'principal' | 'rectangular' | 'ovalado' | 'octogonal' | 'coliseo';
export const FORMAS: ModeloEstadio[] = ['rectangular', 'ovalado', 'octogonal', 'coliseo'];
export const esForma = (m: ModeloEstadio): boolean => FORMAS.includes(m);

// 'lados' = media visera (el primer nivel de techo: cubre solo las tribunas de arriba y abajo)
export type TechoEstadio = 'ninguno' | 'lados' | 'visera' | 'completo' | 'burbujas' | 'malla';
// Las luces son dos cosas independientes: torres (en las esquinas o 8) y luz en el borde (focos sueltos o un aro continuo)
export type TorresEstadio = 'ninguna' | 'esquinas' | 'ocho';
export type BordeLuzEstadio = 'ninguno' | 'focos' | 'aro';
export const TORRES_VALIDAS: TorresEstadio[] = ['ninguna', 'esquinas', 'ocho'];
export const BORDES_LUZ_VALIDOS: BordeLuzEstadio[] = ['ninguno', 'focos', 'aro'];
export const composicionLuces = (m: { torres: TorresEstadio; bordeLuz: BordeLuzEstadio }) => ({
  torres: (m.torres === 'esquinas' ? 4 : m.torres === 'ocho' ? 8 : 0) as 0 | 4 | 8,
  puntos: m.bordeLuz === 'focos',
  anillo: m.bordeLuz === 'aro',
});
// Piel exterior del estadio. 'ninguna' = pared lisa con una franja del club
// Perfil de la pared exterior: recta, escalonada (base más ancha, con cornisas) o invertida (cada nivel sobresale más que el de abajo)
export type PerfilParedEstadio = 'recta' | 'escalonada' | 'invertida' | 'porAnillos' | 'zocalo';
export const PERFILES_PARED: PerfilParedEstadio[] = ['recta', 'escalonada', 'invertida', 'porAnillos', 'zocalo'];
export type FachadaEstadio = 'ninguna' | 'rombos' | 'ladrillo' | 'vidrio' | 'columnas' | 'franjas' | 'mosaico' | 'tiras' | 'escamas' | 'zigzag' | 'diagonales' | 'degrade';
export const FACHADAS_ESTADIO: FachadaEstadio[] = ['ninguna', 'rombos', 'ladrillo', 'vidrio', 'columnas', 'franjas', 'mosaico', 'tiras', 'escamas', 'zigzag', 'diagonales', 'degrade'];
// Color base de cada fachada si el usuario no eligió uno (algunas siguen los colores del club)
export const colorFachadaPorDefecto = (f: FachadaEstadio, colorClub: string): string =>
  f === 'ladrillo' ? '#a3532f' : f === 'vidrio' ? '#8ec5e6' : f === 'columnas' ? '#cfc8b8' : colorClub;
// Segundo color de la fachada (el detalle): juntas del ladrillo, marcos del vidrio, paños de las columnas, rombos, franjas o cuadros
const oscurecerHex = (hex: string, f: number): string => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.round(v * f).toString(16).padStart(2, '0');
  return `#${c((n >> 16) & 255)}${c((n >> 8) & 255)}${c(n & 255)}`;
};
export const colorFachada2PorDefecto = (f: FachadaEstadio, base: string, colorClub2: string): string =>
  f === 'ladrillo' ? '#ffebd2' : f === 'vidrio' ? '#142846' : f === 'columnas' ? oscurecerHex(base, 0.55) : f === 'rombos' || f === 'escamas' ? '#ffffff' : colorClub2;
// Banderas: en la entrada, repartidas por el perímetro o una guirnalda de banderines sobre la pared
export type BanderasEstadio = 'ninguna' | 'entrada' | 'perimetro' | 'banderines';
export const BANDERAS_VALIDAS: BanderasEstadio[] = ['ninguna', 'entrada', 'perimetro', 'banderines'];
export type CespedEstadio = 'liso' | 'rayas' | 'horizontal' | 'cuadros' | 'rombos' | 'circulos';
export const TECHOS_ESTADIO: TechoEstadio[] = ['ninguno', 'lados', 'visera', 'completo', 'burbujas', 'malla'];
export const CESPEDES_ESTADIO: CespedEstadio[] = ['liso', 'rayas', 'horizontal', 'cuadros', 'rombos', 'circulos'];
// Lo que se le puede agregar a una forma
export interface MejorasEstadio {
  anillos: 1 | 2 | 3; // bandejas de gradas
  palcos: 0 | 1 | 2; // tiras VIP: con 1 anillo son franjas en la tribuna; con 2 o más, anillos completos entre bandejas
  techo: TechoEstadio;
  torres: TorresEstadio;
  perfilPared: PerfilParedEstadio;
  bordeLuz: BordeLuzEstadio;
  fachada: FachadaEstadio;
  cesped: CespedEstadio; // diseño del corte del césped
  banderas: BanderasEstadio;
  nombreEnEntrada: boolean; // el nombre del estadio debajo del escudo del cartel de la entrada
}
export const MEJORAS_BASE: MejorasEstadio = { anillos: 1, palcos: 0, techo: 'ninguno', torres: 'ninguna', perfilPared: 'recta', bordeLuz: 'ninguno', fachada: 'ninguna', cesped: 'rayas', banderas: 'ninguna', nombreEnEntrada: false };
export const MEJORAS_COMPLETO: MejorasEstadio = { anillos: 3, palcos: 2, techo: 'completo', torres: 'esquinas', perfilPared: 'recta', bordeLuz: 'focos', fachada: 'rombos', cesped: 'rayas', banderas: 'ninguna', nombreEnEntrada: false };
// Orden de ejemplo para probar cómo evoluciona un estadio
export const PASOS_EVOLUCION: { nombre: string; mejoras: MejorasEstadio }[] = [
  { nombre: 'Estadio base', mejoras: MEJORAS_BASE },
  { nombre: 'Torres de luz', mejoras: { ...MEJORAS_BASE, torres: 'esquinas' } },
  { nombre: '2º anillo', mejoras: { ...MEJORAS_BASE, torres: 'esquinas', anillos: 2 } },
  { nombre: 'Una tira de palcos', mejoras: { ...MEJORAS_BASE, torres: 'esquinas', anillos: 2, palcos: 1 } },
  { nombre: 'Media visera', mejoras: { ...MEJORAS_BASE, torres: 'esquinas', anillos: 2, palcos: 1, techo: 'lados' } },
  { nombre: 'Luces en todo el perímetro', mejoras: { ...MEJORAS_BASE, bordeLuz: 'focos', anillos: 2, palcos: 1, techo: 'lados' } },
  { nombre: 'Techo completo', mejoras: { ...MEJORAS_BASE, bordeLuz: 'focos', anillos: 2, palcos: 1, techo: 'completo' } },
  { nombre: '3er anillo', mejoras: { ...MEJORAS_BASE, bordeLuz: 'focos', anillos: 3, palcos: 1, techo: 'completo' } },
  { nombre: 'Segunda tira de palcos', mejoras: { ...MEJORAS_BASE, bordeLuz: 'focos', anillos: 3, palcos: 2, techo: 'completo' } },
  { nombre: 'Fachada', mejoras: MEJORAS_COMPLETO },
];

// Colores editables del estadio. Lo que no esté definido sigue los colores del club.
export interface ColoresEstadio {
  asientos?: string; // asientos de las plateas de la 1ª bandeja (la de abajo)
  asientos2?: string; // 2ª bandeja (si no se define, igual a la 1ª)
  asientos3?: string; // 3ª bandeja
  hinchada1?: string; // hinchada de las populares
  hinchada2?: string;
  palcos?: string; // cabinas VIP
  cesped?: string;
  fachada?: string; // color base de la fachada exterior
  fachada2?: string; // segundo color (detalle) de la fachada
  bandera1?: string; // colores de las banderas y los banderines
  bandera2?: string;
  textoNombre?: string; // color de las letras del nombre en las paredes del costado
  acento?: string; // marquesinas de las puertas, franja de la pared lisa y cartel de la entrada principal
}

export interface ConfigEstadio {
  nombre: string; // vacío = "Estadio de <club>"
  modelo: ModeloEstadio;
  mejoras: MejorasEstadio;
  colores: ColoresEstadio;
}

export interface FichaEstadio {
  id: ModeloEstadio;
  nombre: string;
  descripcion: string;
}

// Los modelos son solo estilos: todos tienen la misma capacidad y funcionan igual.
export const ESTADIOS: FichaEstadio[] = [
  { id: 'rectangular', nombre: 'Rectangular', descripcion: 'Tazón de esquinas redondeadas y tribunas rectas. Se le pueden sumar anillos, palcos, techo, luces y fachada.' },
  { id: 'ovalado', nombre: 'Ovalado', descripcion: 'Tazón elíptico. Se le pueden sumar anillos, palcos, techo, luces y fachada.' },
  { id: 'octogonal', nombre: 'Octogonal', descripcion: 'Tazón de ocho lados, con esquinas cortadas. Se le pueden sumar anillos, palcos, techo, luces y fachada.' },
  { id: 'coliseo', nombre: 'Coliseo', descripcion: 'Anfiteatro circular. Se le pueden sumar anillos, palcos, techo, luces y fachada.' },
];

// Capacidad provisoria, igual para todos los modelos (se define con la economía)
export const CAPACIDAD_ESTADIO: Record<SectorEstadio, number> = { populares: 10000, plateas: 9500, palcos: 500 };

export const SECTORES: { id: SectorEstadio; nombre: string; ayuda: string }[] = [
  { id: 'populares', nombre: 'Populares', ayuda: 'Detrás de los arcos. Mucha gente, entrada barata.' },
  { id: 'plateas', nombre: 'Plateas', ayuda: 'Asientos con techo en los laterales. Entrada media.' },
  { id: 'palcos', nombre: 'Palcos VIP', ayuda: 'Pocos lugares, entrada muy cara.' },
];

export const PRECIO_ENTRADA: Record<SectorEstadio, number> = { populares: 8, plateas: 25, palcos: 150 }; // provisorio
export const OCUPACION_PROVISORIA = 0.75;

export const fichaDe = (id: ModeloEstadio): FichaEstadio => ESTADIOS.find((e) => e.id === id) ?? ESTADIOS[0];
export const capacidadTotal = (): number => CAPACIDAD_ESTADIO.populares + CAPACIDAD_ESTADIO.plateas + CAPACIDAD_ESTADIO.palcos;
export const recaudacionEstimada = (): number =>
  Math.round(SECTORES.reduce((t, s) => t + CAPACIDAD_ESTADIO[s.id] * OCUPACION_PROVISORIA * PRECIO_ENTRADA[s.id], 0));

export const ESTADIO_POR_DEFECTO: ConfigEstadio = { nombre: '', modelo: 'ovalado', mejoras: MEJORAS_BASE, colores: {} };

const CLAVE = 'fulbimanager-estadio';

export function cargarEstadio(): ConfigEstadio {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (!crudo) return ESTADIO_POR_DEFECTO;
    const g = JSON.parse(crudo) as { nombre?: unknown; modelo?: unknown; mejoras?: Record<string, unknown>; colores?: Record<string, unknown> };
    const hex = (v: unknown) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : undefined);
    const c = g.colores ?? {};
    // Los modelos viejos "fachada" y "techado" ahora son una forma con mejoras
    const viejo = g.modelo === 'fachada' ? { modelo: 'ovalado' as ModeloEstadio, mejoras: { ...MEJORAS_COMPLETO, anillos: 2 as const, palcos: 1 as const } }
      : g.modelo === 'techado' ? { modelo: 'rectangular' as ModeloEstadio, mejoras: { ...MEJORAS_BASE, anillos: 2 as const, palcos: 1 as const, techo: 'malla' as const, bordeLuz: 'focos' as const } }
      : null;
    const mj = g.mejoras ?? {};
    // antes había un solo campo "luces"
    const lv = mj.luces;
    const luzVieja: { torres: TorresEstadio; bordeLuz: BordeLuzEstadio } =
      lv === 'torres' ? { torres: 'esquinas', bordeLuz: 'ninguno' } : lv === 'torresPerimetro' ? { torres: 'esquinas', bordeLuz: 'focos' } : lv === 'perimetro' ? { torres: 'ninguna', bordeLuz: 'focos' }
      : lv === 'torres8' ? { torres: 'ocho', bordeLuz: 'ninguno' } : lv === 'anillo' ? { torres: 'ninguna', bordeLuz: 'aro' } : lv === 'torresAnillo' ? { torres: 'esquinas', bordeLuz: 'aro' }
      : { torres: 'ninguna', bordeLuz: 'ninguno' };
    const mejoras: MejorasEstadio = viejo?.mejoras ?? {
      anillos: mj.anillos === 2 || mj.anillos === 3 ? mj.anillos : 1,
      palcos: mj.palcos === 2 && mj.anillos !== 2 && mj.anillos !== 3 ? 1 : mj.palcos === 2 ? 2 : mj.palcos === 1 || mj.palcos === true ? 1 : 0, // antes era sí/no; con 1 anillo, como máximo 1 tira
      techo: TECHOS_ESTADIO.includes(mj.techo as TechoEstadio) ? (mj.techo as TechoEstadio) : 'ninguno',
      torres: TORRES_VALIDAS.includes(mj.torres as TorresEstadio) ? (mj.torres as TorresEstadio) : luzVieja.torres,
      perfilPared: PERFILES_PARED.includes(mj.perfilPared as PerfilParedEstadio) ? (mj.perfilPared as PerfilParedEstadio) : 'recta',
      bordeLuz: BORDES_LUZ_VALIDOS.includes(mj.bordeLuz as BordeLuzEstadio) ? (mj.bordeLuz as BordeLuzEstadio) : luzVieja.bordeLuz,
      fachada: mj.fachada === true ? 'rombos' : FACHADAS_ESTADIO.includes(mj.fachada as FachadaEstadio) ? (mj.fachada as FachadaEstadio) : 'ninguna', // antes era sí/no
      cesped: CESPEDES_ESTADIO.includes(mj.cesped as CespedEstadio) ? (mj.cesped as CespedEstadio) : 'rayas',
      banderas: BANDERAS_VALIDAS.includes(mj.banderas as BanderasEstadio) ? (mj.banderas as BanderasEstadio) : 'ninguna',
      nombreEnEntrada: mj.nombreEnEntrada === true,
    };
    return {
      nombre: typeof g.nombre === 'string' ? g.nombre.slice(0, 28) : '',
      modelo: viejo?.modelo ?? (ESTADIOS.some((e) => e.id === g.modelo) ? (g.modelo as ModeloEstadio) : 'ovalado'),
      mejoras,
      colores: { asientos: hex(c.asientos), asientos2: hex(c.asientos2), asientos3: hex(c.asientos3), hinchada1: hex(c.hinchada1), hinchada2: hex(c.hinchada2), palcos: hex(c.palcos), cesped: hex(c.cesped), fachada: hex(c.fachada), fachada2: hex(c.fachada2), acento: hex(c.acento), textoNombre: hex(c.textoNombre), bandera1: hex(c.bandera1), bandera2: hex(c.bandera2) },
    };
  } catch {
    return ESTADIO_POR_DEFECTO;
  }
}

export function guardarEstadio(cfg: ConfigEstadio): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(cfg));
  } catch {
    /* sin almacenamiento: se pierde al recargar */
  }
}
