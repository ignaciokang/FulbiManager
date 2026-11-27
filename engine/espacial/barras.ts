import type { Perfil } from './perfil';

// Barras de instrucción individual (ver claude/catalogo-instrucciones.md).
// El centro de cada barra (0) es el comportamiento normal del rol. Los triángulos reparten 100% entre tres vértices.
export interface Triangulo {
  a: number;
  b: number;
  c: number;
}

export interface Barras {
  // estándar para todas las posiciones de campo
  ataqueDefensa?: number; // -1 todo ataque ... +1 todo defensa
  libertad?: number; // -1 posicional ... +1 libre
  // según el rol
  profundidad?: number; // delanteros/enganche: -1 pegado a la última línea ... +1 baja a buscar la pelota
  adelantamiento?: number; // mediocentro/contención: -1 retrasado ... +1 adelantado
  amplitud?: number; // extremo/lateral: -1 pegado a la línea ... +1 por el centro del campo
  recepcionPieEspacio?: number; // -1 al pie ... +1 al espacio
  recepcionDC?: Triangulo; // (en desuso en pantalla) delantero centro: a = aéreo, b = al pie, c = al espacio
  recepcionBajaAerea?: number; // delantero centro: -1 baja (al pie) ... +1 aérea
  circulacion?: number; // mediocentro/contención: -1 a un toque ... +1 mantiene el balón (se apoya en la utilidad de conducir)
  rematesLejanos?: number; // mediocentro/contención: -1 ocasionalmente ... +1 frecuentemente
  funcionLateral?: number; // lateral: -1 juego asociado ... +1 centrar
  centrarGol?: number; // extremo: -1 centrar ... +1 buscar el gol
  asistirGol?: number; // segundo delantero / falso nueve: -1 buscar el gol ... +1 asistir
  accionDC?: number; // -1 buscar gol ... +1 pivotear (asistencia)
  accionPunta?: Triangulo; // segunda punta/enganche: a = gol, b = asistencia, c = gambeta
  accionBanda?: Triangulo; // extremo/volante: a = gambetear, b = centrar, c = rematar
  accionLateral?: Triangulo; // lateral: a = juego asociado, b = centrar, c = gambetear
  accionMedio?: Triangulo; // mediocentro/contención: a = distribuir, b = remates lejanos, c = gambetear
  tipoPase?: number; // mediocentro: -1 corto y seguro ... +1 vertical/largo
  salida?: number; // central: -1 despeje ... +1 juego desde atrás
  centrosArq?: number; // arquero: -1 atrapa ... +1 puños
  saqueLargo?: number; // arquero: -1 llovidos ... +1 directos
  penales?: number; // arquero: -1 espera ... +1 se arriesga
  anticipo?: number; // central: -1 mantiene la posición ... +1 sale a cortar
  marca?: number; // central: -1 zonal ... +1 hombre a hombre
  agresividad?: number; // central: -1 cuidadoso ... +1 fuerte al choque
  trabajoOfensivo?: number; // central: -1 poco ... +1 mucho (cuánto se suma al ataque; es el inverso de ataqueDefensa)
  subidaCentral?: number; // central: -1 se queda ... +1 sube en pelota parada
}

const lim = (x: number, a = -1, b = 1) => Math.max(a, Math.min(b, x));
// Peso de un vértice del triángulo → tendencia: 1/3 es neutro, 1 es el máximo
const v = (w: number) => lim((w - 1 / 3) * 1.5, -0.5, 1);
const suma = (o: Partial<Perfil>, k: keyof Perfil, x: number) => {
  o[k] = (o[k] ?? 0) + x;
};

