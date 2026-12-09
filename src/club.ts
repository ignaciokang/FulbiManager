export type FormaEscudo = 'clasico' | 'moderno' | 'redondeado' | 'cuadrado' | 'hexagono' | 'circular' | 'punta' | 'barroco' | 'arco' | 'pentagono' | 'rombo' | 'ovalo'
  | 'gota' | 'octogono' | 'iberico' | 'biselado' | 'estandarte' | 'ojiva' | 'almenado'
  | 'cumbre' | 'marco' | 'ingles' | 'boca' | 'river' | 'corazon' | 'concavo' | 'chaflan' | 'placa' | 'pancitas' | 'insignia';
export type PatronEscudo =
  | 'liso' | 'mitades' | 'mitadHoriz' | 'franjas' | 'horizontales' | 'faja' | 'diagonal' | 'diagonales' | 'cruz' | 'aspa'
  | 'cuarteles' | 'chevron' | 'jefe' | 'pila' | 'bordura' | 'rombos' | 'circulos' | 'rayos' | 'olas' | 'puntos'
  | 'ajedrez' | 'escamas' | 'estrellado' | 'panal' | 'sierra' | 'cruzNordica' | 'mitadDiagonal' | 'degradado' | 'dobleFaja' | 'bandaCentral' | 'concentricos' | 'bandaInv';
export type SimboloEscudo =
  | 'ninguno' | 'inicial' | 'siglas' | 'estrella' | 'rayo' | 'corona' | 'pelota' | 'luna' | 'sol' | 'corazon' | 'flordelis'
  | 'trebol' | 'ancla' | 'diamante' | 'copa' | 'llama' | 'felino' | 'espadas' | 'castillo' | 'tridente'
  | 'aguila' | 'leon' | 'toro' | 'lobo' | 'buho' | 'tiburon' | 'caballo' | 'calavera' | 'casco' | 'martillos' | 'engranaje' | 'velero'
  | 'montana' | 'palmera' | 'cohete' | 'botin' | 'bandera' | 'cruzMaltesa' | 'ojo' | 'ala' | 'timon' | 'brujula' | 'llave' | 'gaviota' | 'ola' | 'cruz'
  | 'estrella8' | 'estrellaAnillo' | 'aspa' | 'cruzPatada' | 'solRadiante' | 'laurel' | 'hachas' | 'antorcha' | 'espada' | 'lanza'
  | 'aguilaCabeza' | 'grifo' | 'cuervo' | 'dragon' | 'oso' | 'ciervo' | 'zorro' | 'jabali' | 'gallo' | 'carnero' | 'escorpion' | 'bisonte'
  | 'circulo' | 'semicirculo' | 'cuadrado' | 'rombo' | 'triangulo'
  | 'campo' | 'cornerBandera' | 'silbato' | 'cronometro' | 'guantes' | 'zapatilla' | 'piernaAlada' | 'medallaDeporte' | 'medallaEstrella' | 'cintaMedalla' | 'campeon' | 'banderaCuadros' | 'metegol' | 'laureles' | 'escudoAlado' | 'trofeoDiamante' | 'corredor' | 'patadaAlta'
  | 'coronaReal' | 'coronaLaurel' | 'copaLaureles' | 'trofeo' | 'medalla' | 'emblemaAlado' | 'flordelisB' | 'escudoTemplario' | 'espadasCruzadas' | 'espadaAlada' | 'hachaBatalla' | 'cascoVikingo' | 'cascoEspartano' | 'cascoSamurai' | 'cascoEnano' | 'escudoRomano' | 'anclaGrande' | 'timonGrande' | 'galeon' | 'faro' | 'olaGrande' | 'tormenta' | 'rayoDoble' | 'escudoRayo' | 'pelotaGrande' | 'jugador' | 'arquero' | 'podio' | 'yunque' | 'martilloClavos' | 'cascoMinero' | 'petroleo' | 'engranajeGrande' | 'locomotora' | 'cueteVuelo' | 'torreBandera' | 'castilloRuinas' | 'hojaRoble' | 'pino' | 'raices' | 'solRayos' | 'garras' | 'calaveraHuesos' | 'calaveraPirata' | 'banderaNegra' | 'mascaraNinja' | 'mascaraTribal' | 'totem' | 'anubis' | 'ojoHorus';
// Capas de diseño editables (cantidad, grosor, ángulo, posición...)
export type TipoCapa = 'rayas' | 'mitad' | 'cuarteles' | 'cruz' | 'chevron' | 'jefe' | 'pila' | 'bordura' | 'figuras' | 'concentricos' | 'rayos' | 'olas' | 'sierra' | 'degradado' | 'estrellas';
export type FiguraCapa = 'circulos' | 'puntos' | 'rombos' | 'estrellas' | 'cruces' | 'ajedrez' | 'panal' | 'escamas';
export interface CapaEscudo {
  tipo: TipoCapa;
  color: string;
  cantidad?: number;
  grosor?: number;
  angulo?: number;
  posicion?: number;
  escala?: number;
  figura?: FiguraCapa;
}
// Versión 2 del editor: el escudo se divide en zonas y cada zona tiene su propio fondo, diseño, borde y texto
export type DivisionEscudo = 'entero' | 'mitad' | 'tercios' | 'cuarteles' | 'jefe' | 'pila';
export interface ZonaEscudo {
  color: string;
  capas?: CapaEscudo[]; // diseño dentro de la zona (no se sale de ella)
  borde?: number; // grosor del borde interior de la zona, 0 a 6
  colorBorde?: string;
  texto?: string;
  colorTexto?: string;
  tamTexto?: number; // 6 a 22 (por defecto 11)
  dx?: number; // corrimiento del texto, -30 a 30
  dy?: number;
}
export type AdornoEscudo = 'ninguno' | 'laureles' | 'alas' | 'corona' | 'rayos' | 'liston';
export type FuenteTexto = 'moderna' | 'clasica' | 'condensada' | 'impacto' | 'redondeada' | 'maquina' | 'manuscrita' | 'slab' | 'slabClasica' | 'universitaria' | 'romana' | 'bebas' | 'oswald';
export const FUENTES_TEXTO: { valor: FuenteTexto; etiqueta: string; familia: string }[] = [
  { valor: 'moderna', etiqueta: 'Moderna', familia: "system-ui, 'Segoe UI', Arial, sans-serif" },
  { valor: 'clasica', etiqueta: 'Clásica (serif)', familia: "Georgia, 'Times New Roman', serif" },
  { valor: 'condensada', etiqueta: 'Condensada', familia: "'Arial Narrow', 'Franklin Gothic Medium', Impact, sans-serif" },
  { valor: 'impacto', etiqueta: 'Impacto', familia: "Impact, Haettenschweiler, 'Arial Black', sans-serif" },
  { valor: 'redondeada', etiqueta: 'Redondeada', familia: "'Trebuchet MS', 'Comic Sans MS', sans-serif" },
  { valor: 'maquina', etiqueta: 'Máquina de escribir', familia: "'Courier New', Courier, monospace" },
  { valor: 'manuscrita', etiqueta: 'Manuscrita', familia: "'Brush Script MT', 'Segoe Script', cursive" },
  // Estas vienen de Google Fonts (index.html); si no cargan se usa una parecida del sistema
  { valor: 'slab', etiqueta: 'Slab pesada (tipo escudo clásico)', familia: "'Alfa Slab One', Rockwell, 'Rockwell Extra Bold', Georgia, serif" },
  { valor: 'slabClasica', etiqueta: 'Slab clásica', familia: "Bevan, Rockwell, Georgia, serif" },
  { valor: 'universitaria', etiqueta: 'Universitaria', familia: "Graduate, 'Arial Black', Impact, sans-serif" },
  { valor: 'romana', etiqueta: 'Romana (capitales)', familia: "Cinzel, 'Trajan Pro', Georgia, serif" },
  { valor: 'bebas', etiqueta: 'Bebas (condensada)', familia: "'Bebas Neue', Impact, 'Arial Narrow', sans-serif" },
  { valor: 'oswald', etiqueta: 'Oswald (condensada firme)', familia: "Oswald, 'Arial Narrow', Impact, sans-serif" },
];
export interface TextoEscudo {
  texto: string;
  x: number; // -45 a 45 (0 = centro)
  y: number; // 5 a 115
  tam: number; // tamaño de letra, 4 a 40
  rot: number; // grados
  color: string;
  peso: number; // grosor de letra: 400 a 900
  fuente: FuenteTexto;
  espaciado: number; // separación entre letras, -1 a 8
  curva: number; // -100 a 100: 0 recto, positivo arco hacia arriba, negativo hacia abajo
  trazo: number; // 0 a 4
  colorTrazo?: string;
  mayusculas: boolean;
}
export interface ExtraEscudo {
  simbolo: SimboloEscudo;
  x: number; // -40 a 40 (0 = centro)
  y: number; // 10 a 110 (alto del escudo)
  tam: number; // 0,3 a 1,2
  rot: number; // grados
  color: string;
  trazo?: number; // grosor del trazo (0 = sin trazo)
  colorTrazo?: string;
  espejoH?: boolean; // invertido en horizontal
  espejoV?: boolean; // invertido en vertical
}
export type EfectoEscudo = 'ninguno' | 'brillo' | 'relieve';
export type PatronCamiseta = 'liso' | 'franjas' | 'franjasFinas' | 'horizontales' | 'mitades' | 'faja' | 'banda';

