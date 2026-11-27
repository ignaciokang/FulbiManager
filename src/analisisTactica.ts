import { posicionDeFila, type Celda } from './formaciones';
import type { Instrucciones } from '../engine/espacial/estilos';
import type { Jugador } from '../engine/tipos';

// Pequeño análisis de una formación y de las instrucciones de equipo.
// Es una función pura: sirve para aconsejar al DT sobre su propia táctica ('propio') y, más adelante,
// para que el asistente describa a un rival scouteado ('rival').
export type Nivel = 'alerta' | 'aviso' | 'info' | 'ok';
export interface Consejo {
  nivel: Nivel;
  texto: string;
}

type Persp = 'propio' | 'rival';

const ANCHO_COLS = 9;
const CENTRO = 4;

const dist2 = (a: Celda, b: Celda) => Math.max(Math.abs(a.fila - b.fila), Math.abs(a.col - b.col));

// Frase en segunda persona (propio) o en tercera (rival)
const f = (p: Persp, propio: string, rival: string) => (p === 'propio' ? propio : rival);

function enCampo(celdas: Celda[]): Celda[] {
  // el arquero es la celda de la fila más baja (fila 7)
  return celdas.filter((c) => posicionDeFila(c.fila) !== 'POR');
}

function lineas(celdas: Celda[]) {
  const campo = enCampo(celdas);
  const def = campo.filter((c) => posicionDeFila(c.fila) === 'DEF');
  const med = campo.filter((c) => posicionDeFila(c.fila) === 'MED');
  const del = campo.filter((c) => posicionDeFila(c.fila) === 'DEL');
  return { campo, def, med, del };
}

const rango = (cs: Celda[]) => (cs.length ? Math.max(...cs.map((c) => c.col)) - Math.min(...cs.map((c) => c.col)) : 0);


// ---- Cobertura por zonas: 3 carriles x 3 bandas. Cada jugador cubre las zonas cercanas (campana gaussiana). ----
const CARRIL_COLS = [1, 4, 7];
const BANDA_FILAS = [1, 3.5, 6];
const BANDAS = ['ataque', 'mediocampo', 'defensa'] as const;
const LADOS = ['izquierda', 'centro', 'derecha'] as const;
// Cobertura típica de las formaciones habituales: sirve de referencia (1 = normal)
const REFERENCIA = [
  [2.2, 3.3, 2.2],
  [3.0, 4.3, 3.0],
  [2.6, 3.7, 2.6],
];

export function cobertura(celdas: Celda[]): number[][] {
  const campo = enCampo(celdas);
  return BANDA_FILAS.map((zr, b) =>
    CARRIL_COLS.map((zc, l) => {
      const v = campo.reduce((t, p) => {
        const dx = (p.col - zc) / 3;
        const dy = (p.fila - zr) / 2.5;
        return t + Math.exp(-(dx * dx + dy * dy) / (2 * 0.8 * 0.8));
      }, 0);
      return v / REFERENCIA[b][l];
    }),
  );
}

function nombreZona(b: number, l: number): string {
  const sujeto = l === 1 ? 'El centro' : `La banda ${LADOS[l]}`;
  const donde = b === 0 ? 'del ataque' : b === 1 ? 'del mediocampo' : 'de la defensa';
  return `${sujeto} ${donde}`;
}

// Las zonas peor cubiertas (máximo 2) con su gravedad
function zonasDebiles(celdas: Celda[]): { b: number; l: number; r: number }[] {
  const cob = cobertura(celdas);
  const lista: { b: number; l: number; r: number }[] = [];
  cob.forEach((fila, b) => fila.forEach((r, l) => { if (b >= 1 && r < 0.85) lista.push({ b, l, r }); })); // solo mediocampo y defensa: tener pocos arriba es normal
  return lista.sort((x, y) => x.r - y.r).slice(0, 2);
}

