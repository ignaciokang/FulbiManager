export const NOMBRES_STATS = [
  'velocidad',
  'resistencia',
  'fuerza',
  'garra',
  'marcaje', // marca al rival: duelos defensivos y marcaje hombre a hombre
  'posicionamiento', // se ubica bien sin pelota (cobertura, desmarque, lectura del pase)
  'agilidad', // aceleración, giro y cambio de dirección
  'control', // control de la pelota al recibir
  'tiroLargo', // remate desde lejos
  'inteligencia',
  'tecnica',
  'remate',
  'gambeta',
  'paseCorto',
  'paseLargo',
  'cabezazo',
  'salto',
  'barrida',
  'anticipacion',
  'aura', // probabilidad de aparecer en los momentos importantes del partido
  // Stats propias del arquero (los jugadores de campo no las tienen: valen 0 y no se muestran ni se valoran)
  'reflejos', // tiros cercanos y rápidos, rebotes
  'atajada', // estirada: tiros colocados lejos del cuerpo
  'corteCentros', // sale a buscar centros y córners
  'achique', // sale al cruce en el mano a mano
  'atajapenales',
  'juegoConPies', // saque, pase de salida y devoluciones
  'comando', // ordena a la defensa: sus defensores se desacomodan menos
] as const;

export type NombreStat = (typeof NOMBRES_STATS)[number];

export const STATS_ARQUERO_PROPIAS = ['reflejos', 'atajada', 'corteCentros', 'achique', 'atajapenales', 'juegoConPies', 'comando'] as const satisfies readonly NombreStat[];
// Stats de campo que el arquero también tiene
const ARQUERO_COMPARTIDAS = ['velocidad', 'agilidad', 'resistencia', 'fuerza', 'salto', 'garra', 'inteligencia', 'anticipacion', 'posicionamiento', 'aura'] as const satisfies readonly NombreStat[];
export const STATS_ARQUERO: readonly NombreStat[] = [...STATS_ARQUERO_PROPIAS, ...ARQUERO_COMPARTIDAS];
export const STATS_CAMPO: readonly NombreStat[] = NOMBRES_STATS.filter((s) => !(STATS_ARQUERO_PROPIAS as readonly string[]).includes(s));
// Qué stats tiene cada tipo de jugador
export const statsDe = (posicion: 'POR' | 'DEF' | 'MED' | 'DEL'): readonly NombreStat[] => (posicion === 'POR' ? STATS_ARQUERO : STATS_CAMPO);
export type Posicion = 'POR' | 'DEF' | 'MED' | 'DEL';
export type Formacion = '4-4-2' | '4-3-3' | '4-5-1' | '3-5-2' | '3-4-3' | '5-3-2' | '5-4-1' | '4-2-3-1';
export type Estilo = 'equilibrado' | 'posesion' | 'contragolpe' | 'pelotazo';

export interface Jugador extends Record<NombreStat, number> {
  id: string;
  nombre: string;
  posicion: Posicion;
  forma: number; // 0-100, se arrastra de un partido al siguiente
  badges?: string[]; // 'id:nivel' de engine/badges.ts (ej. 'electrico:oro'; un badge una sola vez): suman a las stats del jugador
  tatuajes?: { izq?: 'manga' | 'mangaOrnamental' | 'banda' | 'bandaPuas' | 'tribal' | 'maori' | 'flor' | 'rosa' | 'cruz' | 'numero'; der?: 'manga' | 'mangaOrnamental' | 'banda' | 'bandaPuas' | 'tribal' | 'maori' | 'flor' | 'rosa' | 'cruz' | 'numero'; color?: string; numero?: number }; // tatuajes de brazo (no afectan al motor)
  botin?: { modelo: 'clasico' | 'moderno' | 'dosTonos' | 'rayo' | 'franjas' | 'swoosh' | 'llamas' | 'camuflaje' | 'puntos' | 'chevron' | 'estrella' | 'tigre' | 'felino'; colores: string[] }; // botines propios del jugador (no afectan al motor)
  guantes?: { color: string; puno: string }; // guantes del arquero (solo se dibujan si juega de POR; no afecta al motor)
  mediasLargas?: boolean; // medias largas (por defecto) o cortas; no afecta al motor
  mangaLarga?: boolean; // juega con manga larga (la camiseta del club se adapta; no afecta al motor)
  caraSeed?: number; // semilla para generar su cara (no afecta al motor)
  posicionNatural?: Posicion; // posición de origen (si juega en otra zona, posicion cambia pero esta no)
  puesto?: string; // puesto donde juega este partido, ej. 'MED-I' (ver conocimiento.ts)
  conocimiento?: Record<string, number>; // 0-100 por puesto; lo que no está vale 100 en su zona natural y 0 en las demás
  roles?: { id: string; pct: number }[]; // rol(es) del puesto con su porcentaje (suman 100), ver roles.ts
  flechas?: string[]; // hasta 2 movimientos (ver roles.ts)
  pieHabil?: 'I' | 'D'; // pierna con la que juega mejor (hoy informativo)
  piernaInhabil?: number; // 0-5 estrellas: qué tan bien juega con la otra pierna (5 = ambidiestro); resta habilidad de pase y remate
  dorsal?: number;
  edad?: number;
  sueldo?: number; // por mes (USD)
  contratoHasta?: string; // 'AAAA-MM': hasta cuándo tiene contrato
  altura?: number; // cm: solo cuenta en el juego aéreo (duelos, cabezazos, centros del arquero)
}

export const ALTURA_REF = 178; // altura neutra de un jugador de campo
export const ALTURA_REF_ARQUERO = 188;
export const PIERNA_INHABIL_DEF = 3;

export interface Equipo {
  nombre: string;
  jugadores: Jugador[]; // 11 titulares
  formacion: string; // solo una etiqueta (ej. '4-4-2' o 'Personalizada'); el motor usa las posiciones reales
  estilo: Estilo;
}

export interface Evento {
  minuto: number;
  tipo: 'gol' | 'atajada' | 'desviado';
  equipo: 'local' | 'visitante';
  jugador: string;
}

// Una línea por turno (= un minuto): sirve para reproducir el partido con fichas y para analizarlo.
export interface TurnoLog {
  minuto: number;
  ataca: 'local' | 'visitante';
  // frenado: la jugada muere en el medio; sinRemate: llega a la zona de definición pero no remata; remate: termina en tiro
  llegada: 'frenado' | 'sinRemate' | 'remate';
  // Índices (dentro de los 11 del equipo que ataca) de quienes tocan la pelota, de atrás hacia adelante.
  // En un remate, el último es quien remata.
  cadena: number[];
  resultado?: Evento['tipo']; // solo si hubo remate
  importante: boolean; // ¿era un momento importante (donde actúa el aura)?
}

export interface Resultado {
  golesLocal: number;
  golesVisitante: number;
  eventos: Evento[];
  turnos: TurnoLog[]; // detalle minuto a minuto
  posesionLocal: number; // porcentaje 0-100
  rematesLocal: number;
  rematesVisitante: number;
  formaFinalLocal: Record<string, number>; // id de jugador -> forma al terminar el partido
  formaFinalVisitante: Record<string, number>;
}
