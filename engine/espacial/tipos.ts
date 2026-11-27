import type { Estilo, Jugador, Posicion } from '../tipos';
import type { Rng } from '../rng';
import type { PesosLinea } from '../roles';

// Mundo: cancha de 105 x 68 metros. x = largo (0..105), y = ancho (0..68).
// El equipo 0 (local) ataca hacia +x; el equipo 1 (visitante) hacia -x.
export const LARGO = 105;
export const ANCHO = 68;
export const DT = 0.1; // segundos por paso de simulación (10 Hz)
export const ARCO_ANCHO = 7.32;
export const MEDIO_ARCO = ARCO_ANCHO / 2;

export interface Vec {
  x: number;
  y: number;
}

export type EstadoJugador =
  | 'ancla'
  | 'presiona'
  | 'cubre'
  | 'porta'
  | 'apoya'
  | 'recibe'
  | 'intercepta'
  | 'persigue'
  | 'saca'
  | 'desmarca';

export interface JugSim {
  id: string;
  nombre: string;
  equipo: 0 | 1;
  idx: number; // índice dentro de su equipo (0 = arquero)
  num: number; // número de camiseta que se muestra
  posicion: Posicion;
  d: Jugador; // stats originales
  rol: PesosLinea; // cuánto aporta a cada línea (roles + flechas)
  flechas: string[];
  baseU: number; // posición base en coordenadas del equipo: u = metros desde el arco propio
  baseV: number; // v = metros desde la banda izquierda (vista del propio equipo)
  // estado físico
  x: number;
  y: number;
  vx: number;
  vy: number;
  dirX: number; // hacia dónde mira
  dirY: number;
  energia: number; // 0-100
  distancia: number; // metros recorridos
  sprints: number;
  // capacidades (salen de las stats)
  vmax: number;
  acel: number;
  garra: number;
  altura: number; // cm (solo juego aéreo)
  piernaInhabil: number; // 0-5 estrellas
  carrilPie: number; // +1 si juega por su banda natural (zurdo por izquierda, diestro por derecha), -1 si por la contraria, 0 en el centro; ya incluye los badges de pierna cambiada / ambas bandas
  drenaje: number; // puntos de energía por segundo corriendo a ritmo medio
  // lo que decidió este paso
  ancla: Vec;
  objetivo: Vec;
  perfil: Perfil; // comportamiento según rol, flechas e instrucciones individuales
  conoc: number; // 0-1: cuánto conoce el puesto donde juega
  rolId: string; // rol principal (el de mayor %, o el automático del casillero)
  recibioDe: number; // índice (0-21) de quien le dio el último pase que recibió (-1 = nadie)
  tRecibio: number; // cuándo lo recibió (s)
  tPaso: number; // cuándo dio su último pase completado (s), para la pared y el movimiento posterior
  libU: number; // desplazamiento libre del ancla (sistema del equipo), por la instrucción de libertad
  libV: number;
  est: EstJug; // estadísticas individuales del partido
  estado: EstadoJugador;
  amarillas: number;
  expulsado: boolean; // roja: queda fuera de la cancha y el equipo sigue con uno menos
  urgente: boolean; // va a toda velocidad
  factor: number; // multiplica la velocidad máxima (llevar la pelota cansa)
  boost: number; // multiplica velocidad máxima y aceleración (el arquero que se tira)
}

export type TipoPelota = 'portada' | 'pase' | 'tiro' | 'libre' | 'muerta';

export interface PlanTiro {
  resultado: 'gol' | 'atajada' | 'desviado' | 'bloqueado';
  xg: number;
  tirador: number;
  cabeza: boolean;
  bloqueador: number; // índice del que bloquea, -1 si no
  destino: Vec; // hacia dónde viaja el remate
}

export interface PelotaSim {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tipo: TipoPelota;
  portador: number; // índice global (0-21) o -1
  ultimo: number; // último que la tocó (índice global) o -1
  receptor: number; // a quién viaja el pase (-1 si ninguno)
  destino: Vec; // hacia dónde fue apuntado el pase
  aereo: boolean; // pase por arriba: solo se disputa al caer
  plan: PlanTiro | null;
  tDesdePateo: number;
  intentados: number[]; // quiénes ya intentaron cortarla en esta jugada
  contexto: 'corner' | 'lateral' | 'tiroArco' | 'saque' | 'tiroLibre' | 'penal' | null; // cómo se puso en juego
}

export type TipoEvento =
  | 'pase'
  | 'recepcion'
  | 'perdida'
  | 'recuperacion'
  | 'remate'
  | 'gol'
  | 'corner'
  | 'lateral'
  | 'tiroArco'
  | 'saque'
  | 'falta'
  | 'tiroLibre'
  | 'penal'
  | 'fueraDeJuego'
  | 'amarilla'
  | 'roja';

export interface EventoSim {
  t: number;
  tipo: TipoEvento;
  equipo: 0 | 1;
  jugador: number;
  detalle?: string;
  xg?: number;
  dist?: number; // distancia al arco rival (remates)
  de?: number; // en una recepción: quién dio el pase
  x?: number; // dónde ocurrió (remates)
  y?: number;
}

export interface Reinicio {
  tipo: 'saque' | 'lateral' | 'tiroArco' | 'corner' | 'tiroLibre' | 'penal';
  equipo: 0 | 1;
  x: number;
  y: number;
  indirecto?: boolean; // tiro libre indirecto: no se puede patear directo al arco
  timer: number; // cuenta atrás cuando el que saca ya está en el lugar
  espera: number; // máximo que se espera a que llegue
  total?: number; // tiempo total desde que se paró el juego
  tomador: number;
}