export interface ConfigEscudo {
  forma: FormaEscudo;
  patron: PatronEscudo;
  simbolo: SimboloEscudo;
  colorPrincipal: string;
  colorSecundario: string;
  colorSimbolo: string;
  colorBorde: string;
  // Opciones avanzadas (todas opcionales: sin ellas el escudo se ve como antes)
  patron2?: PatronEscudo; // segunda capa de diseño, encima de la primera
  colorPatron2?: string;
  grosorBorde?: number; // 0 a 10 (por defecto 4)
  bordeInterior?: boolean; // línea fina paralela dentro del borde
  colorBorde2?: string;
  estrellas?: number; // 0 a 5 estrellas en la parte alta (títulos)
  posSimbolo?: 'alto' | 'centro' | 'bajo';
  tamSimbolo?: number; // 0,6 a 1,6 (por defecto 1)
  contornoSimbolo?: boolean; // contorno del color del borde alrededor del símbolo
  siglas?: string; // texto del símbolo "Siglas" (hasta 3 letras)
  textoBanda?: string; // texto de la banda horizontal (vacío = sin banda)
  colorBanda?: string;
  colorTextoBanda?: string;
  efecto?: EfectoEscudo;
  rotSimbolo?: number; // grados (0 a 345)
  adorno?: AdornoEscudo; // decoración alrededor del escudo (el escudo se achica para dejarle lugar)
  colorAdorno?: string;
  textoListon?: string; // texto del listón inferior
  extras?: ExtraEscudo[]; // símbolos adicionales (hasta 3)
  capas?: CapaEscudo[]; // diseño del fondo por capas; si existe, reemplaza a patron y patron2
  // Editor por zonas (versión 2): si hay zonas, reemplazan al fondo, a las capas y a los patrones
  division?: DivisionEscudo;
  angDivision?: number;
  posDivision?: number;
  grosorDivision?: number;
  zonas?: ZonaEscudo[];
  textos?: TextoEscudo[]; // cadenas de texto libres (hasta 8)
}

export type DisenoCapa =
  | 'franjas' | 'franjasFinas' | 'horizontales' | 'mitades' | 'faja' | 'banda'
  | 'cuartos' | 'franjaCentral' | 'franjaDoble' | 'aros' | 'diagonales' | 'bandaDoble'
  | 'v' | 'hombros' | 'degradado' | 'tablero' | 'rombos' | 'mitadInferior'
  | 'mitadDiagonal' | 'cruz' | 'ondas' | 'zigzag' | 'vInv' | 'lunares'
  | 'cincoFranjas' | 'zigzagAscendente' | 'franjasHombro' | 'puntasSuperiores' | 'rombosLateral' | 'dameroLateral' | 'cunasHombro' | 'vAncha' | 'fuego' | 'filigrana' | 'hombrosZigzag' | 'raglanLateral' | 'camuflaje' | 'vTriple' | 'letrasKang' | 'estrella' | 'panelesLaterales';
export interface CapaCamiseta {
  diseno: DisenoCapa;
  color: string;
  colores?: string[]; // de 1 a 5 colores del diseño (el primero es `color`)
  color2?: string; // (formato anterior)
  color3?: string;
}

export const MAX_COLORES = 5;

// Colores del diseño: de 1 a 5
export const coloresDe = (c: CapaCamiseta): string[] =>
  (c.colores?.length ? c.colores : [c.color, c.color2, c.color3]).filter((x): x is string => !!x).slice(0, MAX_COLORES);
export const capaCon = (diseno: DisenoCapa, colores: string[]): CapaCamiseta => ({ diseno, color: colores[0], colores });
export type EstiloPantalon = 'liso' | 'franjaLateral' | 'franjaDoble' | 'ribete' | 'tiras' | 'tiraUnica' | 'cinturon' | 'mitades' | 'degradado';
export type EstiloMedias = 'lisas' | 'rombos' | 'franja' | 'doble' | 'aros' | 'tres' | 'tope' | 'mitad' | 'vertical';
export type DetalleManga = 'lisa' | 'franja' | 'puno' | 'doble' | 'bandas' | 'puntas' | 'lateral' | 'aros' | 'degradado';
export type EstiloCuello = 'redondo' | 'v' | 'vRelleno' | 'polo' | 'u' | 'ancho' | 'cuadrado' | 'henley' | 'mao' | 'cruzado' | 'cordones' | 'solapas' | 'termica';

export type MarcaCamiseta = 'ninguna' | 'flecha' | 'rafaga' | 'cuna' | 'dardo' | 'ola' | 'brote' | 'orbe' | 'dobleRombo' | 'hoja' | 'mundo' | 'cometa' | 'rombo' | 'rayito' | 'tridente' | 'dado' | 'corona' | 'infinito';
// Marcas inventadas (no imitan a ninguna marca real)
export const MARCAS_CAMISETA: { valor: MarcaCamiseta; etiqueta: string }[] = [
  { valor: 'ninguna', etiqueta: 'Sin marca' },
  { valor: 'flecha', etiqueta: 'Flecha' },
  { valor: 'rafaga', etiqueta: 'Ráfaga' },
  { valor: 'cuna', etiqueta: 'Cuña' },
  { valor: 'dardo', etiqueta: 'Dardo' },
  { valor: 'ola', etiqueta: 'Ola' },
  { valor: 'brote', etiqueta: 'Brote' },
  { valor: 'rombo', etiqueta: 'Rombo' },
  { valor: 'rayito', etiqueta: 'Rayito' },
  { valor: 'tridente', etiqueta: 'Tridente' },
  { valor: 'dado', etiqueta: 'Dado' },
  { valor: 'corona', etiqueta: 'Corona' },
  { valor: 'infinito', etiqueta: 'Infinito' },
];

