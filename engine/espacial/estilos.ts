import type { Estilo } from '../tipos';

// Instrucciones tácticas: cada una va de -1 a +1 (0 = neutro) y cambia cómo se mueve y decide el equipo.
export interface Instrucciones {
  linea: number; // altura de la línea defensiva (-1 muy atrás, +1 muy adelantada)
  presion: number; // intensidad de la presión al rival (-1 pasiva, +1 asfixiante)
  ataque: number; // BARRA DE EQUIPO: -1 posesión (pase corto, seguro, paciente, con apoyos) ... +1 directo (largo, vertical, arriesgado)
  compacidad: number; // BARRA DE EQUIPO: -1 abierto (ancho y largo) ... +1 compacto (junto por el centro)
  // Derivadas de las dos barras (el motor las usa por separado):
  anchura: number; // -1 cerrado por el centro, +1 abierto a las bandas
  directo: number; // -1 pase corto y paciente, +1 pase largo/vertical
  riesgo: number; // -1 conservador, +1 arriesga pases difíciles
  marcaje: number; // 0 por zona, 1 hombre a hombre
  transicion: number; // 0 se repliega, 1 contraataca/contrapresiona rápido
}

type Base = Omit<Instrucciones, 'anchura' | 'directo' | 'riesgo'>;
export const NEUTRAS: Instrucciones = derivar({ linea: 0, presion: 0, ataque: 0, compacidad: 0, marcaje: 0.3, transicion: 0.3 });

function derivar(b: Base): Instrucciones {
  return { ...b, directo: b.ataque, riesgo: b.ataque < 0 ? 0.8 * b.ataque : 0.4 * b.ataque, anchura: -b.compacidad };
}

const PRESETS: Record<Estilo, Instrucciones> = {
  equilibrado: NEUTRAS,
  posesion: derivar({ linea: 0.25, presion: 0.25, ataque: -0.55, compacidad: -0.2, marcaje: 0.3, transicion: 0 }),
  contragolpe: derivar({ linea: -0.3, presion: 0, ataque: 0.5, compacidad: 0.2, marcaje: 0.45, transicion: 1 }),
  pelotazo: derivar({ linea: 0, presion: 0, ataque: 0.85, compacidad: 0.2, marcaje: 0.3, transicion: 0.2 }),
};

const lim = (x: number) => Math.max(-1, Math.min(1, x));

export function instruccionesDe(estilo: Estilo, extra?: Partial<Instrucciones>): Instrucciones {
  const p = PRESETS[estilo];
  const fijar = (k: keyof Instrucciones, v: number) => (k === 'marcaje' ? Math.max(0, Math.min(1, v)) : lim(v));
  const b: Base = { linea: p.linea, presion: p.presion, ataque: p.ataque, compacidad: p.compacidad, marcaje: p.marcaje, transicion: p.transicion };
  if (extra) for (const k of ['linea', 'presion', 'ataque', 'compacidad', 'marcaje', 'transicion'] as const) if (extra[k] !== undefined) b[k] = fijar(k, extra[k]!);
  const r = derivar(b);
  // Ajustes sueltos de directo/riesgo/anchura (pruebas y compatibilidad) pisan lo derivado
  if (extra) for (const k of ['directo', 'riesgo', 'anchura'] as const) if (extra[k] !== undefined) r[k] = fijar(k, extra[k]!);
  return r;
}
