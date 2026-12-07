import { NOMBRES_STATS, type Jugador, type NombreStat } from './tipos';

// Un badge suma (o resta) puntos a stats del jugador. Todos tienen 3 niveles que suman siempre lo mismo: plata 8, oro 13, platino 20 (ninguno resta stats).
// Formas: A5+B3 / A8+B5 / A10+B5+C5, o una sola stat A8 / A13 / A15+B5.
// Un jugador tiene cada badge una sola vez, en un único nivel. Se guarda como "id:nivel" (ej. 'electrico:oro') en Jugador.badges.
// El bonus se suma a la stat base: un jugador de 95 con "Eléctrico" oro (+12) rinde como 107 (tope 120).
// Los modificadores sobre stats que el jugador no tiene (ej. remate en un arquero) se ignoran.
export type NivelBadge = 'plata' | 'oro' | 'platino';
export const NIVELES_BADGE: NivelBadge[] = ['plata', 'oro', 'platino'];
export type ModsBadge = Partial<Record<NombreStat, number>>;

// Qué tiene que lograr el jugador para ganar cada nivel (umbrales acumulados de plata, oro y platino). Valores provisorios: se calibran con el simulador.
export interface ObjetivoBadge {
  texto: string;
  umbrales: [number, number, number];
  contadorNuevo?: boolean; // el motor todavía no registra ese dato
}

export interface Badge {
  id: string;
  nombre: string;
  descripcion: string;
  objetivo: ObjetivoBadge;
  niveles: Partial<Record<NivelBadge, ModsBadge>>; // los niveles que existen y lo que suma cada uno
  flag?: 'piernaCambiada'; // efectos que no son de stats (ver carrilPieDe en engine/espacial/mundo.ts); valen en cualquier nivel
}

export const TOPE_STAT = 120;