export interface ConfigCamiseta {
  marca?: MarcaCamiseta; // marca de la ropa: va en el pecho, del lado contrario al escudo (el escudo va del lado derecho)
  colorMarca?: string; // sin esto se elige un color que contraste con el fondo
  trazoMarca?: string; // color del trazo de la marca; sin esto no lleva trazo
  capas?: CapaCamiseta[]; // el diseño del frente va en una sola capa (con hasta 5 colores)
  coloresDiseno?: string[]; // últimos colores del diseño del frente: se guardan aunque se elija la camiseta lisa
  mangaLarga?: boolean; // no se elige en el club: lo activa cada jugador (flag) y la camiseta se adapta
  detalleManga?: DetalleManga;
  estiloCuello?: EstiloCuello;
  coloresCuello?: string[]; // de 1 a 3 colores del cuello (el primero es colorCuello)
  patron: PatronCamiseta;
  colorPrincipal: string;
  colorSecundario: string;
  colorMangas: string;
  coloresManga?: string[]; // de 1 a 3 colores de las mangas (el primero es colorMangas)
  estiloPantalon?: EstiloPantalon;
  coloresPantalon?: string[]; // de 1 a 3 colores; sin esto se deriva del color de detalles
  estiloMedias?: EstiloMedias;
  coloresMedias?: string[]; // de 1 a 3 colores; sin esto: color principal + color de detalles
  colorCuello: string;
  mostrarEscudo: boolean;
}

export interface ConfigClub {
  nombre: string;
  abreviatura: string;
  colorInterfaz: string;
  escudo: ConfigEscudo;
  camisetaTitular: ConfigCamiseta;
  camisetaAlternativa: ConfigCamiseta; // suplente
  camisetaArqueroTitular: ConfigCamiseta;
  camisetaArqueroSuplente: ConfigCamiseta;
}

// Formas de escudos de fútbol (las formas viejas siguen dibujándose si un club ya las usaba, pero ya no se ofrecen)
export const FORMAS_ESCUDO: { valor: FormaEscudo; etiqueta: string }[] = [
  { valor: 'clasico', etiqueta: 'Clásico' },
  { valor: 'moderno', etiqueta: 'Moderno (curvo)' },
  { valor: 'punta', etiqueta: 'Francés' },
  { valor: 'barroco', etiqueta: 'Barroco' },
  { valor: 'arco', etiqueta: 'Arco' },
  { valor: 'iberico', etiqueta: 'Híbrido' },
  { valor: 'cumbre', etiqueta: 'Con cumbre' },
  { valor: 'ingles', etiqueta: 'Inglés' },
  { valor: 'marco', etiqueta: 'Rectangular' },
  { valor: 'ovalo', etiqueta: 'Óvalo' },
  { valor: 'circular', etiqueta: 'Circular' },
  { valor: 'boca', etiqueta: 'Xeneize' },
  { valor: 'chaflan', etiqueta: 'Esquinas cortadas' },
  { valor: 'concavo', etiqueta: 'Cóncavo' },
  { valor: 'pancitas', etiqueta: 'Tridente' },
  { valor: 'pentagono', etiqueta: 'Pentágono' },
  { valor: 'octogono', etiqueta: 'Octógono' },
  { valor: 'insignia', etiqueta: 'Insignia' },
];

export const PATRONES_ESCUDO: { valor: PatronEscudo; etiqueta: string }[] = [
  { valor: 'mitades', etiqueta: 'Mitades' },
  { valor: 'mitadHoriz', etiqueta: 'Mitad superior' },
  { valor: 'franjas', etiqueta: 'Franjas verticales' },
  { valor: 'horizontales', etiqueta: 'Franjas horizontales' },
  { valor: 'faja', etiqueta: 'Faja horizontal' },
  { valor: 'diagonal', etiqueta: 'Banda diagonal' },
  { valor: 'diagonales', etiqueta: 'Diagonales' },
  { valor: 'cruz', etiqueta: 'Cruz' },
  { valor: 'aspa', etiqueta: 'Aspa' },
  { valor: 'cuarteles', etiqueta: 'Cuarteles' },
  { valor: 'chevron', etiqueta: 'Chevron' },
  { valor: 'jefe', etiqueta: 'Jefe' },
  { valor: 'pila', etiqueta: 'Pila' },
  { valor: 'bordura', etiqueta: 'Bordura' },
  { valor: 'rombos', etiqueta: 'Rombos' },
  { valor: 'circulos', etiqueta: 'Círculos' },
  { valor: 'rayos', etiqueta: 'Rayos' },
  { valor: 'olas', etiqueta: 'Olas' },
  { valor: 'puntos', etiqueta: 'Puntos' },
  { valor: 'ajedrez', etiqueta: 'Ajedrez' },
  { valor: 'escamas', etiqueta: 'Escamas' },
  { valor: 'estrellado', etiqueta: 'Estrellado' },
  { valor: 'panal', etiqueta: 'Panal' },
  { valor: 'sierra', etiqueta: 'Sierra' },
  { valor: 'cruzNordica', etiqueta: 'Cruz nórdica' },
  { valor: 'liso', etiqueta: 'Liso' },
  { valor: 'mitadDiagonal', etiqueta: 'Mitad diagonal' },
  { valor: 'degradado', etiqueta: 'Degradado' },
  { valor: 'dobleFaja', etiqueta: 'Doble faja' },
  { valor: 'bandaCentral', etiqueta: 'Franja ancha' },
  { valor: 'concentricos', etiqueta: 'Concéntricos' },
  { valor: 'bandaInv', etiqueta: 'Banda inversa' },
];