export function analizarTactica(celdas: Celda[], ins: Instrucciones, persp: Persp = 'propio'): Consejo[] {
  const out: Consejo[] = [];
  const add = (nivel: Nivel, texto: string) => out.push({ nivel, texto });
  const { campo, def, med, del } = lineas(celdas);

  // ---- Estructura por líneas ----
  if (def.length === 0) add('alerta', f(persp, 'No tenés defensores: cualquier pelota larga deja a tu arquero solo.', 'No pone defensores: es muy vulnerable a la pelota larga.'));
  else if (def.length === 1) add('alerta', f(persp, 'Un solo defensor es muy poco: el rival tendrá varios atacantes contra uno y el arquero queda expuesto.', 'Deja un solo defensor: en cada ataque rival queda uno contra varios.'));
  else if (def.length === 2) add('aviso', f(persp, 'Con 2 defensores la defensa queda frágil ante delanteros que se mueven; tendrá que ayudar el mediocampo.', 'Defiende con solo 2 hombres atrás: es frágil ante delanteros que se mueven.'));
  if (med.length === 0) add('alerta', f(persp, 'Sin mediocampistas, tu equipo queda partido en dos y el rival circula la pelota libremente por el medio.', 'No usa mediocampistas: el equipo queda partido y el medio es suyo para el rival.'));
  else if (med.length === 1) add('aviso', f(persp, 'Un solo mediocampista: te van a superar en el centro del campo.', 'Un solo mediocampista: se lo puede superar en el centro.'));
  if (del.length === 0) add('aviso', f(persp, 'Sin delanteros no tenés a quién buscar en el área; te va a costar convertir.', 'No tiene delanteros: le cuesta pisar el área rival.'));
  else if (del.length >= 6) add('alerta', f(persp, `${del.length} delanteros dejan casi sin respaldo a la defensa: vas a recibir muchas ocasiones.`, `Juega con ${del.length} delanteros: casi sin respaldo atrás, se expone muchísimo.`));
  else if (del.length >= 4) add('aviso', f(persp, `${del.length} delanteros desbalancean el equipo hacia el ataque; cuidá la espalda.`, `Muy ofensivo, con ${del.length} delanteros: deja espacios atrás.`));

  // ---- Lados ----
  const izq = campo.filter((c) => c.col < CENTRO).length;
  const der = campo.filter((c) => c.col > CENTRO).length;
  const dif = Math.abs(izq - der);
  if (campo.length > 0) {
    const ladoVacio = izq < der ? 'izquierdo' : 'derecho';
    if (dif >= 5) add('alerta', f(persp, `El costado ${ladoVacio} queda casi vacío: el rival lo va a explotar con pelotas largas y cambios de frente.`, `Deja el costado ${ladoVacio} casi vacío: se lo puede atacar por ahí.`));
    else if (dif >= 3) add('aviso', f(persp, `Hay muchos más jugadores a un lado que al otro; el costado ${ladoVacio} está desprotegido.`, `Está cargado a un costado: el ${ladoVacio} queda desprotegido.`));
  }

  // ---- Anchura ----
  const exteriores = campo.filter((c) => c.col <= 1 || c.col >= ANCHO_COLS - 2).length;
  const span = rango(campo);
  const mediaCol = campo.length ? campo.reduce((t, c) => t + c.col, 0) / campo.length : CENTRO;
  if (campo.length >= 6 && span <= 3 && mediaCol >= 3 && mediaCol <= 5) add('alerta', f(persp, 'Tus jugadores están todos muy pegados al centro: el rival juega por los costados sin que nadie lo marque.', 'Todo el equipo se junta en el centro: deja libres las bandas.'));
  else if (campo.length >= 6 && exteriores === 0) add('aviso', f(persp, 'Nadie ocupa las bandas: el rival puede abrir el juego y atacar por afuera.', 'Nadie juega por las bandas: es un equipo muy cerrado, vulnerable por afuera.'));

  // ---- Jugadores pegados ----
  let pares = 0;
  const ejemplos: string[] = [];
  for (let i = 0; i < campo.length; i++) {
    for (let j = i + 1; j < campo.length; j++) {
      if (dist2(campo[i], campo[j]) <= 1) {
        pares++;
        if (ejemplos.length < 2) ejemplos.push(`(${campo[i].fila},${campo[i].col}) y (${campo[j].fila},${campo[j].col})`);
      }
    }
  }
  if (pares >= 6) add('alerta', f(persp, 'Demasiados jugadores amontonados en la misma zona: se pisan, se tapan los pases y dejan el resto de la cancha libre.', 'Amontona a sus jugadores en una zona: se pisan entre sí y dejan el resto libre.'));
  else if (pares >= 2) add('aviso', f(persp, 'Hay jugadores muy pegados entre sí: se van a estorbar y cubren el mismo espacio.', 'Tiene jugadores muy juntos que cubren el mismo espacio.'));
  else if (pares === 1) add('info', f(persp, 'Dos de tus jugadores están muy pegados; si no es a propósito, separalos para cubrir más cancha.', 'Dos de sus jugadores están muy juntos.'));

  // ---- Huecos entre líneas ----
  const filas = [...new Set(campo.map((c) => c.fila))].sort((a, b) => a - b);
  for (let i = 1; i < filas.length; i++) {
    if (filas[i] - filas[i - 1] >= 4) {
      add('aviso', f(persp, 'Hay un hueco grande entre dos de tus líneas: el rival recibirá libre en ese espacio.', 'Hay un hueco grande entre dos de sus líneas: se puede recibir libre ahí.'));
      break;
    }
  }

  // ---- Cobertura de la cancha ----
  let hayZonaDebil = false;
  if (campo.length >= 8) {
    for (const z of zonasDebiles(celdas)) {
      hayZonaDebil = true;
      const nom = nombreZona(z.b, z.l);
      const a = z.l === 1 ? 'o' : 'a'; // concordancia: el centro / la banda
      if (z.r < 0.45) add('alerta', `${nom} queda casi sin cubrir.`);
      else if (z.r < 0.7) add('aviso', `${nom} está poco cubiert${a}.`);
      else add('info', `${nom} está un poco desprotegid${a}${persp === 'propio' && z.b === 1 && z.l === 1 ? '; el rival tendrá más espacio para recibir ahí' : ''}.`);
    }
  }

  // ---- Instrucciones de equipo ----
  if (ins.linea >= 0.6 && def.length <= 3) add('aviso', f(persp, 'Línea defensiva muy alta con pocos defensores: queda expuesta a pelotas a la espalda.', 'Adelanta mucho su línea con pocos defensores: es vulnerable a pelotas a la espalda.'));
  if (ins.linea >= 0.6 && ins.presion <= -0.3) add('aviso', f(persp, 'Línea alta sin presión deja demasiado espacio entre líneas: el rival va a pasar por el medio.', 'Línea alta pero sin presión: deja mucho espacio entre líneas.'));
  if (ins.presion >= 0.8) add('info', f(persp, 'Presión asfixiante: recuperás arriba pero el equipo se cansa antes y queda mal parado si lo superan.', 'Presiona de forma asfixiante: recupera arriba pero se cansa antes.'));
  if (ins.ataque >= 0.6 && del.length === 0) add('aviso', f(persp, 'Juego directo sin delanteros: los pelotazos no tienen a quién buscar.', 'Juega directo sin delanteros: los pelotazos no tienen destino.'));
  if (ins.ataque <= -0.4 && med.length <= 2) add('aviso', f(persp, 'El juego de posesión necesita mediocampistas para tocar y ofrecerse; con tan pocos te va a costar.', 'Intenta jugar por posesión con pocos mediocampistas.'));
  if (ins.compacidad >= 0.6 && span <= 4 && campo.length >= 6) add('aviso', f(persp, 'Compacto y además con la formación cerrada: los costados quedan completamente abiertos.', 'Muy compacto y cerrado: concede los costados.'));
  if (ins.compacidad <= -0.6 && med.length <= 2) add('aviso', f(persp, 'Equipo muy abierto con pocos en el medio: los espacios entre jugadores van a ser enormes.', 'Muy abierto y con poco medio: deja grandes espacios entre jugadores.'));

  // ---- Descripción (útil para scouteo) ----
  const cerradaDef = def.length >= 2 && rango(def) <= 4;
  if (def.length >= 3) add('info', f(persp, `Defensa de ${def.length}${cerradaDef ? ', cerrada' : ', abierta'}.`, `Suele defender con ${def.length} defensores${cerradaDef ? ' cerrados' : ' abiertos'}.`));
  if (campo.length >= 6) {
    const bIzq = campo.filter((c) => c.col <= 1).length;
    const bDer = campo.filter((c) => c.col >= ANCHO_COLS - 2).length;
    if (bIzq + bDer <= 1 && out.every((o) => o.nivel !== 'alerta')) add('info', f(persp, 'Casi no usás las bandas.', 'No busca mucho los extremos.'));
    else if (bIzq >= 2 && bDer >= 2) add('info', f(persp, 'Ocupás bien las dos bandas.', 'Aprovecha mucho las bandas.'));
  }

  if (!hayZonaDebil && out.every((o) => o.nivel === 'info') && campo.length > 0) add('ok', f(persp, 'La formación está equilibrada: no se ven problemas evidentes.', 'Formación equilibrada, sin debilidades evidentes.'));
  const orden: Record<Nivel, number> = { alerta: 0, aviso: 1, info: 2, ok: 3 };
  return out.sort((a, b) => orden[a.nivel] - orden[b.nivel]);
}