// Convierte las barras en ajustes sobre el perfil (se suman a los del rol).
export function barrasAExtra(b: Barras): Partial<Perfil> {
  const o: Partial<Perfil> = {};
  if (b.ataqueDefensa !== undefined) {
    const a = lim(b.ataqueDefensa);
    suma(o, 'subida', -0.6 * a);
    suma(o, 'repliegue', a);
    suma(o, 'presion', 0.5 * a);
    suma(o, 'marca', 0.3 * a);
  }
  if (b.agresividad !== undefined) suma(o, 'agresion', lim(b.agresividad));
  if (b.trabajoOfensivo !== undefined) {
    const a = -lim(b.trabajoOfensivo);
    suma(o, 'subida', -0.6 * a);
    suma(o, 'repliegue', a);
    suma(o, 'presion', 0.5 * a);
    suma(o, 'marca', 0.3 * a);
  }
  if (b.libertad !== undefined) suma(o, 'libertad', lim(b.libertad));
  if (b.profundidad !== undefined) {
    suma(o, 'caida', Math.max(0, lim(b.profundidad)));
    suma(o, 'area', -0.4 * lim(b.profundidad));
  }
  if (b.adelantamiento !== undefined) {
    suma(o, 'subida', 0.7 * lim(b.adelantamiento));
    suma(o, 'area', 0.4 * lim(b.adelantamiento));
  }
  if (b.amplitud !== undefined) {
    suma(o, 'ancho', -0.8 * lim(b.amplitud));
    suma(o, 'solapa', -0.3 * lim(b.amplitud));
    // jugando por el centro del campo vale menos centrar
    if (b.amplitud > 0) suma(o, 'centro', -0.6 * b.amplitud);
  }
  if (b.recepcionPieEspacio !== undefined) {
    const r = lim(b.recepcionPieEspacio);
    suma(o, 'recPie', -r);
    suma(o, 'recEspacio', r);
  }
  if (b.recepcionDC) {
    suma(o, 'recAereo', v(b.recepcionDC.a));
    suma(o, 'recPie', v(b.recepcionDC.b));
    suma(o, 'recEspacio', v(b.recepcionDC.c));
  }
  if (b.recepcionBajaAerea !== undefined) {
    const r = lim(b.recepcionBajaAerea);
    suma(o, 'recAereo', r > 0 ? r : 0.5 * r);
    suma(o, 'recPie', r < 0 ? -r : -0.5 * r);
  }
  if (b.circulacion !== undefined) {
    // 'regate' pesa en la utilidad de conducir (decision/evaluar): más = aguanta y conduce, menos = la suelta enseguida
    suma(o, 'regate', 0.6 * lim(b.circulacion));
  }
  if (b.rematesLejanos !== undefined) {
    const r = lim(b.rematesLejanos);
    suma(o, 'lejos', r > 0 ? r : 0.5 * r);
  }
  if (b.funcionLateral !== undefined) {
    const r = lim(b.funcionLateral);
    suma(o, 'centro', r > 0 ? r : 0.5 * r);
    if (r < 0) suma(o, 'largo', 0.6 * r);
  }
  if (b.centrarGol !== undefined) {
    suma(o, 'centro', -0.8 * lim(b.centrarGol));
    suma(o, 'tiro', 0.8 * lim(b.centrarGol));
  }
  if (b.asistirGol !== undefined) {
    suma(o, 'tiro', -0.6 * lim(b.asistirGol));
    suma(o, 'asistencia', 0.6 * lim(b.asistirGol));
  }
  if (b.accionDC !== undefined) {
    suma(o, 'tiro', -0.6 * lim(b.accionDC));
    suma(o, 'asistencia', 0.6 * lim(b.accionDC));
  }
  if (b.accionPunta) {
    suma(o, 'tiro', v(b.accionPunta.a));
    suma(o, 'asistencia', v(b.accionPunta.b));
    suma(o, 'regate', v(b.accionPunta.c));
  }
  if (b.accionBanda) {
    suma(o, 'regate', v(b.accionBanda.a));
    suma(o, 'centro', v(b.accionBanda.b));
    suma(o, 'tiro', v(b.accionBanda.c));
  }
  if (b.accionLateral) {
    suma(o, 'largo', -0.6 * v(b.accionLateral.a));
    suma(o, 'centro', v(b.accionLateral.b));
    suma(o, 'regate', v(b.accionLateral.c));
  }
  if (b.accionMedio) {
    suma(o, 'asistencia', 0.5 * v(b.accionMedio.a));
    suma(o, 'lejos', v(b.accionMedio.b));
    suma(o, 'regate', v(b.accionMedio.c));
  }
  if (b.tipoPase !== undefined) {
    suma(o, 'vertical', 0.8 * lim(b.tipoPase));
    suma(o, 'largo', 0.6 * lim(b.tipoPase));
    suma(o, 'riesgo', 0.4 * lim(b.tipoPase));
  }
  if (b.salida !== undefined) {
    suma(o, 'largo', -0.6 * lim(b.salida));
    suma(o, 'riesgo', 0.5 * lim(b.salida));
    suma(o, 'vertical', 0.3 * lim(b.salida));
  }
  if (b.anticipo !== undefined) suma(o, 'anticipo', lim(b.anticipo));
  if (b.saqueLargo !== undefined) suma(o, 'saqueDirecto', lim(b.saqueLargo));
  if (b.centrosArq !== undefined) suma(o, 'punos', lim(b.centrosArq));
  if (b.penales !== undefined) suma(o, 'penalRiesgo', lim(b.penales));
  if (b.marca !== undefined) suma(o, 'marca', 0.6 * lim(b.marca));
  if (b.subidaCentral !== undefined) {
    suma(o, 'subida', 0.6 * lim(b.subidaCentral));
    suma(o, 'area', 0.5 * lim(b.subidaCentral));
  }
  return o;
}