export const SIMBOLOS_ESCUDO: { valor: SimboloEscudo; etiqueta: string }[] = [
  { valor: 'ninguno', etiqueta: 'Ninguno' },
  { valor: 'inicial', etiqueta: 'Inicial del club' },
  { valor: 'siglas', etiqueta: 'Siglas' },
  { valor: 'estrella', etiqueta: 'Estrella' },
  { valor: 'rayo', etiqueta: 'Rayo' },
  { valor: 'corona', etiqueta: 'Corona' },
  { valor: 'pelota', etiqueta: 'Pelota' },
  { valor: 'luna', etiqueta: 'Luna' },
  { valor: 'sol', etiqueta: 'Sol' },
  { valor: 'corazon', etiqueta: 'Corazón' },
  { valor: 'flordelis', etiqueta: 'Flor de lis' },
  { valor: 'trebol', etiqueta: 'Trébol' },
  { valor: 'ancla', etiqueta: 'Ancla' },
  { valor: 'diamante', etiqueta: 'Diamante' },
  { valor: 'copa', etiqueta: 'Copa' },
  { valor: 'llama', etiqueta: 'Llama' },
  { valor: 'felino', etiqueta: 'Tigre' },
  { valor: 'espadas', etiqueta: 'Espadas' },
  { valor: 'castillo', etiqueta: 'Castillo' },
  { valor: 'tridente', etiqueta: 'Tridente' },
  { valor: 'aguila', etiqueta: 'Águila' },
  { valor: 'leon', etiqueta: 'León' },
  { valor: 'toro', etiqueta: 'Toro' },
  { valor: 'lobo', etiqueta: 'Lobo' },
  { valor: 'buho', etiqueta: 'Búho' },
  { valor: 'tiburon', etiqueta: 'Tiburón' },
  { valor: 'caballo', etiqueta: 'Caballo' },
  { valor: 'calavera', etiqueta: 'Calavera' },
  { valor: 'casco', etiqueta: 'Casco' },
  { valor: 'martillos', etiqueta: 'Martillos' },
  { valor: 'engranaje', etiqueta: 'Engranaje' },
  { valor: 'velero', etiqueta: 'Velero' },
  { valor: 'montana', etiqueta: 'Montaña' },
  { valor: 'palmera', etiqueta: 'Palmera' },
  { valor: 'cohete', etiqueta: 'Cohete' },
  { valor: 'botin', etiqueta: 'Botín' },
  { valor: 'bandera', etiqueta: 'Bandera' },
  { valor: 'cruzMaltesa', etiqueta: 'Cruz maltesa' },
  { valor: 'ojo', etiqueta: 'Ojo' },
  { valor: 'ala', etiqueta: 'Ala' },
  { valor: 'timon', etiqueta: 'Timón' },
  { valor: 'brujula', etiqueta: 'Brújula' },
  { valor: 'llave', etiqueta: 'Llave' },
  { valor: 'gaviota', etiqueta: 'Gaviota' },
  { valor: 'ola', etiqueta: 'Ola' },
  { valor: 'cruz', etiqueta: 'Cruz' },
  { valor: 'estrella8', etiqueta: 'Estrella de 8' },
  { valor: 'estrellaAnillo', etiqueta: 'Estrella en aro' },
  { valor: 'aspa', etiqueta: 'Aspa' },
  { valor: 'cruzPatada', etiqueta: 'Cruz patada' },
  { valor: 'solRadiante', etiqueta: 'Sol radiante' },
  { valor: 'laurel', etiqueta: 'Laurel' },
  { valor: 'hachas', etiqueta: 'Hachas' },
  { valor: 'antorcha', etiqueta: 'Antorcha' },
  { valor: 'espada', etiqueta: 'Espada' },
  { valor: 'lanza', etiqueta: 'Lanza' },
  { valor: 'aguilaCabeza', etiqueta: 'Águila (cabeza)' },
  { valor: 'grifo', etiqueta: 'Grifo' },
  { valor: 'cuervo', etiqueta: 'Cuervo' },
  { valor: 'dragon', etiqueta: 'Dragón' },
  { valor: 'oso', etiqueta: 'Oso' },
  { valor: 'ciervo', etiqueta: 'Ciervo' },
  { valor: 'zorro', etiqueta: 'Zorro' },
  { valor: 'jabali', etiqueta: 'Jabalí' },
  { valor: 'gallo', etiqueta: 'Gallo' },
  { valor: 'carnero', etiqueta: 'Carnero' },
  { valor: 'escorpion', etiqueta: 'Escorpión' },
  { valor: 'bisonte', etiqueta: 'Bisonte' },
  { valor: 'circulo', etiqueta: 'Círculo' },
  { valor: 'semicirculo', etiqueta: 'Semicírculo' },
  { valor: 'cuadrado', etiqueta: 'Cuadrado' },
  { valor: 'rombo', etiqueta: 'Rombo' },
  { valor: 'triangulo', etiqueta: 'Triángulo' },
  { valor: 'campo', etiqueta: 'Cancha' },
  { valor: 'cornerBandera', etiqueta: 'Córner' },
  { valor: 'silbato', etiqueta: 'Silbato' },
  { valor: 'cronometro', etiqueta: 'Cronómetro' },
  { valor: 'guantes', etiqueta: 'Guantes' },
  { valor: 'zapatilla', etiqueta: 'Zapatilla' },
  { valor: 'piernaAlada', etiqueta: 'Pierna alada' },
  { valor: 'medallaDeporte', etiqueta: 'Medalla' },
  { valor: 'medallaEstrella', etiqueta: 'Medalla con estrella' },
  { valor: 'cintaMedalla', etiqueta: 'Cinta de premio' },
  { valor: 'campeon', etiqueta: 'Campeón' },
  { valor: 'banderaCuadros', etiqueta: 'Bandera a cuadros' },
  { valor: 'metegol', etiqueta: 'Metegol' },
  { valor: 'laureles', etiqueta: 'Laureles' },
  { valor: 'escudoAlado', etiqueta: 'Escudo alado' },
  { valor: 'trofeoDiamante', etiqueta: 'Trofeo diamante' },
  { valor: 'corredor', etiqueta: 'Corredor' },
  { valor: 'patadaAlta', etiqueta: 'Patada alta' },
  { valor: 'coronaReal', etiqueta: 'Corona real' },
  { valor: 'coronaLaurel', etiqueta: 'Corona de laurel' },
  { valor: 'copaLaureles', etiqueta: 'Copa con laureles' },
  { valor: 'trofeo', etiqueta: 'Trofeo' },
  { valor: 'medalla', etiqueta: 'Medalla' },
  { valor: 'emblemaAlado', etiqueta: 'Emblema alado' },
  { valor: 'flordelisB', etiqueta: 'Flor de lis (clásica)' },
  { valor: 'escudoTemplario', etiqueta: 'Escudo templario' },
  { valor: 'espadasCruzadas', etiqueta: 'Espadas cruzadas' },
  { valor: 'espadaAlada', etiqueta: 'Espada alada' },
  { valor: 'hachaBatalla', etiqueta: 'Hacha de batalla' },
  { valor: 'cascoVikingo', etiqueta: 'Casco vikingo' },
  { valor: 'cascoEspartano', etiqueta: 'Casco espartano' },
  { valor: 'cascoSamurai', etiqueta: 'Casco samurái' },
  { valor: 'cascoEnano', etiqueta: 'Casco de enano' },
  { valor: 'escudoRomano', etiqueta: 'Escudo romano' },
  { valor: 'anclaGrande', etiqueta: 'Ancla (grande)' },
  { valor: 'timonGrande', etiqueta: 'Timón (grande)' },
  { valor: 'galeon', etiqueta: 'Galeón' },
  { valor: 'faro', etiqueta: 'Faro' },
  { valor: 'olaGrande', etiqueta: 'Ola grande' },
  { valor: 'tormenta', etiqueta: 'Tormenta' },
  { valor: 'rayoDoble', etiqueta: 'Rayos' },
  { valor: 'escudoRayo', etiqueta: 'Escudo con rayos' },
  { valor: 'pelotaGrande', etiqueta: 'Pelota (clásica)' },
  { valor: 'jugador', etiqueta: 'Jugador' },
  { valor: 'arquero', etiqueta: 'Arquero' },
  { valor: 'podio', etiqueta: 'Podio' },
  { valor: 'yunque', etiqueta: 'Yunque' },
  { valor: 'martilloClavos', etiqueta: 'Martillo y clavos' },
  { valor: 'cascoMinero', etiqueta: 'Casco minero' },
  { valor: 'petroleo', etiqueta: 'Torre petrolera' },
  { valor: 'engranajeGrande', etiqueta: 'Engranaje (grande)' },
  { valor: 'locomotora', etiqueta: 'Locomotora' },
  { valor: 'cueteVuelo', etiqueta: 'Cohete' },
  { valor: 'torreBandera', etiqueta: 'Torre con bandera' },
  { valor: 'castilloRuinas', etiqueta: 'Castillo en ruinas' },
  { valor: 'hojaRoble', etiqueta: 'Hoja de roble' },
  { valor: 'pino', etiqueta: 'Pino' },
  { valor: 'raices', etiqueta: 'Raíces' },
  { valor: 'solRayos', etiqueta: 'Sol con rayos' },
  { valor: 'garras', etiqueta: 'Garras' },
  { valor: 'calaveraHuesos', etiqueta: 'Calavera y huesos' },
  { valor: 'calaveraPirata', etiqueta: 'Calavera pirata' },
  { valor: 'banderaNegra', etiqueta: 'Bandera negra' },
  { valor: 'mascaraNinja', etiqueta: 'Máscara ninja' },
  { valor: 'mascaraTribal', etiqueta: 'Máscara tribal' },
  { valor: 'totem', etiqueta: 'Tótem' },
  { valor: 'anubis', etiqueta: 'Anubis' },
  { valor: 'ojoHorus', etiqueta: 'Ojo de Horus' },
];