// ---------------------------------------------------------------------------------------------
// Coherencia entre el estilo y el plantel (usa las habilidades de los titulares)
// `jugadores` va en el mismo orden que `celdas` (0 = arquero).
const prom = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export function analizarPlantel(jugadores: Jugador[], celdas: Celda[], ins: Instrucciones): Consejo[] {
  const out: Consejo[] = [];
  const add = (nivel: Nivel, texto: string) => out.push({ nivel, texto });
  const de = (pos: 'DEF' | 'MED' | 'DEL') => jugadores.filter((_, i) => i > 0 && celdas[i] && posicionDeFila(celdas[i].fila) === pos);
  const def = de('DEF');
  const med = de('MED');
  const del = de('DEL');
  const campo = jugadores.slice(1);

  if (ins.linea >= 0.4 && def.length > 0 && prom(def.map((j) => j.velocidad)) < 60)
    add('aviso', `Línea defensiva alta, pero tus defensores son lentos (velocidad media ${Math.round(prom(def.map((j) => j.velocidad)))}): les van a ganar a la espalda.`);
  if (ins.ataque <= -0.3 && med.length > 0 && prom(med.map((j) => j.paseCorto)) < 58)
    add('aviso', `Juego de posesión, pero tu medio pasa poco (pase corto medio ${Math.round(prom(med.map((j) => j.paseCorto)))}): vas a perder pelotas al tocar.`);
  if (ins.ataque >= 0.4) {
    if (del.length > 0 && Math.max(...del.map((j) => j.cabezazo)) < 55) add('aviso', 'Juego directo, pero ningún delantero cabecea bien: los pelotazos no tienen buen destino.');
    const pasadores = [...def, ...med];
    if (pasadores.length > 0 && prom(pasadores.map((j) => j.paseLargo)) < 55) add('aviso', 'Juego directo, pero tu defensa y tu medio tienen poco pase largo: los pelotazos van a salir imprecisos.');
  }
  if (ins.presion >= 0.5 && campo.length > 0 && prom(campo.map((j) => j.resistencia)) < 58)
    add('aviso', `Presión alta con un plantel de poca resistencia (media ${Math.round(prom(campo.map((j) => j.resistencia)))}): el equipo se va a apagar en el segundo tiempo.`);
  if (ins.marcaje >= 0.5 && def.length > 0 && prom(def.map((j) => j.garra)) < 55)
    add('aviso', 'Marcaje al hombre, pero a tus defensores les falta garra para pegarse al rival.');

  const fuera = campo.filter((j) => j.posicionNatural && j.posicionNatural !== j.posicion).length;
  if (fuera >= 3) add('aviso', `${fuera} jugadores están fuera de su posición natural: rinden menos.`);
  else if (fuera > 0) add('info', `${fuera} jugador${fuera > 1 ? 'es' : ''} fuera de su posición natural.`);
  const cansados = campo.filter((j) => j.forma < 60).length;
  if (cansados >= 2) add('aviso', `${cansados} titulares llegan con poca forma.`);

  // Pelotas paradas
  const rematadores = [...campo].sort((a, b) => b.remate * 0.6 + b.tecnica * 0.4 - (a.remate * 0.6 + a.tecnica * 0.4));
  if (rematadores[0]) add('info', `Pateador de tiros libres y penales: ${rematadores[0].nombre}.`);
  const cabeceadores = [...campo].sort((a, b) => b.cabezazo + b.salto - (a.cabezazo + a.salto));
  if (cabeceadores[0]) add('info', `Mejor cabeceador para córners: ${cabeceadores[0].nombre}.`);

  const orden: Record<Nivel, number> = { alerta: 0, aviso: 1, info: 2, ok: 3 };
  return out.sort((a, b) => orden[a.nivel] - orden[b.nivel]);
}