// ---------- Definición de las barras para la pantalla ----------

export type Familia = 'delanteroCentro' | 'segundaPunta' | 'punta' | 'extremo' | 'banda' | 'medio' | 'lateral' | 'central' | 'arquero';

export function familiaDeRol(rolId: string): Familia | null {
  switch (rolId) {
    case 'delanteroCentro': return 'delanteroCentro';
    case 'mediaPunta': return 'segundaPunta';
    case 'enganche': return 'punta';
    case 'extremo': return 'extremo';
    case 'volanteBanda': return 'banda';
    case 'mediocentro':
    case 'contencion': return 'medio';
    case 'lateral':
    case 'carrilero': return 'lateral';
    case 'central':
    case 'libero': return 'central';
    case 'arquero': return 'arquero';
    default: return null;
  }
}

type Stats = Record<string, number>;
const prom = (d: Stats, ...ks: string[]) => ks.reduce((s, k) => s + (d[k] ?? 50), 0) / ks.length;

export interface DefBarra {
  clave: keyof Barras;
  nombre: string;
  izq: string; // extremo izquierdo (valor -1)
  der: string; // extremo derecho (valor +1)
  ayuda?: string;
  // Qué tan bien le sirve esta configuración al jugador (0-100), según sus habilidades
  ideal: (d: Stats, valor: number | Triangulo | undefined) => number;
  // la pantalla muestra el valor al revés (izq y der invertidos respecto de lo que guarda el motor)
  invertida?: boolean;
}

const num = (v: unknown) => (typeof v === 'number' ? v : 0);

// Para los delanteros y extremos: cuánto se desgasta ayudando a defender (misma clave y efecto que ataqueDefensa)
const TRABAJO_DEFENSIVO: DefBarra = {
  clave: 'ataqueDefensa', nombre: 'Trabajo defensivo', izq: 'Poco', der: 'Mucho',
  ayuda: 'Cuánto vuelve a defender, presiona y marca. Mucho desgasta más; poco lo deja fresco arriba.',
  ideal: (d) => prom(d, 'resistencia', 'garra'),
};
const AMPLITUD_BANDA: DefBarra = {
  clave: 'amplitud', nombre: 'Amplitud', izq: 'Pegado a la línea', der: 'Por el centro del campo',
  ideal: (d, v) => (num(v) < 0 ? prom(d, 'gambeta', 'velocidad') : prom(d, 'paseCorto', 'inteligencia')),
};
const LIBERTAD: DefBarra = {
  clave: 'libertad', nombre: 'Movimiento', izq: 'Posicional', der: 'Libertad',
  ayuda: 'Libre: busca los espacios por distintos sectores (con un radio máximo).',
  ideal: (d, v) => (num(v) > 0 ? prom(d, 'inteligencia', 'anticipacion') : 100),
};
const REC_PIE_ESPACIO: DefBarra = {
  clave: 'recepcionPieEspacio', nombre: 'Recepción', izq: 'Al pie', der: 'Al espacio',
  ayuda: 'Al pie: pide la pelota cerca. Al espacio: hace carreras a la espalda de la defensa.',
  ideal: (d, v) => (num(v) > 0 ? prom(d, 'velocidad', 'remate') : num(v) < 0 ? prom(d, 'gambeta', 'tecnica') : 100),
};