// Grupos para ordenar el selector de símbolos
export const GRUPOS_SIMBOLOS: { titulo: string; valores: SimboloEscudo[] }[] = [
  { titulo: 'Animales', valores: ['aguila', 'aguilaCabeza', 'leon', 'felino', 'lobo', 'zorro', 'oso', 'bisonte', 'ciervo', 'jabali', 'carnero', 'caballo', 'grifo', 'dragon', 'cuervo', 'gallo', 'escorpion'] },
  { titulo: 'Figuras', valores: ['circulo', 'semicirculo', 'cuadrado', 'rombo', 'triangulo', 'estrella', 'estrella8', 'estrellaAnillo', 'solRadiante', 'aspa', 'cruzPatada', 'rayo', 'corona', 'luna', 'sol', 'corazon', 'flordelis', 'trebol', 'diamante', 'llama', 'cruz', 'cruzMaltesa', 'brujula'] },
  { titulo: 'Objetos', valores: ['pelota', 'copa', 'botin', 'bandera', 'ancla', 'timon', 'velero', 'montana', 'palmera', 'antorcha', 'llave', 'ojo'] },
  { titulo: 'Guerra y piratas', valores: ['espada', 'espadas', 'lanza', 'hachas', 'castillo', 'tridente', 'calavera'] },
  { titulo: 'Realeza y trofeos', valores: ['coronaReal', 'coronaLaurel', 'copaLaureles', 'trofeo', 'medalla', 'emblemaAlado', 'flordelisB', 'escudoTemplario'] },
  { titulo: 'Armas y cascos', valores: ['espadasCruzadas', 'espadaAlada', 'hachaBatalla', 'cascoVikingo', 'cascoEspartano', 'cascoSamurai', 'cascoEnano', 'escudoRomano'] },
  { titulo: 'Mar y viento', valores: ['anclaGrande', 'timonGrande', 'galeon', 'faro', 'tormenta', 'rayoDoble', 'escudoRayo'] },
  { titulo: 'Fútbol', valores: ['pelotaGrande', 'jugador', 'arquero', 'podio', 'campo', 'cornerBandera', 'silbato', 'cronometro', 'guantes', 'zapatilla', 'piernaAlada', 'medallaDeporte', 'medallaEstrella', 'cintaMedalla', 'campeon', 'banderaCuadros', 'metegol', 'laureles', 'escudoAlado', 'trofeoDiamante', 'corredor', 'patadaAlta'] },
  { titulo: 'Industria y barrio', valores: ['yunque', 'martilloClavos', 'cascoMinero', 'petroleo', 'engranajeGrande', 'locomotora', 'cueteVuelo'] },
  { titulo: 'Naturaleza', valores: ['pino', 'solRayos', 'garras'] },
  { titulo: 'Piratas y misterio', valores: ['calaveraHuesos', 'calaveraPirata', 'mascaraTribal', 'totem', 'anubis', 'ojoHorus'] },
];

export const ADORNOS_ESCUDO: { valor: AdornoEscudo; etiqueta: string }[] = [
  { valor: 'ninguno', etiqueta: 'Ninguno' },
  { valor: 'laureles', etiqueta: 'Laureles' },
  { valor: 'alas', etiqueta: 'Alas' },
  { valor: 'corona', etiqueta: 'Corona' },
  { valor: 'rayos', etiqueta: 'Rayos' },
  { valor: 'liston', etiqueta: 'Listón' },
];

export const PATRONES_CAMISETA: { valor: PatronCamiseta; etiqueta: string }[] = [
  { valor: 'franjas', etiqueta: 'Franjas verticales' },
  { valor: 'franjasFinas', etiqueta: 'Bastones finos' },
  { valor: 'horizontales', etiqueta: 'Franjas horizontales' },
  { valor: 'mitades', etiqueta: 'Mitades' },
  { valor: 'faja', etiqueta: 'Faja horizontal' },
  { valor: 'banda', etiqueta: 'Banda diagonal' },
  { valor: 'liso', etiqueta: 'Lisa' },
];

export const DISENOS_CAPA: { valor: DisenoCapa; etiqueta: string }[] = [
  { valor: 'franjas', etiqueta: 'Franjas verticales' },
  { valor: 'franjasFinas', etiqueta: 'Bastones finos' },
  { valor: 'franjaCentral', etiqueta: 'Franja central' },
  { valor: 'horizontales', etiqueta: 'Franjas horizontales' },
  { valor: 'aros', etiqueta: 'Aros finos' },
  { valor: 'faja', etiqueta: 'Faja horizontal' },
  { valor: 'mitades', etiqueta: 'Mitad lateral' },
  { valor: 'cuartos', etiqueta: 'Cuartos' },
  { valor: 'banda', etiqueta: 'Banda diagonal' },
  { valor: 'v', etiqueta: 'V en el pecho' },
  { valor: 'degradado', etiqueta: 'Degradé' },
  { valor: 'tablero', etiqueta: 'Tablero' },
  { valor: 'mitadDiagonal', etiqueta: 'Mitad diagonal' },
  { valor: 'cruz', etiqueta: 'Cruz' },
  { valor: 'zigzag', etiqueta: 'Zigzag' },
  { valor: 'cincoFranjas', etiqueta: 'Cinco franjas (estilo Argentina 90)' },
  { valor: 'zigzagAscendente', etiqueta: 'Zigzag ascendente (estilo Alemania 90)' },
  { valor: 'franjasHombro', etiqueta: 'Franjas de hombro (estilo Colombia 90)' },
  { valor: 'puntasSuperiores', etiqueta: 'Puntas desde arriba' },
  { valor: 'rombosLateral', etiqueta: 'Rombos al costado (estilo Argentina 94)' },
  { valor: 'dameroLateral', etiqueta: 'Damero lateral (estilo Croacia 98)' },
  { valor: 'cunasHombro', etiqueta: 'Cuñas de hombro' },
  { valor: 'vAncha', etiqueta: 'V ancha' },
  { valor: 'fuego', etiqueta: 'Fuego' },
  { valor: 'filigrana', etiqueta: 'Filigrana' },
  { valor: 'hombrosZigzag', etiqueta: 'Hombros en zigzag' },
  { valor: 'raglanLateral', etiqueta: 'Raglán y laterales' },
  { valor: 'camuflaje', etiqueta: 'Camuflaje tigre' },
  { valor: 'vTriple', etiqueta: 'Triple V' },
  { valor: 'estrella', etiqueta: 'Estrella' },
  { valor: 'panelesLaterales', etiqueta: 'Paneles laterales (estilo Brasil 2002)' },
  { valor: 'letrasKang', etiqueta: 'KANG' },
];