export const BADGES: Badge[] = [
  { id: 'tresDedos', nombre: 'Especialista en tiro 3 dedos', descripcion: 'Pega de afuera con comba y precisión.', objetivo: { texto: 'Remates de lejos (más de 20 m)', umbrales: [30, 100, 250] }, niveles: {
    plata: { tiroLargo: 5, tecnica: 3 },
    oro: { tiroLargo: 8, tecnica: 5 },
    platino: { tiroLargo: 10, tecnica: 5, remate: 5 },
  } },
  { id: 'firuletero', nombre: 'Firuletero', descripcion: 'Gambetea hasta a su sombra.', objetivo: { texto: 'Conducciones', umbrales: [100, 300, 600] }, niveles: {
    plata: { gambeta: 5, agilidad: 3 },
    oro: { gambeta: 8, agilidad: 5 },
    platino: { gambeta: 10, agilidad: 5, control: 5 },
  } },
  { id: 'optimistaGol', nombre: 'Optimista del gol', descripcion: 'Lo intenta de cabeza y de donde sea.', objetivo: { texto: 'Remates', umbrales: [60, 180, 350] }, niveles: {
    plata: { remate: 5, cabezazo: 3 },
    oro: { remate: 8, cabezazo: 5 },
    platino: { remate: 10, cabezazo: 5, posicionamiento: 5 },
  } },
  { id: 'electrico', nombre: 'Eléctrico', descripcion: 'Una moto.', objetivo: { texto: 'Sprints de más de 25 m', umbrales: [30, 100, 250], contadorNuevo: true }, niveles: {
    plata: { velocidad: 8 },
    oro: { velocidad: 13 },
    platino: { velocidad: 15, agilidad: 5 },
  } },
  { id: 'pulmon', nombre: 'Pulmón', descripcion: 'No se cansa nunca.', objetivo: { texto: 'Partidos completos (90′)', umbrales: [15, 40, 70], contadorNuevo: true }, niveles: {
    plata: { resistencia: 8 },
    oro: { resistencia: 13 },
    platino: { resistencia: 15, garra: 5 },
  } },
  { id: 'muralla', nombre: 'Muralla', descripcion: 'Por acá no se pasa.', objetivo: { texto: 'Vallas invictas jugando de defensor', umbrales: [5, 15, 30] }, niveles: {
    plata: { marcaje: 5, barrida: 3 },
    oro: { marcaje: 8, barrida: 5 },
    platino: { marcaje: 10, barrida: 5, anticipacion: 5 },
  } },
  { id: 'cerebro', nombre: 'Cerebro', descripcion: 'Ve el pase antes que nadie.', objetivo: { texto: 'Pases verticales (más de 15 m)', umbrales: [60, 200, 450] }, niveles: {
    plata: { paseCorto: 5, inteligencia: 3 },
    oro: { paseCorto: 8, inteligencia: 5 },
    platino: { paseCorto: 10, inteligencia: 5, paseLargo: 5 },
  } },
  { id: 'garraCharrua', nombre: 'Guerrero', descripcion: 'Pelea todas, aunque sean perdidas.', objetivo: { texto: 'Duelos ganados (entradas)', umbrales: [40, 120, 250] }, niveles: {
    plata: { garra: 5, fuerza: 3 },
    oro: { garra: 8, fuerza: 5 },
    platino: { garra: 10, fuerza: 5, resistencia: 5 },
  } },
  { id: 'relojSuizo', nombre: 'Relojito', descripcion: 'Siempre está donde tiene que estar.', objetivo: { texto: 'Partidos con 90% o más de pases acertados (mín. 25 pases)', umbrales: [5, 15, 30] }, niveles: {
    plata: { posicionamiento: 5, anticipacion: 3 },
    oro: { posicionamiento: 8, anticipacion: 5 },
    platino: { posicionamiento: 10, anticipacion: 5, inteligencia: 5 },
  } },
  { id: 'iman', nombre: 'Imán', descripcion: 'La pelota se le pega al pie.', objetivo: { texto: 'Partidos con 3 pérdidas o menos (mín. 25 pases)', umbrales: [5, 15, 30] }, niveles: {
    plata: { control: 5, tecnica: 3 },
    oro: { control: 8, tecnica: 5 },
    platino: { control: 10, tecnica: 5, gambeta: 5 },
  } },
  { id: 'torre', nombre: 'Torre', descripcion: 'Gana todo lo que cae del cielo.', objetivo: { texto: 'Duelos aéreos ganados', umbrales: [25, 80, 180], contadorNuevo: true }, niveles: {
    plata: { salto: 5, cabezazo: 3 },
    oro: { salto: 8, cabezazo: 5 },
    platino: { salto: 10, cabezazo: 5, fuerza: 5 },
  } },
  { id: 'killer', nombre: 'Killer', descripcion: 'Aparece cuando el partido quema.', objetivo: { texto: 'Goles que desempatan o en los últimos 15′', umbrales: [3, 10, 20], contadorNuevo: true }, niveles: {
    plata: { aura: 5, remate: 3 },
    oro: { aura: 8, remate: 5 },
    platino: { aura: 10, remate: 5, anticipacion: 5 },
  } },
  { id: 'toro', nombre: 'Toro', descripcion: 'Potencia pura.', objetivo: { texto: 'Partidos con 6 o más duelos ganados', umbrales: [5, 15, 30] }, niveles: {
    plata: { fuerza: 8 },
    oro: { fuerza: 13 },
    platino: { fuerza: 15, garra: 5 },
  } },
  { id: 'piernaCambiada', nombre: 'Pierna cambiada', descripcion: 'Rinde mejor por la banda contraria a su pierna hábil (zurdo por derecha, diestro por izquierda).', objetivo: { texto: 'Partidos por la banda contraria a su pierna', umbrales: [10, 30, 50], contadorNuevo: true }, niveles: {
    plata: { gambeta: 5, tecnica: 3 },
    oro: { gambeta: 8, tecnica: 5 },
    platino: { gambeta: 10, tecnica: 5, velocidad: 5 },
  }, flag: 'piernaCambiada' },
  { id: 'todoterreno', nombre: 'Todoterreno', descripcion: 'Rinde en cualquier lado de la cancha y no se cansa.', objetivo: { texto: 'Partidos en puestos distintos al propio', umbrales: [10, 30, 50], contadorNuevo: true }, niveles: {
    plata: { resistencia: 5, agilidad: 3 },
    oro: { resistencia: 8, agilidad: 5 },
    platino: { resistencia: 10, agilidad: 5, control: 5 },
  } },
  { id: 'lanzador', nombre: 'Lanzador', descripcion: 'Cambia el juego con un pase de 50 metros.', objetivo: { texto: 'Pases largos', umbrales: [40, 120, 250] }, niveles: {
    plata: { paseLargo: 5, tecnica: 3 },
    oro: { paseLargo: 8, tecnica: 5 },
    platino: { paseLargo: 10, tecnica: 5, paseCorto: 5 },
  } },
  { id: 'gacela', nombre: 'Gacela', descripcion: 'Rápido y escurridizo, no hay quien lo agarre.', objetivo: { texto: 'Partidos con 6 o más conducciones', umbrales: [5, 15, 30] }, niveles: {
    plata: { agilidad: 5, velocidad: 3 },
    oro: { agilidad: 8, velocidad: 5 },
    platino: { agilidad: 10, velocidad: 5, gambeta: 5 },
  } },
  { id: 'capitan', nombre: 'Capitán', descripcion: 'Lidera, ordena y contagia a todo el equipo.', objetivo: { texto: 'Partidos como capitán', umbrales: [10, 30, 50], contadorNuevo: true }, niveles: {
    plata: { aura: 8 },
    oro: { aura: 13 },
    platino: { aura: 15, inteligencia: 5 },
  } },
  { id: 'perroPresa', nombre: 'Perro de presa', descripcion: 'Se le pega al rival y no lo suelta.', objetivo: { texto: 'Recuperaciones', umbrales: [80, 250, 500] }, niveles: {
    plata: { marcaje: 5, garra: 3 },
    oro: { marcaje: 8, garra: 5 },
    platino: { marcaje: 10, garra: 5, fuerza: 5 },
  } },
  { id: 'aspiradora', nombre: 'Aspiradora', descripcion: 'Corta todo lo que pasa por su zona.', objetivo: { texto: 'Partidos con 8 o más recuperaciones', umbrales: [5, 15, 30] }, niveles: {
    plata: { barrida: 5, anticipacion: 3 },
    oro: { barrida: 8, anticipacion: 5 },
    platino: { barrida: 10, anticipacion: 5, marcaje: 5 },
  } },
  { id: 'mago', nombre: 'Mago', descripcion: 'Con la pelota en los pies hace magia.', objetivo: { texto: 'Goles + asistencias', umbrales: [10, 30, 60], contadorNuevo: true }, niveles: {
    plata: { tecnica: 5, gambeta: 3 },
    oro: { tecnica: 8, gambeta: 5 },
    platino: { tecnica: 10, gambeta: 5, control: 5 },
  } },
  { id: 'sangreFria', nombre: 'Sangre fría', descripcion: 'Define con la cabeza fría, sin apuro.', objetivo: { texto: 'Penales convertidos', umbrales: [2, 6, 12], contadorNuevo: true }, niveles: {
    plata: { remate: 5, inteligencia: 3 },
    oro: { remate: 8, inteligencia: 5 },
    platino: { remate: 10, inteligencia: 5, aura: 5 },
  } },
  { id: 'pelotaParada', nombre: 'Maestro de pelota parada', descripcion: 'Tiros libres y córners con veneno.', objetivo: { texto: 'Goles o asistencias de pelota parada', umbrales: [2, 6, 12], contadorNuevo: true }, niveles: {
    plata: { tiroLargo: 5, paseLargo: 3 },
    oro: { tiroLargo: 8, paseLargo: 5 },
    platino: { tiroLargo: 10, paseLargo: 5, tecnica: 5 },
  } },
  { id: 'corazon', nombre: 'Corazón', descripcion: 'Deja todo en la cancha, de principio a fin.', objetivo: { texto: 'Partidos con la camiseta del club', umbrales: [30, 80, 150], contadorNuevo: true }, niveles: {
    plata: { garra: 5, resistencia: 3 },
    oro: { garra: 8, resistencia: 5 },
    platino: { garra: 10, resistencia: 5, aura: 5 },
  } },
  { id: 'metronomo', nombre: 'Metrónomo', descripcion: 'Marca el ritmo con pases simples y seguros.', objetivo: { texto: 'Pases acertados', umbrales: [300, 900, 2000] }, niveles: {
    plata: { paseCorto: 5, control: 3 },
    oro: { paseCorto: 8, control: 5 },
    platino: { paseCorto: 10, control: 5, posicionamiento: 5 },
  } },
  { id: 'roble', nombre: 'Tanque', descripcion: 'Fuerte como pocos y aguanta todo el partido.', objetivo: { texto: 'Faltas recibidas', umbrales: [40, 120, 250], contadorNuevo: true }, niveles: {
    plata: { fuerza: 5, resistencia: 3 },
    oro: { fuerza: 8, resistencia: 5 },
    platino: { fuerza: 10, resistencia: 5, salto: 5 },
  } },
  { id: 'gato', nombre: 'Gato', descripcion: 'Reflejos y estirada de otro planeta.', objetivo: { texto: 'Atajadas', umbrales: [30, 100, 250], contadorNuevo: true }, niveles: {
    plata: { reflejos: 5, atajada: 3 },
    oro: { reflejos: 8, atajada: 5 },
    platino: { reflejos: 10, atajada: 5, comando: 5 },
  } },
  { id: 'centrador', nombre: 'Centrador', descripcion: 'Pone la pelota en la cabeza del nueve.', objetivo: { texto: 'Centros', umbrales: [30, 90, 200] }, niveles: {
    plata: { paseLargo: 5, tecnica: 3 },
    oro: { paseLargo: 8, tecnica: 5 },
    platino: { paseLargo: 10, tecnica: 5, velocidad: 5 },
  } },
  { id: 'pivote', nombre: 'Pivote', descripcion: 'Aguanta la pelota de espaldas y juega para los demás.', objetivo: { texto: 'Pases por arriba recibidos', umbrales: [150, 450, 900] }, niveles: {
    plata: { fuerza: 5, control: 3 },
    oro: { fuerza: 8, control: 5 },
    platino: { fuerza: 10, control: 5, garra: 5 },
  } },
  { id: 'supersub', nombre: 'Supersub', descripcion: 'Entra desde el banco y cambia el partido.', objetivo: { texto: 'Goles o asistencias entrando desde el banco', umbrales: [2, 6, 12], contadorNuevo: true }, niveles: {
    plata: { aura: 5, remate: 3 },
    oro: { aura: 8, remate: 5 },
    platino: { aura: 10, remate: 5, velocidad: 5 },
  } },
  { id: 'figura', nombre: 'Figura', descripcion: 'Cuando juega él, el partido tiene dueño.', objetivo: { texto: 'Veces elegido figura del partido', umbrales: [5, 15, 30], contadorNuevo: true }, niveles: {
    plata: { aura: 5, tecnica: 3 },
    oro: { aura: 8, tecnica: 5 },
    platino: { aura: 10, tecnica: 5, inteligencia: 5 },
  } },
  { id: 'ganador', nombre: 'Ganador', descripcion: 'Donde está él, el equipo termina ganando.', objetivo: { texto: 'Partidos ganados', umbrales: [15, 40, 80] }, niveles: {
    plata: { garra: 5, aura: 3 },
    oro: { garra: 8, aura: 5 },
    platino: { garra: 10, aura: 5, inteligencia: 5 },
  } },
  { id: 'bloqueador', nombre: 'Bloqueador', descripcion: 'Se tira a bloquear todo lo que va al arco.', objetivo: { texto: 'Remates bloqueados', umbrales: [15, 50, 120], contadorNuevo: true }, niveles: {
    plata: { barrida: 5, fuerza: 3 },
    oro: { barrida: 8, fuerza: 5 },
    platino: { barrida: 10, fuerza: 5, anticipacion: 5 },
  } },
  { id: 'matadorContra', nombre: 'Matador de contra', descripcion: 'Letal cuando el rival queda mal parado.', objetivo: { texto: 'Goles de contraataque', umbrales: [3, 10, 25], contadorNuevo: true }, niveles: {
    plata: { velocidad: 5, remate: 3 },
    oro: { velocidad: 8, remate: 5 },
    platino: { velocidad: 10, remate: 5, anticipacion: 5 },
  } },
  { id: 'estratega', nombre: 'Estratega', descripcion: 'Lee el partido y manda a todos a su lugar.', objetivo: { texto: 'Pases que terminan en remate', umbrales: [20, 60, 150], contadorNuevo: true }, niveles: {
    plata: { inteligencia: 5, posicionamiento: 3 },
    oro: { inteligencia: 8, posicionamiento: 5 },
    platino: { inteligencia: 10, posicionamiento: 5, paseLargo: 5 },
  } },
  { id: 'cabeceador', nombre: 'Cabeceador', descripcion: 'Todo centro es una ocasión de gol.', objetivo: { texto: 'Goles de cabeza', umbrales: [3, 10, 25], contadorNuevo: true }, niveles: {
    plata: { cabezazo: 5, salto: 3 },
    oro: { cabezazo: 8, salto: 5 },
    platino: { cabezazo: 10, salto: 5, posicionamiento: 5 },
  } },
  { id: 'gigante', nombre: 'Gigante', descripcion: 'Domina el juego aéreo en las dos áreas.', objetivo: { texto: 'Despejes de cabeza', umbrales: [30, 100, 250], contadorNuevo: true }, niveles: {
    plata: { salto: 5, anticipacion: 3 },
    oro: { salto: 8, anticipacion: 5 },
    platino: { salto: 10, anticipacion: 5, fuerza: 5 },
  } },
  { id: 'canonero', nombre: 'Cañonero', descripcion: 'Un zapatazo de afuera y es gol.', objetivo: { texto: 'Goles de fuera del área', umbrales: [3, 10, 25], contadorNuevo: true }, niveles: {
    plata: { tiroLargo: 5, fuerza: 3 },
    oro: { tiroLargo: 8, fuerza: 5 },
    platino: { tiroLargo: 10, fuerza: 5, remate: 5 },
  } },
  { id: 'cortador', nombre: 'Cortador', descripcion: 'Le interrumpe el pase a cualquiera.', objetivo: { texto: 'Pases rivales interceptados', umbrales: [40, 120, 300], contadorNuevo: true }, niveles: {
    plata: { marcaje: 8 },
    oro: { marcaje: 13 },
    platino: { marcaje: 15, anticipacion: 5 },
  } },
  { id: 'cintura', nombre: 'Escurridizo', descripcion: 'Se mueve entre los rivales como si no estuvieran.', objetivo: { texto: 'Regates exitosos', umbrales: [20, 60, 150], contadorNuevo: true }, niveles: {
    plata: { agilidad: 5, gambeta: 3 },
    oro: { agilidad: 8, gambeta: 5 },
    platino: { agilidad: 10, gambeta: 5, control: 5 },
  } },
  { id: 'potrero', nombre: 'Jugador de potrero', descripcion: 'Crecido en la calle: pica, gambetea y no se achica.', objetivo: { texto: 'Partidos con 4 o más duelos ganados y 3 o más regates', umbrales: [5, 15, 30], contadorNuevo: true }, niveles: {
    plata: { garra: 5, gambeta: 3 },
    oro: { garra: 8, gambeta: 5 },
    platino: { garra: 10, gambeta: 5, aura: 5 },
  } },
  { id: 'pulpo', nombre: 'Pulpo', descripcion: 'Está en todas las jugadas y toca todas las pelotas.', objetivo: { texto: 'Jugadas de gol en las que participó', umbrales: [30, 90, 200], contadorNuevo: true }, niveles: {
    plata: { inteligencia: 5, tecnica: 3 },
    oro: { inteligencia: 8, tecnica: 5 },
    platino: { inteligencia: 10, tecnica: 5, aura: 5 },
  } },
  // Arqueros
  { id: 'atajaPenales', nombre: 'Atajapenales', descripcion: 'Los penales le tienen miedo.', objetivo: { texto: 'Penales atajados', umbrales: [1, 3, 6], contadorNuevo: true }, niveles: {
    plata: { atajapenales: 8 },
    oro: { atajapenales: 13 },
    platino: { atajapenales: 15, atajada: 5 },
  } },
  { id: 'duenoArea', nombre: 'Dueño del área', descripcion: 'Sale, corta y ordena.', objetivo: { texto: 'Centros cortados', umbrales: [20, 60, 150], contadorNuevo: true }, niveles: {
    plata: { corteCentros: 5, comando: 3 },
    oro: { corteCentros: 8, comando: 5 },
    platino: { corteCentros: 10, comando: 5, salto: 5 },
  } },
  { id: 'achicador', nombre: 'Achicador', descripcion: 'Sale justo y le cierra el ángulo al delantero.', objetivo: { texto: 'Mano a mano ganados', umbrales: [5, 15, 35], contadorNuevo: true }, niveles: {
    plata: { achique: 5, anticipacion: 3 },
    oro: { achique: 8, anticipacion: 5 },
    platino: { achique: 10, anticipacion: 5, reflejos: 5 },
  } },
  { id: 'arqueroLibero', nombre: 'Arquero líbero', descripcion: 'Juega con los pies como un jugador más.', objetivo: { texto: 'Pases acertados del arquero', umbrales: [100, 300, 700] }, niveles: {
    plata: { juegoConPies: 5, posicionamiento: 3 },
    oro: { juegoConPies: 8, posicionamiento: 5 },
    platino: { juegoConPies: 10, posicionamiento: 5, comando: 5 },
  } },
  { id: 'volador', nombre: 'Volador', descripcion: 'Llega a cualquier ángulo, por arriba o por abajo.', objetivo: { texto: 'Atajadas de tiros muy peligrosos', umbrales: [5, 15, 35], contadorNuevo: true }, niveles: {
    plata: { atajada: 5, agilidad: 3 },
    oro: { atajada: 8, agilidad: 5 },
    platino: { atajada: 10, agilidad: 5, salto: 5 },
  } },
  { id: 'imbatible', nombre: 'Imbatible', descripcion: 'Transmite calma y no lo vencen.', objetivo: { texto: 'Partidos sin recibir goles', umbrales: [5, 15, 30] }, niveles: {
    plata: { comando: 5, posicionamiento: 3 },
    oro: { comando: 8, posicionamiento: 5 },
    platino: { comando: 10, posicionamiento: 5, inteligencia: 5 },
  } },
  { id: 'pantera', nombre: 'Pantera', descripcion: 'Se estira donde nadie llega.', objetivo: { texto: 'Atajadas de tiros a quemarropa', umbrales: [10, 30, 70], contadorNuevo: true }, niveles: {
    plata: { reflejos: 8 },
    oro: { reflejos: 13 },
    platino: { reflejos: 15, agilidad: 5 },
  } },
  { id: 'manosSeguras', nombre: 'Manos seguras', descripcion: 'Todo lo que ataja, lo retiene.', objetivo: { texto: 'Balones retenidos sin dar rebote', umbrales: [25, 80, 200], contadorNuevo: true }, niveles: {
    plata: { atajada: 8 },
    oro: { atajada: 13 },
    platino: { atajada: 15, comando: 5 },
  } },
  { id: 'torreArco', nombre: 'Torre del arco', descripcion: 'Los centros no pasan por su área.', objetivo: { texto: 'Partidos sin recibir goles de centro', umbrales: [5, 15, 30], contadorNuevo: true }, niveles: {
    plata: { corteCentros: 5, salto: 3 },
    oro: { corteCentros: 8, salto: 5 },
    platino: { corteCentros: 10, salto: 5, fuerza: 5 },
  } },
  { id: 'comandante', nombre: 'Comandante', descripcion: 'Ordena la defensa a los gritos.', objetivo: { texto: 'Partidos como arquero titular', umbrales: [30, 80, 150], contadorNuevo: true }, niveles: {
    plata: { comando: 5, aura: 3 },
    oro: { comando: 8, aura: 5 },
    platino: { comando: 10, aura: 5, garra: 5 },
  } },
];