const CIRCULACION: DefBarra = {
  clave: 'circulacion', nombre: 'Circulación del balón', izq: 'A un toque', der: 'Mantiene el balón',
  ayuda: 'A un toque: la suelta enseguida y combina. Mantiene el balón: conduce y aguanta antes de soltarla (arriesga más perderla).',
  ideal: (d, v) => (num(v) > 0 ? prom(d, 'control', 'gambeta', 'fuerza') : num(v) < 0 ? prom(d, 'paseCorto', 'control', 'inteligencia') : 100),
};
const REMATES_LEJANOS: DefBarra = {
  clave: 'rematesLejanos', nombre: 'Remates lejanos', izq: 'Ocasionalmente', der: 'Frecuentemente',
  ayuda: 'Cuántas veces se anima a pegarle desde afuera del área.',
  ideal: (d, v) => (num(v) > 0 ? prom(d, 'tiroLargo', 'remate') : 100),
};

const DEFENSA_CENTRAL: DefBarra = { clave: 'anticipo', nombre: 'Defensa', izq: 'Mantiene la posición', der: 'Sale a cortar', ideal: (d, v) => (num(v) > 0 ? prom(d, 'anticipacion', 'posicionamiento', 'velocidad') : 100) };
const TRABAJO_OFENSIVO: DefBarra = {
  clave: 'trabajoOfensivo', nombre: 'Trabajo ofensivo', izq: 'Poco', der: 'Mucho',
  ayuda: 'Cuánto se suma al ataque: sube, se ofrece y se aleja de su zona. Poco se queda siempre cerca del arco propio.',
  ideal: (d, v) => (num(v) > 0 ? prom(d, 'resistencia', 'velocidad', 'paseCorto') : 100),
};
const AGRESIVIDAD: DefBarra = {
  clave: 'agresividad', nombre: 'Agresividad al choque', izq: 'Cuidadoso', der: 'Fuerte',
  ayuda: 'Fuerte: gana más duelos y recupera más, pero comete más faltas y se lleva más tarjetas. Cuidadoso: llega más tarde pero casi no hace faltas.',
  ideal: (d, v) => (num(v) > 0 ? prom(d, 'fuerza', 'garra', 'barrida') : 100),
};
const SALIDA_DEFENSOR: DefBarra = { clave: 'salida', nombre: 'Salida', izq: 'Balones largos', der: 'Juego asociado', ideal: (d, v) => (num(v) > 0 ? prom(d, 'juegoConPies', 'inteligencia') : 100) };
const AMPLITUD_LATERAL: DefBarra = {
  clave: 'amplitud', nombre: 'Amplitud', izq: 'Pegado a la banda', der: 'Por el centro',
  ayuda: 'Jugando por el centro del campo vale menos centrar.',
  ideal: (d, v) => (num(v) < 0 ? prom(d, 'resistencia', 'velocidad') : prom(d, 'paseCorto', 'inteligencia')),
};