// ---------------------------------------------------------------------------------------------
// Comparación entre dos tácticas. Se ubica a B en el mismo sistema de coordenadas que A (A ataca hacia la fila 0):
// la fila y la columna de B se invierten, así su fila 5-6 (defensa) queda en las filas 1-2 de la cancha compartida.
export interface TacticaEquipo {
  celdas: Celda[];
  ins: Instrucciones;
}

type Carril = 'izquierda' | 'centro' | 'derecha';
const CARRILES: Carril[] = ['izquierda', 'centro', 'derecha'];
const carrilDe = (col: number): Carril => (col <= 2 ? 'izquierda' : col <= 5 ? 'centro' : 'derecha');

function ubicar(celdas: Celda[], invertir: boolean) {
  return enCampo(celdas).map((c) => ({ fila: invertir ? 7 - c.fila : c.fila, col: invertir ? 8 - c.col : c.col }));
}

function contar(ps: { fila: number; col: number }[], desde: number, hasta: number, carril?: Carril) {
  return ps.filter((p) => p.fila >= desde && p.fila <= hasta && (!carril || carrilDe(p.col) === carril)).length;
}

export function compararTacticas(a: TacticaEquipo, b: TacticaEquipo): Consejo[] {
  const out: Consejo[] = [];
  const add = (nivel: Nivel, texto: string) => out.push({ nivel, texto });
  const A = ubicar(a.celdas, false);
  const B = ubicar(b.celdas, true);

  // Medio (filas 3-4 de la cancha compartida)
  const mA = contar(A, 3, 4);
  const mB = contar(B, 3, 4);
  if (mB - mA >= 2) add('aviso', `Te superan en el medio: ${mA} contra ${mB}. Te van a ganar la posesión por el centro.`);
  else if (mA - mB >= 2) add('ok', `Tenés superioridad en el medio: ${mA} contra ${mB}.`);

  for (const c of CARRILES) {
    const miAtaque = contar(A, 0, 2, c); // tus atacantes en la zona final
    const suDefensa = contar(B, 0, 2, c); // sus defensores en esa misma zona
    const suAtaque = contar(B, 5, 7, c); // sus atacantes cerca de tu arco
    const miDefensa = contar(A, 5, 7, c); // tus defensores en esa zona
    if (suDefensa === 0 && miAtaque >= 1) add('ok', `El rival no tiene defensores por la ${c === 'centro' ? 'zona central' : c}: ahí podés atacar.`);
    else if (miAtaque - suDefensa >= 2) add('ok', `Tenés ventaja ofensiva por la ${c === 'centro' ? 'zona central' : c} (${miAtaque} contra ${suDefensa}).`);
    if (suAtaque - miDefensa >= 2) add('alerta', `Por tu ${c === 'centro' ? 'zona central' : c} el rival ataca con ${suAtaque} y vos dejás ${miDefensa} atrás: vas a sufrir.`);
  }

  // Zonas poco cubiertas del rival (B ya está invertido a la cancha compartida: su defensa = banda de ataque)
  const cobB = cobertura(b.celdas.map((c) => ({ fila: 7 - c.fila, col: 8 - c.col })));
  const huecos: { b: number; l: number; r: number }[] = [];
  cobB.forEach((fila, bi) => fila.forEach((r, l) => { if (bi < 2 && r < 0.8) huecos.push({ b: bi, l, r }); }));
  huecos.sort((x, y) => x.r - y.r);
  for (const h of huecos.slice(0, 2)) {
   
    add('ok', `El rival cubre poco ${h.l === 1 ? 'el centro' : `la banda ${LADOS[h.l]}`} de su ${h.b === 0 ? 'defensa' : 'mediocampo'}: ${h.l === 1 ? 'jugar por dentro' : 'atacar por ahí'} te conviene.`);
  }

  // Anchura del rival
  const colsB = B.map((p) => p.col);
  if (colsB.length && Math.max(...colsB) - Math.min(...colsB) <= 4) add('info', 'El rival juega cerrado: abrir el juego y usar las bandas te conviene.');

  // Estilos
  if (a.ins.linea >= 0.5 && b.ins.ataque >= 0.5) add('aviso', 'Tu línea alta es vulnerable al juego directo del rival: cuidá la espalda de la defensa.');
  if (a.ins.presion >= 0.5 && b.ins.ataque <= -0.4) add('info', 'Tu presión alta incomoda al juego de posesión del rival: va a perder pelotas en su salida.');
  if (a.ins.ataque <= -0.4 && b.ins.presion >= 0.5) add('aviso', 'El rival presiona alto y tu estilo es de posesión: salí con pases cortos y seguros, o saltá la presión con pelotas largas.');
  if (a.ins.transicion >= 0.6 && b.ins.linea >= 0.5) add('ok', 'La línea alta del rival deja espacio para tu contraataque.');
  if (a.ins.ataque >= 0.5 && b.ins.linea <= -0.3) add('info', 'El rival se repliega: los pelotazos te van a costar, buscá otra forma de llegar.');
  if (b.ins.ataque >= 0.5 && a.ins.linea <= -0.3) add('ok', 'Tu línea baja neutraliza el juego directo del rival.');

  if (out.length === 0) add('ok', 'Las dos formaciones están parejas: no hay una ventaja clara.');
  const orden: Record<Nivel, number> = { alerta: 0, aviso: 1, info: 2, ok: 3 };
  return out.sort((x, y) => orden[x.nivel] - orden[y.nivel]);
}
