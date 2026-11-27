// Estadio del club: el usuario elige un modelo (solo cambia el aspecto; la capacidad es la misma para todos).
// Capacidad y precios son provisorios hasta diseñar la economía.
export type SectorEstadio = 'populares' | 'plateas' | 'palcos';

export type ModeloEstadio =
  | 'potrero' | 'barrio' | 'pista' | 'principal' | 'rectangular' | 'ovalado' | 'fachada' | 'octogonal' | 'coliseo' | 'techado';

// Colores editables del estadio. Lo que no esté definido sigue los colores del club.
export interface ColoresEstadio {
  asientos?: string; // asientos de las plateas
  hinchada1?: string; // hinchada de las populares
  hinchada2?: string;
  palcos?: string; // cabinas VIP
  cesped?: string;
  fachada?: string; // piel exterior (rombos de la fachada, piedra del coliseo)
}

export interface ConfigEstadio {
  nombre: string; // vacío = "Estadio de <club>"
  modelo: ModeloEstadio;
  colores: ColoresEstadio;
}

export interface FichaEstadio {
  id: ModeloEstadio;
  nombre: string;
  descripcion: string;
}

// Los modelos son solo estilos: todos tienen la misma capacidad y funcionan igual.
export const ESTADIOS: FichaEstadio[] = [
  { id: 'principal', nombre: 'Tribuna principal', descripcion: 'Una gran tribuna de tres bandejas con palcos, flanqueada por tribunas más bajas.' },
  { id: 'rectangular', nombre: 'Rectangular', descripcion: 'Tazón cerrado de esquinas redondeadas y tribunas rectas, con doble bandeja.' },
  { id: 'ovalado', nombre: 'Ovalado', descripcion: 'Tazón elíptico de tres bandejas con anillo de palcos, techo con vigas y luces alrededor.' },
  { id: 'fachada', nombre: 'Fachada moderna', descripcion: 'Estadio cerrado con una piel de rombos en los colores del club.' },
  { id: 'octogonal', nombre: 'Octogonal', descripcion: 'Tazón de ocho lados, con esquinas cortadas, tres bandejas y anillo de palcos.' },
  { id: 'coliseo', nombre: 'Coliseo', descripcion: 'Anfiteatro circular con arcadas de piedra y dos grandes bandejas.' },
  { id: 'techado', nombre: 'Estadio techado', descripcion: 'Tazón cerrado de tres bandejas cubierto por un techo de malla, con la cancha a cielo abierto.' },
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

export const ESTADIO_POR_DEFECTO: ConfigEstadio = { nombre: '', modelo: 'ovalado', colores: {} };

const CLAVE = 'fulbimanager-estadio';

export function cargarEstadio(): ConfigEstadio {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (!crudo) return ESTADIO_POR_DEFECTO;
    const g = JSON.parse(crudo) as { nombre?: unknown; modelo?: unknown; colores?: Record<string, unknown> };
    const hex = (v: unknown) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : undefined);
    const c = g.colores ?? {};
    return {
      nombre: typeof g.nombre === 'string' ? g.nombre.slice(0, 28) : '',
      modelo: ESTADIOS.some((e) => e.id === g.modelo) ? (g.modelo as ModeloEstadio) : 'ovalado', // los datos de versiones anteriores se reemplazan por el modelo por defecto
      colores: { asientos: hex(c.asientos), hinchada1: hex(c.hinchada1), hinchada2: hex(c.hinchada2), palcos: hex(c.palcos), cesped: hex(c.cesped), fachada: hex(c.fachada) },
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