// Colores del cuello: de 1 a 3
export const MAX_COLORES_MANGA = 3;
// Colores de las mangas: si colorMangas cambió por otro lado (modelos listos), manda ese
// Ya no hay mangas "lisas": unas lisas son cualquier detalle con todos los colores iguales (siempre hay al menos 2)
export const coloresMangaDe = (c: ConfigCamiseta): string[] => {
  const base = (c.coloresManga?.length && c.coloresManga[0] === c.colorMangas ? c.coloresManga : [c.colorMangas]).slice(0, MAX_COLORES_MANGA);
  return base.length < 2 ? [base[0], base[0]] : base;
};
// Color que se usa en el detalle de una manga de un solo color: blanco sobre fondos oscuros y oscuro sobre fondos claros
export const contrasteDe = (hex: string): string => {
  const n = parseInt(hex.replace('#', ''), 16);
  const y = (((n >> 16) & 255) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000;
  return y > 150 ? '#1b2236' : '#ffffff';
};
export const MAX_COLORES_PIEZA = 3;
const luz = (hex: string): number => {
  const n = parseInt(hex.replace('#', '').padEnd(6, '0').slice(0, 6), 16);
  return (((n >> 16) & 255) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000;
};
export const luzDe = luz;
// Pantalón: si no se eligió, el color de detalles cuando se distingue de la camiseta; si no, uno oscuro
// Ya no hay pantalón "liso": uno liso es cualquier estilo con todos los colores iguales (siempre hay al menos 2)
export const coloresPantalonDe = (c: ConfigCamiseta): string[] => {
  const base = c.coloresPantalon?.length ? c.coloresPantalon.slice(0, MAX_COLORES_PIEZA) : [Math.abs(luz(c.colorSecundario) - luz(c.colorPrincipal)) > 60 ? c.colorSecundario : '#1b2236'];
  return base.length < 2 ? [base[0], base[0]] : base;
};
export const estiloPantalonDe = (c: ConfigCamiseta): EstiloPantalon => (c.estiloPantalon && c.estiloPantalon !== 'liso' ? c.estiloPantalon : 'franjaLateral');
// Medias: si no se eligieron, el color principal con una franja del color de detalles
// Ya no hay medias "lisas": unas lisas son cualquier estilo con todos los colores iguales (siempre hay al menos 2)
export const coloresMediasDe = (c: ConfigCamiseta): string[] => {
  const base = c.coloresMedias?.length ? c.coloresMedias.slice(0, MAX_COLORES_PIEZA) : [c.colorPrincipal, c.colorSecundario];
  return base.length < 2 ? [base[0], base[0]] : base;
};
export const estiloMediasDe = (c: ConfigCamiseta): EstiloMedias => (c.estiloMedias && c.estiloMedias !== 'lisas' ? c.estiloMedias : 'franja');
export const MAX_COLORES_CUELLO = 3;
export type KitClave = 'camisetaTitular' | 'camisetaAlternativa' | 'camisetaArqueroTitular' | 'camisetaArqueroSuplente';
export const KITS: { clave: KitClave; etiqueta: string }[] = [
  { clave: 'camisetaTitular', etiqueta: 'Titular' },
  { clave: 'camisetaAlternativa', etiqueta: 'Suplente' },
  { clave: 'camisetaArqueroTitular', etiqueta: 'Arquero titular' },
  { clave: 'camisetaArqueroSuplente', etiqueta: 'Arquero suplente' },
];
export const coloresCuelloDe = (c: ConfigCamiseta): string[] => (c.coloresCuello?.length ? c.coloresCuello : [c.colorCuello]).slice(0, MAX_COLORES_CUELLO);

// Capas efectivas: las guardadas, o (camisetas anteriores) el diseño simple con su color de detalles
export function capasDe(c: ConfigCamiseta): CapaCamiseta[] {
  if (c.capas) return c.capas.slice(0, 1);
  return c.patron === 'liso' ? [] : [{ diseno: c.patron as DisenoCapa, color: c.colorSecundario }];
}

// Modelos listos: se arman con los colores que tenga el club (principal y secundario)
export const MODELOS_CAMISETA: { id: string; nombre: string; armar: (p: string, s: string) => Partial<ConfigCamiseta> }[] = [
  { id: 'rayada', nombre: 'Rayada', armar: (p, s) => ({ capas: [{ diseno: 'franjas', color: s }], colorMangas: p, colorCuello: s, mangaLarga: false, detalleManga: 'lisa', estiloCuello: 'redondo' }) },
  { id: 'bastones', nombre: 'Bastones', armar: (p, s) => ({ capas: [{ diseno: 'franjasFinas', color: s }], colorMangas: p, colorCuello: s, mangaLarga: false, detalleManga: 'puno', estiloCuello: 'polo' }) },
  { id: 'aros', nombre: 'Aros', armar: (p, s) => ({ capas: [{ diseno: 'aros', color: s }], colorMangas: p, colorCuello: s, mangaLarga: false, detalleManga: 'lisa', estiloCuello: 'redondo' }) },
  { id: 'mitades', nombre: 'Mitades', armar: (p, s) => ({ capas: [{ diseno: 'mitades', color: s }], colorMangas: s, colorCuello: p, mangaLarga: false, detalleManga: 'lisa', estiloCuello: 'redondo' }) },
  { id: 'banda', nombre: 'Banda', armar: (p, s) => ({ capas: [{ diseno: 'banda', color: s }], colorMangas: p, colorCuello: p, mangaLarga: false, detalleManga: 'lisa', estiloCuello: 'v' }) },
  { id: 'cuartos', nombre: 'Cuartos', armar: (p, s) => ({ capas: [{ diseno: 'cuartos', color: s }], colorMangas: p, colorCuello: s, mangaLarga: false, detalleManga: 'lisa', estiloCuello: 'redondo' }) },
  { id: 'central', nombre: 'Franja central', armar: (p, s) => ({ capas: [{ diseno: 'franjaCentral', color: s }], colorMangas: p, colorCuello: s, mangaLarga: false, detalleManga: 'puno', estiloCuello: 'polo' }) },
  { id: 'v', nombre: 'Chevron', armar: (p, s) => ({ capas: [{ diseno: 'v', color: s }], colorMangas: p, colorCuello: s, mangaLarga: false, detalleManga: 'lisa', estiloCuello: 'v' }) },
  { id: 'hombros', nombre: 'Hombros', armar: (p, s) => ({ capas: [{ diseno: 'franjasHombro', color: s }], colorMangas: s, colorCuello: s, mangaLarga: false, detalleManga: 'doble', estiloCuello: 'redondo' }) },
  { id: 'degrade', nombre: 'Degradé', armar: (p, s) => ({ capas: [{ diseno: 'degradado', color: s }], colorMangas: p, colorCuello: s, mangaLarga: false, detalleManga: 'lisa', estiloCuello: 'redondo' }) },
  { id: 'tablero', nombre: 'Tablero', armar: (p, s) => ({ capas: [{ diseno: 'tablero', color: s }], colorMangas: p, colorCuello: s, mangaLarga: false, detalleManga: 'puno', estiloCuello: 'polo' }) },
  { id: 'rombos', nombre: 'Rombos', armar: (p, s) => ({ capas: [{ diseno: 'rombos', color: s }], colorMangas: p, colorCuello: s, mangaLarga: false, detalleManga: 'lisa', estiloCuello: 'redondo' }) },
  { id: 'diagonales', nombre: 'Diagonales', armar: (p, s) => ({ capas: [{ diseno: 'diagonales', color: s }], colorMangas: p, colorCuello: s, mangaLarga: false, detalleManga: 'lisa', estiloCuello: 'polo' }) },
  { id: 'larga', nombre: 'Manga larga', armar: (p, s) => ({ capas: [{ diseno: 'faja', color: s }], colorMangas: p, colorCuello: s, mangaLarga: true, detalleManga: 'puno', estiloCuello: 'redondo' }) },
  { id: 'doble', nombre: 'Doble banda', armar: (p, s) => ({ capas: [{ diseno: 'bandaDoble', color: s }], colorMangas: p, colorCuello: s, mangaLarga: false, detalleManga: 'doble', estiloCuello: 'v' }) },
  { id: 'lisa', nombre: 'Lisa', armar: (p, s) => ({ capas: [], colorMangas: p, colorCuello: s, mangaLarga: false, detalleManga: 'lisa', estiloCuello: 'redondo' }) },
];

export const CLUB_POR_DEFECTO: ConfigClub = {
  nombre: 'Mi equipo',
  abreviatura: 'MEQ',
  colorInterfaz: '#2f7df6',
  escudo: {
    forma: 'clasico',
    patron: 'mitades',
    simbolo: 'estrella',
    colorPrincipal: '#1d4ed8',
    colorSecundario: '#ffffff',
    colorSimbolo: '#ffd43b',
    colorBorde: '#0b1020',
  },
  camisetaTitular: {
    patron: 'franjas',
    colorPrincipal: '#1d4ed8',
    colorSecundario: '#ffffff',
    colorMangas: '#1d4ed8',
    colorCuello: '#ffffff',
    mostrarEscudo: true,
    marca: 'flecha',
  },
  camisetaAlternativa: {
    patron: 'liso',
    capas: [{ diseno: 'franjas', color: '#ffffff', colores: ['#ffffff'] }],
    colorPrincipal: '#ffffff',
    colorSecundario: '#1d4ed8',
    colorMangas: '#ffffff',
    colorCuello: '#1d4ed8',
    mostrarEscudo: true,
    marca: 'flecha',
  },
  camisetaArqueroTitular: {
    patron: 'liso',
    capas: [{ diseno: 'franjas', color: '#16a34a', colores: ['#16a34a'] }],
    colorPrincipal: '#16a34a',
    colorSecundario: '#111827',
    colorMangas: '#16a34a',
    colorCuello: '#111827',
    mostrarEscudo: true,
    marca: 'flecha',
  },
  camisetaArqueroSuplente: {
    patron: 'liso',
    capas: [{ diseno: 'franjas', color: '#f2c200', colores: ['#f2c200'] }],
    colorPrincipal: '#f2c200',
    colorSecundario: '#111827',
    colorMangas: '#f2c200',
    colorCuello: '#111827',
    mostrarEscudo: true,
    marca: 'flecha',
  },
};

const CLAVE_STORAGE = 'fulbimanager-club';

export function cargarClub(): ConfigClub {
  try {
    const crudo = localStorage.getItem(CLAVE_STORAGE);
    if (!crudo) return CLUB_POR_DEFECTO;
    const guardado = JSON.parse(crudo) as Partial<ConfigClub>;
    const g = guardado as Partial<ConfigClub>;
    const marcaGuardada = [g.camisetaTitular?.marca, g.camisetaAlternativa?.marca, g.camisetaArqueroTitular?.marca, g.camisetaArqueroSuplente?.marca].find((m) => m && m !== 'ninguna') ?? 'flecha';
    // el diseño del club es siempre de manga corta; todas las camisetas llevan escudo y la misma marca
    const corta = (c: ConfigCamiseta): ConfigCamiseta => ({ ...c, mangaLarga: false, mostrarEscudo: true, marca: marcaGuardada, ...(capasDe(c).length ? {} : { capas: [capaCon('franjas', [c.colorPrincipal])] }) }); // sin camiseta lisa: una lisa es un diseño del mismo color que el fondo
    const club: ConfigClub = {
      ...CLUB_POR_DEFECTO,
      ...guardado,
      escudo: { ...CLUB_POR_DEFECTO.escudo, ...guardado.escudo },
      camisetaTitular: corta({ ...CLUB_POR_DEFECTO.camisetaTitular, ...guardado.camisetaTitular }),
      camisetaAlternativa: corta({ ...CLUB_POR_DEFECTO.camisetaAlternativa, ...guardado.camisetaAlternativa }),
      camisetaArqueroTitular: corta({ ...CLUB_POR_DEFECTO.camisetaArqueroTitular, ...guardado.camisetaArqueroTitular }),
      camisetaArqueroSuplente: corta({ ...CLUB_POR_DEFECTO.camisetaArqueroSuplente, ...guardado.camisetaArqueroSuplente }),
    };
    return club;
  } catch {
    return CLUB_POR_DEFECTO;
  }
}

export function guardarClub(club: ConfigClub): void {
  try {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(club));
  } catch {
    // Si el navegador no permite guardar, el diseño vale solo para esta sesión.
  }
}

// ---- Capas de diseño ----
type Rango = [min: number, max: number, paso: number, porDefecto: number];
export const PARAMS_CAPA: Record<TipoCapa, { etiqueta: string; cantidad?: Rango; grosor?: Rango; angulo?: Rango; posicion?: Rango; escala?: Rango; figura?: boolean; ayuda: string }> = {
  rayas: { etiqueta: 'Rayas', cantidad: [1, 12, 1, 3], grosor: [2, 50, 1, 14], angulo: [-90, 90, 5, 0], posicion: [-50, 50, 1, 0], ayuda: 'Verticales, horizontales o inclinadas: elegí cuántas y cuánto ancho.' },
  mitad: { etiqueta: 'Mitad', grosor: [0, 60, 1, 0], angulo: [-180, 180, 5, 0], posicion: [-40, 40, 1, 0], ayuda: 'Divide el escudo en dos. Con grosor 0 es una mitad; con más, una franja de ese ancho.' },
  cuarteles: { etiqueta: 'Cuarteles', grosor: [0, 30, 1, 0], angulo: [-90, 90, 5, 0], posicion: [-30, 30, 1, 0], ayuda: 'Cuatro sectores alternados. El grosor deja una cruz libre entre ellos.' },
  cruz: { etiqueta: 'Cruz', grosor: [4, 40, 1, 16], angulo: [0, 90, 5, 0], posicion: [-40, 40, 1, 0], ayuda: 'Con 45° es un aspa; corriendo la posición, una cruz nórdica.' },
  chevron: { etiqueta: 'Chevron', cantidad: [1, 4, 1, 1], grosor: [6, 30, 1, 16], angulo: [-45, 45, 5, 0], posicion: [-50, 50, 1, 0], ayuda: 'Una o más uves.' },
  jefe: { etiqueta: 'Franja superior', grosor: [8, 70, 1, 34], angulo: [-90, 90, 5, 0], posicion: [-30, 60, 1, 0], ayuda: 'Un sector de arriba.' },
  pila: { etiqueta: 'Pila', grosor: [10, 55, 1, 36], angulo: [-180, 180, 5, 0], posicion: [-40, 40, 1, 0], ayuda: 'Triángulo que baja desde arriba.' },
  bordura: { etiqueta: 'Borde ancho', grosor: [3, 22, 1, 9], posicion: [0, 20, 1, 0], ayuda: 'Un marco de color pegado al borde.' },
  figuras: { etiqueta: 'Figuras', figura: true, escala: [0.5, 2.2, 0.1, 1], grosor: [30, 250, 10, 100], angulo: [-45, 45, 5, 0], posicion: [-30, 30, 1, 0], ayuda: 'Un campo de puntos, estrellas, rombos y más.' },
  concentricos: { etiqueta: 'Anillos', cantidad: [1, 5, 1, 2], grosor: [2, 14, 1, 7], posicion: [-30, 30, 1, 0], ayuda: 'Círculos concéntricos.' },
  rayos: { etiqueta: 'Rayos', cantidad: [4, 16, 2, 6], grosor: [10, 90, 5, 50], angulo: [0, 90, 5, 0], posicion: [-30, 30, 1, 0], ayuda: 'Sectores que salen del centro.' },
  olas: { etiqueta: 'Olas', cantidad: [1, 4, 1, 1], grosor: [4, 20, 1, 12], angulo: [-90, 90, 5, 0], posicion: [-40, 40, 1, 0], ayuda: 'Una o más franjas onduladas.' },
  sierra: { etiqueta: 'Dientes', cantidad: [3, 10, 1, 5], grosor: [8, 40, 1, 20], angulo: [-90, 90, 5, 0], posicion: [-30, 40, 1, 0], ayuda: 'Dientes de sierra abajo de una franja superior.' },
  estrellas: { etiqueta: 'Estrellas', escala: [0.5, 2.2, 0.1, 1], angulo: [-45, 45, 5, 0], posicion: [-30, 30, 1, 0], ayuda: 'Un campo de estrellas: elegí el tamaño, la inclinación y la posición.' },
  degradado: { etiqueta: 'Degradado', grosor: [30, 200, 5, 100], angulo: [-180, 180, 15, 90], posicion: [-40, 60, 1, 0], ayuda: 'Pasa suavemente del color de fondo al de la capa.' },
};
export const TIPOS_CAPA = (Object.keys(PARAMS_CAPA) as TipoCapa[]).filter((t) => t !== 'jefe'); // la franja superior se hace con la división "Mitad"
export const FIGURAS_CAPA: { valor: FiguraCapa; etiqueta: string }[] = [
  { valor: 'circulos', etiqueta: 'Círculos' }, { valor: 'puntos', etiqueta: 'Puntos' }, { valor: 'rombos', etiqueta: 'Rombos' },
  { valor: 'estrellas', etiqueta: 'Estrellas' }, { valor: 'cruces', etiqueta: 'Cruces' }, { valor: 'ajedrez', etiqueta: 'Ajedrez' },
  { valor: 'panal', etiqueta: 'Panal' }, { valor: 'escamas', etiqueta: 'Escamas' },
];

export function capaNueva(tipo: TipoCapa, color: string): CapaEscudo {
  const m = PARAMS_CAPA[tipo];
  return {
    tipo, color,
    cantidad: m.cantidad?.[3], grosor: m.grosor?.[3], angulo: m.angulo?.[3], posicion: m.posicion?.[3], escala: m.escala?.[3],
    figura: m.figura ? 'rombos' : undefined,
  };
}

// Traduce los diseños viejos (patron / patron2) a capas editables
export function capasDePatron(patron: PatronEscudo, color: string): CapaEscudo[] {
  const c = (tipo: TipoCapa, extra: Partial<CapaEscudo> = {}): CapaEscudo[] => [{ ...capaNueva(tipo, color), ...extra }];
  switch (patron) {
    case 'mitades': return c('mitad', { angulo: 0 });
    case 'mitadHoriz': return c('mitad', { angulo: -90 });
    case 'mitadDiagonal': return c('mitad', { angulo: 50 });
    case 'franjas': return c('rayas', { cantidad: 2, grosor: 20 });
    case 'horizontales': return c('rayas', { cantidad: 3, grosor: 16, angulo: 90 });
    case 'faja': return c('rayas', { cantidad: 1, grosor: 28, angulo: 90 });
    case 'dobleFaja': return c('rayas', { cantidad: 2, grosor: 10, angulo: 90 });
    case 'bandaCentral': return c('rayas', { cantidad: 1, grosor: 36 });
    case 'diagonal': return c('rayas', { cantidad: 1, grosor: 26, angulo: -59, posicion: -8 });
    case 'bandaInv': return c('rayas', { cantidad: 1, grosor: 26, angulo: 59, posicion: 8 });
    case 'diagonales': return c('rayas', { cantidad: 4, grosor: 14, angulo: 55 });
    case 'cruz': return c('cruz', { angulo: 0 });
    case 'aspa': return c('cruz', { angulo: 45 });
    case 'cruzNordica': return c('cruz', { angulo: 0, posicion: -24 });
    case 'cuarteles': return c('cuarteles');
    case 'chevron': return c('chevron', { grosor: 22, posicion: 8 });
    case 'jefe': return c('jefe');
    case 'pila': return c('pila');
    case 'bordura': return c('bordura');
    case 'rombos': return c('figuras', { figura: 'rombos', escala: 1.4 });
    case 'puntos': return c('figuras', { figura: 'puntos' });
    case 'estrellado': return c('figuras', { figura: 'estrellas', escala: 1.6 });
    case 'ajedrez': return c('figuras', { figura: 'ajedrez', escala: 1.3 });
    case 'panal': return c('figuras', { figura: 'panal' });
    case 'escamas': return c('figuras', { figura: 'escamas' });
    case 'circulos': case 'concentricos': return c('concentricos');
    case 'rayos': return c('rayos');
    case 'olas': return c('olas');
    case 'sierra': return c('sierra');
    case 'degradado': return c('degradado');
    default: return [];
  }
}

export function capasDeEscudo(e: ConfigEscudo): CapaEscudo[] {
  if (e.capas) return e.capas;
  const base = capasDePatron(e.patron, e.colorSecundario);
  const extra = e.patron2 && e.patron2 !== 'liso' ? capasDePatron(e.patron2, e.colorPatron2 ?? e.colorSimbolo) : [];
  return [...base, ...extra];
}