export const buscarBadge = (id: string): Badge | undefined => BADGES.find((b) => b.id === id);

export const claveBadge = (id: string, nivel: NivelBadge): string => `${id}:${nivel}`;
export const idDeBadge = (clave: string): string => clave.split(':')[0];
export const tieneBadge = (badges: string[] | undefined, id: string): boolean => (badges ?? []).some((c) => idDeBadge(c) === id);

export interface BadgeJugador {
  badge: Badge;
  nivel: NivelBadge;
  mods: ModsBadge;
}

// Interpreta "id:nivel". Si no trae nivel (datos viejos) o el nivel no existe, usa el más bajo que tenga el badge.
export function leerBadge(clave: string): BadgeJugador | undefined {
  const [id, nivelTxt] = clave.split(':');
  const badge = buscarBadge(id);
  if (!badge) return undefined;
  const nivel = NIVELES_BADGE.find((n) => n === nivelTxt && badge.niveles[n]) ?? NIVELES_BADGE.find((n) => badge.niveles[n]);
  if (!nivel) return undefined;
  return { badge, nivel, mods: badge.niveles[nivel] as ModsBadge };
}

// Bonus total de un jugador por stat (solo las que realmente tiene).
export function bonusBadges(j: Pick<Jugador, NombreStat> & { badges?: string[] }): Partial<Record<NombreStat, number>> {
  const out: Partial<Record<NombreStat, number>> = {};
  const vistos = new Set<string>();
  for (const clave of j.badges ?? []) {
    const b = leerBadge(clave);
    if (!b || vistos.has(b.badge.id)) continue;
    vistos.add(b.badge.id);
    for (const [s, v] of Object.entries(b.mods) as [NombreStat, number][]) {
      if (j[s] > 0) out[s] = (out[s] ?? 0) + v;
    }
  }
  return out;
}

// Copia del jugador con las stats efectivas (base + badges). Sin badges devuelve el mismo objeto.
export function aplicarBadges<T extends Pick<Jugador, NombreStat> & { badges?: string[] }>(j: T): T {
  if (!j.badges || j.badges.length === 0) return j;
  const bonus = bonusBadges(j);
  const c = { ...j };
  for (const s of NOMBRES_STATS) if (bonus[s]) c[s] = Math.min(TOPE_STAT, Math.max(1, j[s] + (bonus[s] as number))) as T[NombreStat];
  return c;
}