export interface EstJug {
  pases: number;
  pasesOk: number;
  remates: number;
  xg: number;
  goles: number;
  recuperaciones: number;
  entradas: number; // duelos 1 a 1 ganados
  recAereas: number; // pases por arriba recibidos
  perdidas: number;
  faltas: number;
  centros: number;
  conducciones: number; // veces que decidió llevar la pelota
  lejanos: number; // remates desde más de 20 m
  pasesVerticales: number; // pases que avanzan más de 15 m
  pasesLargos: number; // pases largos por el aire (no centros)
}
export const EST_VACIA = (): EstJug => ({ pases: 0, pasesOk: 0, remates: 0, xg: 0, goles: 0, recuperaciones: 0, entradas: 0, recAereas: 0, perdidas: 0, faltas: 0, centros: 0, conducciones: 0, lejanos: 0, pasesVerticales: 0, pasesLargos: 0 });

// Mapa de calor: cuadrícula de CALOR_X x CALOR_Y celdas por jugador
export const CALOR_X = 21;
export const CALOR_Y = 14;

export interface StatsEquipo {
  pases: number;
  pasesOk: number;
  remates: number;
  alArco: number;
  goles: number;
  xg: number;
  recuperaciones: number;
  perdidas: number;
  corners: number;
  laterales: number;
  tiroArco: number;
  faltas: number; // faltas cometidas
  penales: number; // penales a favor
  duelosGanados: number;
  tPosesion: number; // segundos con la pelota
  recupAltas: number; // recuperaciones en campo rival
  pasesLargos: number;
  tercios: [number, number, number]; // segundos con la pelota en cada tercio (propio, medio, rival)
  centros: number;
  cambiosFrente: number; // pases largos al otro costado
  pasesAtras: number; // pases hacia atrás o de recirculación
  jugadasBanda: number; // posesiones que eligieron atacar por banda
  jugadasPacientes: number;
  amarillas: number;
  rojas: number;
  fuerasDeJuego: number; // posiciones adelantadas pitadas contra este equipo
  lineaSum: number; // suma de la altura de la línea defensiva (m desde el arco propio, DEF)
  lineaN: number;
}

import type { Instrucciones } from './estilos';
import type { Perfil } from './perfil';
// Cada posesión elige cómo quiere atacar: directo, por una banda (desborde y centro) o con circulación paciente.
export type PlanJugada = 'normal' | 'banda' | 'paciente';
export interface Jugada {
  plan: PlanJugada;
  lado: 1 | -1; // banda elegida (1 = y alto, -1 = y bajo)
  pases: number; // pases de esta posesión
}

export type ClavePateador = 'penales' | 'cornerD' | 'cornerI' | 'libreCercanoD' | 'libreCercanoI' | 'libreLejanoD' | 'libreLejanoI';
// Pelota parada de un equipo: pateadores y orden de cabeceadores, como casilleros 1-10 (0 = arquero, nunca va)
export interface PelotaParada {
  pateadores: Partial<Record<ClavePateador, number>>;
  cabeceadores: number[];
}

export interface Mundo {
  t: number;
  jug: JugSim[]; // 0-10 local, 11-21 visitante
  pelota: PelotaSim;
  posesion: 0 | 1; // equipo que tiene (o tuvo por última vez) la pelota
  rng: Rng;
  timerDecision: number;
  eventos: EventoSim[];
  marcador: [number, number];
  reinicio: Reinicio | null;
  stats: [StatsEquipo, StatsEquipo];
  estilo: [Estilo, Estilo];
  tact: [Instrucciones, Instrucciones];
  pp: [PelotaParada, PelotaParada];
  transicion: [number, number]; // segundos restantes de transición tras ganar la pelota
  tAtajada: number; // instante de la última atajada que retuvo el arquero
  tPerdida: [number, number]; // instante en que cada equipo perdió la pelota por última vez
  calor: Uint16Array[]; // por jugador: cuántas veces estuvo en cada celda
  jugada: [Jugada, Jugada];
  celebracion: { t: number; goleador: number; equipo: 0 | 1 } | null; // pausa tras un gol: festejo y reacomodo
  indirecto: boolean; // el tiro libre en juego es indirecto (fuera de juego)
  pase: { equipo: 0 | 1; desde: number; p?: number; aereo?: boolean; d?: number; fuera?: boolean; forz?: boolean; ctx?: string } | null; // pase en vuelo (para medir precisión)
  diag: Record<string, number>; // contadores de depuración
}

export const STATS_VACIAS = (): StatsEquipo => ({
  pases: 0,
  pasesOk: 0,
  remates: 0,
  alArco: 0,
  goles: 0,
  xg: 0,
  recuperaciones: 0,
  perdidas: 0,
  corners: 0,
  laterales: 0,
  tiroArco: 0,
  faltas: 0,
  penales: 0,
  duelosGanados: 0,
  tPosesion: 0,
  recupAltas: 0,
  pasesLargos: 0,
  tercios: [0, 0, 0],
  centros: 0,
  cambiosFrente: 0,
  pasesAtras: 0,
  jugadasBanda: 0,
  jugadasPacientes: 0,
  amarillas: 0,
  rojas: 0,
  fuerasDeJuego: 0,
  lineaSum: 0,
  lineaN: 0,
});
