export type FormaEscudo = 'clasico' | 'moderno' | 'redondeado' | 'cuadrado' | 'hexagono' | 'circular';
export type PatronEscudo = 'liso' | 'mitades' | 'franjas' | 'faja' | 'diagonal' | 'cruz' | 'cuarteles';
export type SimboloEscudo = 'ninguno' | 'inicial' | 'estrella' | 'rayo' | 'corona' | 'pelota';
export type PatronCamiseta = 'liso' | 'franjas' | 'franjasFinas' | 'horizontales' | 'mitades' | 'faja' | 'banda';

export interface ConfigEscudo {
  forma: FormaEscudo;
  patron: PatronEscudo;
  simbolo: SimboloEscudo;
  colorPrincipal: string;
  colorSecundario: string;
  colorSimbolo: string;
  colorBorde: string;
}

export interface ConfigCamiseta {
  patron: PatronCamiseta;
  colorPrincipal: string;
  colorSecundario: string;
  colorMangas: string;
  colorCuello: string;
  mostrarEscudo: boolean;
}

export interface ConfigClub {
  nombre: string;
  abreviatura: string;
  colorInterfaz: string;
  escudo: ConfigEscudo;
  camisetaTitular: ConfigCamiseta;
  camisetaAlternativa: ConfigCamiseta;
}

export const FORMAS_ESCUDO: { valor: FormaEscudo; etiqueta: string }[] = [
  { valor: 'clasico', etiqueta: 'Clásico' },
  { valor: 'moderno', etiqueta: 'Moderno' },
  { valor: 'redondeado', etiqueta: 'Redondeado' },
  { valor: 'cuadrado', etiqueta: 'Cuadrado' },
  { valor: 'hexagono', etiqueta: 'Hexágono' },
  { valor: 'circular', etiqueta: 'Circular' },
];

export const PATRONES_ESCUDO: { valor: PatronEscudo; etiqueta: string }[] = [
  { valor: 'liso', etiqueta: 'Liso' },
  { valor: 'mitades', etiqueta: 'Mitades' },
  { valor: 'franjas', etiqueta: 'Franjas verticales' },
  { valor: 'faja', etiqueta: 'Faja horizontal' },
  { valor: 'diagonal', etiqueta: 'Banda diagonal' },
  { valor: 'cruz', etiqueta: 'Cruz' },
  { valor: 'cuarteles', etiqueta: 'Cuarteles' },
];

export const SIMBOLOS_ESCUDO: { valor: SimboloEscudo; etiqueta: string }[] = [
  { valor: 'ninguno', etiqueta: 'Ninguno' },
  { valor: 'inicial', etiqueta: 'Inicial del club' },
  { valor: 'estrella', etiqueta: 'Estrella' },
  { valor: 'rayo', etiqueta: 'Rayo' },
  { valor: 'corona', etiqueta: 'Corona' },
  { valor: 'pelota', etiqueta: 'Pelota' },
];

export const PATRONES_CAMISETA: { valor: PatronCamiseta; etiqueta: string }[] = [
  { valor: 'liso', etiqueta: 'Lisa' },
  { valor: 'franjas', etiqueta: 'Franjas verticales' },
  { valor: 'franjasFinas', etiqueta: 'Bastones finos' },
  { valor: 'horizontales', etiqueta: 'Franjas horizontales' },
  { valor: 'mitades', etiqueta: 'Mitades' },
  { valor: 'faja', etiqueta: 'Faja horizontal' },
  { valor: 'banda', etiqueta: 'Banda diagonal' },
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
  },
  camisetaAlternativa: {
    patron: 'liso',
    colorPrincipal: '#ffffff',
    colorSecundario: '#1d4ed8',
    colorMangas: '#ffffff',
    colorCuello: '#1d4ed8',
    mostrarEscudo: true,
  },
};

const CLAVE_STORAGE = 'fulbimanager-club';

export function cargarClub(): ConfigClub {
  try {
    const crudo = localStorage.getItem(CLAVE_STORAGE);
    if (!crudo) return CLUB_POR_DEFECTO;
    const guardado = JSON.parse(crudo) as Partial<ConfigClub>;
    return {
      ...CLUB_POR_DEFECTO,
      ...guardado,
      escudo: { ...CLUB_POR_DEFECTO.escudo, ...guardado.escudo },
      camisetaTitular: { ...CLUB_POR_DEFECTO.camisetaTitular, ...guardado.camisetaTitular },
      camisetaAlternativa: { ...CLUB_POR_DEFECTO.camisetaAlternativa, ...guardado.camisetaAlternativa },
    };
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