const BARRAS_SIN_ORDEN: Record<Familia, DefBarra[]> = {
  delanteroCentro: [
    {
      clave: 'profundidad', nombre: 'Posicionamiento', izq: 'Baja a buscar la pelota', der: 'Busca el área chica', invertida: true,
      ayuda: 'Baja a buscar la pelota: sale del área a asociarse. Busca el área chica: se queda pegado a la última línea esperando el centro o el pase.',
      ideal: (d, v) => (num(v) > 0 ? prom(d, 'paseCorto', 'inteligencia') : 100),
    },
    {
      clave: 'recepcionBajaAerea', nombre: 'Recepción', izq: 'Baja', der: 'Aérea',
      ayuda: 'Baja: pide la pelota al pie, favorece a los gambeteadores. Aérea: favorece a los cabeceadores.',
      ideal: (d, v) => (num(v) > 0 ? prom(d, 'cabezazo', 'salto') : num(v) < 0 ? prom(d, 'gambeta', 'tecnica') : 100),
    },
    {
      clave: 'accionDC', nombre: 'Función', izq: 'Pivotear', der: 'Buscar gol', invertida: true,
      ayuda: 'Pivotear: descarga y asiste. Buscar gol: busca el remate.',
      ideal: (d, v) => (num(v) > 0 ? prom(d, 'fuerza', 'paseCorto') : prom(d, 'remate', 'aura')),
    },
    LIBERTAD,
    TRABAJO_DEFENSIVO,
  ],
  segundaPunta: [
    {
      clave: 'profundidad', nombre: 'Posicionamiento', izq: 'Baja a buscar la pelota', der: 'Busca el área', invertida: true,
      ayuda: 'Baja a buscar la pelota: sale a asociarse. Busca el área: se mete cerca del arco esperando el pase o el rebote.',
      ideal: (d, v) => (num(v) > 0 ? prom(d, 'paseCorto', 'inteligencia') : 100),
    },
    REC_PIE_ESPACIO,
    {
      clave: 'asistirGol', nombre: 'Función', izq: 'Asistir', der: 'Buscar el gol', invertida: true,
      ayuda: 'Asistir: arma juego para los demás. Buscar el gol: busca el remate propio.',
      ideal: (d, v) => (num(v) > 0 ? prom(d, 'paseCorto', 'paseLargo') : prom(d, 'remate', 'aura')),
    },
    LIBERTAD,
    TRABAJO_DEFENSIVO,
  ],
  extremo: [
    AMPLITUD_BANDA,
    REC_PIE_ESPACIO,
    {
      clave: 'centrarGol', nombre: 'Función', izq: 'Centrar', der: 'Buscar el gol',
      ayuda: 'Centrar: llega al fondo y tira el centro. Buscar el gol: se cierra y busca el remate.',
      ideal: (d, v) => (num(v) > 0 ? prom(d, 'remate', 'tiroLargo') : prom(d, 'paseLargo', 'tecnica')),
    },
    LIBERTAD,
    TRABAJO_DEFENSIVO,
  ],
  // Enganche / mediapunta: como el mediocampista central, pero con Función (asistir ↔ buscar el gol) en vez de Tipo de pase
  punta: [
    {
      clave: 'asistirGol', nombre: 'Función', izq: 'Asistir', der: 'Buscar el gol', invertida: true,
      ayuda: 'Asistir: arma juego para los demás. Buscar el gol: busca el remate propio.',
      ideal: (d, v) => (num(v) > 0 ? prom(d, 'paseCorto', 'paseLargo') : prom(d, 'remate', 'aura')),
    },
    CIRCULACION,
    REMATES_LEJANOS,
    LIBERTAD,
    TRABAJO_DEFENSIVO,
  ],
  banda: [
    AMPLITUD_BANDA,
    REC_PIE_ESPACIO,
    {
      clave: 'centrarGol', nombre: 'Función', izq: 'Centrar', der: 'Buscar el gol',
      ayuda: 'Centrar: llega al fondo y tira el centro. Buscar el gol: se cierra y busca el remate.',
      ideal: (d, v) => (num(v) > 0 ? prom(d, 'remate', 'tiroLargo') : prom(d, 'paseLargo', 'tecnica')),
    },
    LIBERTAD,
    TRABAJO_DEFENSIVO,
  ],
  medio: [
    { clave: 'tipoPase', nombre: 'Tipo de pase', izq: 'Corto y seguro', der: 'Vertical / largo', ideal: (d, v) => (num(v) > 0 ? prom(d, 'paseLargo', 'inteligencia') : prom(d, 'paseCorto', 'tecnica')) },
    CIRCULACION,
    REMATES_LEJANOS,
    LIBERTAD,
    TRABAJO_DEFENSIVO,
  ],
  // Lateral: como el central, pero con Amplitud en lugar de Marca
  lateral: [
    DEFENSA_CENTRAL,
    TRABAJO_OFENSIVO,
    AGRESIVIDAD,
    AMPLITUD_LATERAL,
    SALIDA_DEFENSOR,
  ],
  central: [
    DEFENSA_CENTRAL,
    TRABAJO_OFENSIVO,
    AGRESIVIDAD,
    { clave: 'marca', nombre: 'Marca', izq: 'Zonal', der: 'Hombre a hombre', ideal: (d, v) => (num(v) > 0 ? prom(d, 'garra', 'marcaje', 'barrida') : 100) },
    SALIDA_DEFENSOR,
  ],
  arquero: [
    {
      clave: 'anticipo', nombre: 'Posición', izq: 'Mantiene el arco', der: 'Sale a cortar',
      ayuda: 'Sale a cortar: juega adelantado, achica los espacios y sale a buscar las pelotas largas a su espalda. Mantiene el arco: se queda cerca de la línea.',
      ideal: (d, v) => (num(v) > 0 ? prom(d, 'achique', 'agilidad', 'anticipacion') : 100),
    },
    {
      clave: 'centrosArq', nombre: 'Centros', izq: 'Atrapa', der: 'Puños',
      ayuda: 'Atrapa: intenta quedarse con la pelota en los centros. Puños: la despeja de puño, más seguro cuando hay mucho tráfico en el área pero deja el rebote vivo.',
      ideal: (d, v) => (num(v) < 0 ? prom(d, 'corteCentros', 'comando', 'salto') : 100),
    },
    {
      clave: 'salida', nombre: 'Salida con la pelota', izq: 'Despeje', der: 'Juego asociado',
      ayuda: 'Despeje: la tira larga y se la juega a los delanteros. Juego asociado: la saca jugando corto a los defensores.',
      ideal: (d, v) => (num(v) > 0 ? prom(d, 'juegoConPies', 'paseCorto', 'inteligencia') : num(v) < 0 ? prom(d, 'paseLargo', 'fuerza') : 100),
    },
    {
      clave: 'saqueLargo', nombre: 'Saques largos', izq: 'Llovidos', der: 'Directos',
      ayuda: 'Cuando el arquero la tira larga. Llovidos: pelota alta para que el nueve cabecee o pelee arriba. Directos: pelota fuerte y rasante para que el delantero la controle.',
      ideal: (d, v) => (num(v) !== 0 ? prom(d, 'paseLargo', 'fuerza', 'juegoConPies') : 100),
    },
    {
      clave: 'penales', nombre: 'Penales', izq: 'Espera', der: 'Se arriesga',
      ayuda: 'Espera: aguanta hasta que el pateador define. Se arriesga: se tira antes; si adivina ataja más, si no queda vendido. Le rinde más a un arquero bueno en penales.',
      ideal: (d, v) => (num(v) > 0 ? prom(d, 'atajapenales', 'reflejos', 'inteligencia') : 100),
    },
  ],
};

// Movimiento y Trabajo defensivo van siempre arriba de todo, en ese orden; el resto mantiene su orden.
const PRIMERAS: (keyof Barras)[] = ['libertad', 'ataqueDefensa'];
export const BARRAS_POR_FAMILIA = Object.fromEntries(
  Object.entries(BARRAS_SIN_ORDEN).map(([fam, defs]) => [
    fam,
    [...PRIMERAS.flatMap((c) => defs.filter((d) => d.clave === c)), ...defs.filter((d) => !PRIMERAS.includes(d.clave))],
  ]),
) as Record<Familia, DefBarra[]>;
