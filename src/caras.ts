import { createAvatar } from '@dicebear/core';
import * as avataaars from './estilo/index.js';
import { pelosAtras } from './estilo/components/pelosAtras.js';
import { pelosAtras as pelosAtrasIA } from './estilo/components/peinadosIA.js';
import * as avataaarsComponentes from './estilo/components/index.js';
// Cortes masculinos (los clásicos del estilo más los propios de src/estilo/components/topNuevos.js)
const PELO_ESTILOS = [
  'none', 'dreads01', 'dreads02', 'frizzle', 'shaggyMullet', 'shortCurly', 'shortFlat', 'shortFlat', 'shortRound',
  'shortWaved', 'sides', 'theCaesar', 'theCaesarAndSidePart', 'fro',
  'fade', 'fade', 'undercut', 'quiff', 
  'textured', 'manBun', 'tightCurls', 'pompadour',
  'flequillo', 'rayaAlMedio', 'flatTop', 'afroCorto', 'dreadsCortos', 'rapadoLinea',
  'melenaMedia', 'ondasMedias', 'colaCaballo', 'cortinas', 'surfero', 'pelosOreja',
  'shagLateral', 'shagCentro', 'shagRocker', 'shagCorto',
  'mulletPuas', 'mulletRizado', 'mulletFlequillo', 'dreadsLargos', 'dreadsFade',
  'sideSwept', 'buzzCut', 'bowlCut', 'cornrows', 'messyHair', 'fauxHawk', 'curlyHair', 'shaggy',
];
const FORMAS_CARA = [
  'default', 'default', 'cuadrada', 'afilada', 'redonda', 'alargada', 'ancha', 'estrecha', 'huevo', 'pera',
  'barbilla', 'marcada', 'mofletudo', 'orejasGrandes', 'orejasChicas',
];
// Medio ancho del cráneo de cada forma (para recortar bien las sombras de la cara)
const ANCHO_CARA: Record<string, number> = {
  ancha: 62, estrecha: 49, huevo: 53, pera: 50, barbilla: 57, marcada: 58, mofletudo: 60,
};
// cuánto baja el mentón en cada forma (igual que `dy` en baseNuevos.js): la barba se estira para no dejar hueco
const DY_CARA: Record<string, number> = {
  redonda: 3, alargada: 7, ancha: 2, estrecha: 4, huevo: 9, pera: 2, barbilla: 8, marcada: 4, mofletudo: 2,
};
const PELO_COLORES = ['2c1b18', '2c1b18', '4a312c', '724133', 'a55728', 'b58143', 'd6b370', '9c3d1a'];
const PELO_CANOSO = 'e8e1e1';
const BARBAS = [
  'none', 'none', 'none', 'beardLight', 'beardMedium', 'beardMajestic', 'moustacheFancy', 'moustacheMagnum',
  'perilla', 'candado', 'chivita', 'barbaCorta', 'barbaCorta', 'barbaRala', 'barbaLarga', 'barbaPico',
  'bigoteChico', 'manubrio', 'chinstrap',
  'barbaCompleta', 'vanDyke', 'herradura', 'barbaRedonda', 'mostachoGrueso',
];
// Colores de ojos (el primero es el original: pupila oscura translúcida)
export const OJO_OSCURO = '2b211c';
const OJOS_COLORES = [OJO_OSCURO, '6b3f1f', 'a8742a', '4f7942', '3b82c6', '8fc1e3', '8a949c', '7a6a2a'];
const OJOS_COLORES_SORTEO = [OJO_OSCURO, OJO_OSCURO, OJO_OSCURO, OJO_OSCURO, OJO_OSCURO, '6b3f1f', '6b3f1f', '6b3f1f', '6b3f1f', 'a8742a', 'a8742a', '4f7942', '3b82c6', '8fc1e3', '8a949c', '7a6a2a'];
const DETALLES = ['ninguno', 'mejillas', 'mejillasMarcadas', 'pecas', 'pecasMejillas', 'ruborNariz', 'lunar', 'cicatrizCeja', 'cicatrizMejilla', 'curita', 'pinturaClub'];
// Los de sorteo para jugadores (curita y pintura quedan para eventos del juego)
const DETALLES_SORTEO = ['ninguno']; // por ahora sin detalles (el código de mejillas, pecas, cicatrices, etc. sigue en detallesBajo/detallesSobre)
const OJOS = ['default', 'default', 'default', 'grandes', 'chicos', 'rasgados', 'caidos'];
const MODELOS_OJOS = ['default', 'grandes', 'chicos', 'rasgados', 'caidos'];
const EXPRESIONES_OJOS = ['normal', 'happy', 'closed', 'wink', 'cry', 'hearts', 'xDizzy', 'side'];
const CEJAS = ['defaultNatural', 'defaultNatural', 'flatNatural', 'flatNatural', 'upDownNatural', 'default'];
// Solo expresiones serenas: sin gritos, muecas ni caras tristes
const BOCAS = ['serious', 'serious', 'serious', 'twinkle', 'twinkle', 'twinkle', 'default'];
const PIELES = ['f8d5b8', 'eac19b', 'd9a27c', 'b97a56', '8d5a3b', '5f3a22'];
function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const cache = new Map<string, string>();
// Detalles sobre la piel: mejillas y borde del escote de la camiseta.
// ---- Detalles de rostro (mejillas, pecas, cicatrices…) ----
const RUBOR = '#e0524d';
const espejo = (x: number) => 264 - x; // el centro de la cara está en x=132
const PECAS: [number, number][] = [[95, 136], [101, 131], [107, 137], [99, 142], [106, 143], [113, 134], [120, 131], [125, 128]];
const pecasSvg = () =>
  [...PECAS, ...PECAS.map(([x, y]) => [espejo(x), y] as [number, number])].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#8a4b2d" fill-opacity="0.5"/>`).join('');
const mejillasSvg = (rx: number, ry: number, op: number) =>
  `<ellipse cx="100" cy="147" rx="${rx}" ry="${ry}" fill="${RUBOR}" fill-opacity="${op}"/><ellipse cx="164" cy="147" rx="${rx}" ry="${ry}" fill="${RUBOR}" fill-opacity="${op}"/>`;
// Capa por debajo de nariz, ojos y pelo (recortada con la forma de la cara)
function detallesBajo(ancho: number, detalle: string, camiseta: string): string {
  let d = `<defs><clipPath id="fm-cara"><ellipse cx="132" cy="110" rx="${ancho}" ry="62"/></clipPath></defs>`;
  let f = '';
  if (detalle === 'mejillas') f = mejillasSvg(13, 8, 0.13);
  else if (detalle === 'mejillasMarcadas') f = mejillasSvg(15, 9, 0.22);
  else if (detalle === 'pecas') f = pecasSvg();
  else if (detalle === 'pecasMejillas') f = mejillasSvg(13, 8, 0.13) + pecasSvg();
  else if (detalle === 'ruborNariz') f = mejillasSvg(13, 8, 0.13) + `<ellipse cx="132" cy="131" rx="9" ry="5" fill="${RUBOR}" fill-opacity="0.22"/>`;
  else if (detalle === 'lunar') f = '<circle cx="154" cy="147" r="2.3" fill="#3b2a22" fill-opacity="0.85"/>';
  else if (detalle === 'pinturaClub') {
    const rayas = [[96, 128, 108, 123], [99, 135, 111, 130]];
    f = [...rayas, ...rayas.map(([a, b, c2, d2]) => [espejo(a), b, espejo(c2), d2])]
      .map(([a, b, c2, d2]) => `<path d="M${a} ${b}L${c2} ${d2}" stroke="${camiseta}" stroke-width="3.4" stroke-linecap="round"/>`)
      .join('');
  }
  if (f) d += `<g clip-path="url(#fm-cara)">${f}</g>`;
  // borde claro del escote de la camiseta
  d += `<path d="M97.5 198.5C98 212 114 224.5 132.5 224.5S167 212 167.5 198.5" stroke="#fff" stroke-opacity="0.9" stroke-width="5" stroke-linecap="round"/>`;
  return d;
}
// Capa por encima del pelo y las cejas (cicatrices y curitas)
function detallesSobre(detalle: string): string {
  if (detalle === 'cicatrizCeja')
    return '<path d="M114 84L109 101" stroke="#f6dcc9" stroke-width="2.6" stroke-linecap="round"/><path d="M111 88L117 90M110 93L116 95M109 98L115 99" stroke="#f6dcc9" stroke-width="1.2" stroke-linecap="round" stroke-opacity="0.8"/>';
  if (detalle === 'cicatrizMejilla')
    return '<path d="M168 138L182 154" stroke="#b8685a" stroke-width="2.2" stroke-linecap="round"/><path d="M171 145L176 141M174 149L179 145M177 153L182 149" stroke="#b8685a" stroke-width="1.1" stroke-linecap="round"/>';
  if (detalle === 'curita')
    return '<g transform="rotate(-25 94 148)"><rect x="83" y="143" width="22" height="9" rx="4.5" fill="#f1d4b3" stroke="#c9a785" stroke-width="0.8"/><rect x="90" y="143" width="8" height="9" fill="#e6c29c"/></g>';
  return '';
}
// ---- Configuración de una cara ----
export interface ConfigCara {
  forma: string; // 'default' | 'cuadrada' | 'afilada' | 'redonda' | 'alargada'
  piel: string; // hex sin #
  peloEstilo: string; // 'none' = rapado
  peloColor: string;
  barba: string; // 'none' = sin barba
  ojos: string; // modelo de ojos del jugador (permanente)
  expresion: string; // 'normal' = usa el modelo; si no, un ojo de expresión (happy, wink…) que lo reemplaza
  ojoColor: string; // color del iris (hex sin #); OJO_OSCURO = el de siempre
  ojoFondo?: boolean; // círculo blanco detrás de la pupila (esclera); por defecto sin fondo
  cejas: string;
  boca: string;
  edad: number;
  vincha: boolean;
  detalle: string; // detalle de rostro: mejillas, pecas, cicatrices… (ver OPCIONES_CARA.detalle)
}
// Opciones disponibles para el editor de caras
// Peinados que existen en el código pero están deshabilitados (para poder traerlos de vuelta)
const NO_PELO = /^(hat|hijab|turban|winterHat)/;
export const PELOS_ELIMINADOS: string[] = (() => {
  const habilitados = new Set<string>([...PELO_ESTILOS, 'sideSweptIA', 'buzzCutIA', 'bowlCutIA', 'cornrowsIA', 'middlePartIA', 'undercutIA', 'dreadsIA']);
  return Object.keys(avataaarsComponentes.top).filter((k) => !habilitados.has(k) && !NO_PELO.test(k));
})();

export const OPCIONES_CARA = {
  forma: ['default', 'cuadrada', 'afilada', 'redonda', 'alargada', 'ancha', 'estrecha', 'huevo', 'pera', 'barbilla', 'marcada', 'mofletudo', 'orejasGrandes', 'orejasChicas'],
  peloEstilo: [...Array.from(new Set(PELO_ESTILOS)), 'sideSweptIA', 'buzzCutIA', 'bowlCutIA', 'cornrowsIA', 'middlePartIA', 'undercutIA', 'dreadsIA'], // los 'IA' son la versión hecha por la otra IA, solo para comparar
  barba: ['none', 'beardLight', 'beardMedium', 'beardMajestic', 'moustacheFancy', 'moustacheMagnum', 'perilla', 'candado', 'chivita', 'barbaCorta', 'barbaRala', 'barbaLarga', 'barbaPico', 'bigoteChico', 'manubrio', 'chinstrap', 'barbaCompleta', 'vanDyke', 'herradura', 'barbaRedonda', 'mostachoGrueso'],
  ojos: MODELOS_OJOS,
  expresion: EXPRESIONES_OJOS,
  cejas: Object.keys(avataaarsComponentes.eyebrows),
  boca: Object.keys(avataaarsComponentes.mouth),
  pieles: PIELES,
  ojosColores: OJOS_COLORES,
  detalle: DETALLES,
  pelos: [...PELO_COLORES.filter((c, i, a) => a.indexOf(c) === i), PELO_CANOSO, '000000', 'f2d98c'],
};
// Dibuja una cara (SVG en data URI) a partir de su configuración
// Ojos 'side': la línea del párpado queda negra y solo la pupila (los circulitos) lleva el color del jugador
function ladoColor(seccion: string, color: string): string {
  const d = seccion.match(/<path d="([^"]*)"/)?.[1];
  if (!d) return seccion;
  const circ = [31.9, 89.9].map((x) => `<circle cx="${x}" cy="24" r="6" fill="#${color}"/>`).join('');
  return seccion.replace(/<\/g>\s*$/, '') + `<clipPath id="ls"><path d="${d}"/></clipPath><g clip-path="url(#ls)">${circ}</g></g>`;
}
export type ParteCara = 'cabeza' | 'cuello' | 'atras';
// Altura (en el lienzo de 280 de la cara) desde la que el pelo largo pasa por detrás del cuello
const CORTE_PELO = 190;
// 'cabeza' = cabeza sin el pelo que cae por debajo del mentón; 'atras' = cabeza completa (de ahí sale ese pelo, que va detrás del cuerpo); 'cuello' = cuello y pecho sin pelo
export const corteLocalPelo = (seed: number): number => 2 + 0.5303 * (CORTE_PELO + (DY_CARA[configDeSemilla(seed).forma] ?? 0)) - 4.24; // en el lienzo de 140 de la imagen
// parte: 'cuello' = cabeza con cuello y pecho de piel (va debajo de la camiseta); 'cabeza' = solo la cabeza, sin cuello (va encima)
export function svgCara(cfg: ConfigCara, colorCamiseta: string, parte?: ParteCara): string {
  const opciones: Record<string, unknown> = {
    seed: 'fm',
    style: ['default'],
    clothing: ['shirtCrewNeck'],
    clothesColor: [colorCamiseta.replace('#', '')],
    base: [cfg.forma],
    skinColor: [cfg.piel],
    hairColor: [cfg.peloColor],
    facialHairColor: [cfg.peloColor],
    eyes: [cfg.expresion && cfg.expresion !== 'normal' ? cfg.expresion : cfg.ojos],
    eyebrows: [cfg.cejas],
    mouth: [cfg.boca],
    top: cfg.peloEstilo === 'none' ? ['shortFlat'] : [cfg.peloEstilo],
    topProbability: cfg.peloEstilo === 'none' || parte === 'cuello' ? 0 : 100,
    facialHair: cfg.barba === 'none' ? ['beardLight'] : [cfg.barba],
    facialHairProbability: cfg.barba === 'none' ? 0 : 100,
    accessories: ['round'],
    accessoriesProbability: 0, // sin anteojos
  };
  let svg = createAvatar(avataaars, opciones as never).toString();
  // Pelo, barba y vincha se ensanchan o angostan según el ancho del cráneo (si no, a las caras finas les quedan grandes)
  const ancho = ANCHO_CARA[cfg.forma] ?? 56;
  const escala = `translate(132 0) scale(${(ancho / 56).toFixed(3)} 1) translate(-132 0)`;
  if (ancho !== 56) {
    svg = svg.replace('<g transform="translate(-1)">', `<g transform="${escala} translate(-1)">`);
  }
  // la barba acompaña la caída del mentón (estirada en vertical desde la altura del bigote)
  const dy = DY_CARA[cfg.forma] ?? 0;
  const estiraY = dy ? ` translate(0 70) scale(1 ${((122 + dy - 70) / (122 - 70)).toFixed(3)}) translate(0 -70)` : '';
  if (ancho !== 56 || dy) svg = svg.replace('<g transform="translate(49 72)">', `<g transform="${ancho !== 56 ? escala + ' ' : ''}translate(49 72)${estiraY}">`);
  // pelo largo que pasa por detrás de la cabeza (antes del dibujo de la cabeza)
  // (los de peinadosIA.js usan las coordenadas del grupo de pelo, que está corrido 1px respecto de la cabeza)
  const atrasIA = cfg.peloEstilo.endsWith('IA') ? pelosAtrasIA[cfg.peloEstilo.slice(0, -2)] : undefined;
  const atras = pelosAtras[cfg.peloEstilo];
  const capaAtras = atrasIA ? `<g transform="translate(-1)">${atrasIA('#' + cfg.peloColor)}</g>` : atras ? atras(cfg.peloColor) : '';
  if (capaAtras && parte !== 'cuello') svg = svg.replace('<path d="M132 36', `<g${parte === 'cabeza' ? ' clip-path="url(#hcut)"' : ''}><g transform="${escala}">${capaAtras}</g></g><path d="M132 36`);
  // vincha de jugador (sobre el pelo, antes de los accesorios)
  if (cfg.vincha)
    svg = svg.replace(
      '<g transform="translate(62 42)">',
      `<path transform="translate(132 0) scale(${(ancho / 56).toFixed(3)} 1) translate(-132 0)" d="M78 86C102 74 164 74 188 86L188 96C164 84 102 84 78 96Z" fill="#fff" fill-opacity="0.92"/><g transform="translate(62 42)">`,
    );
  // chinstrap y barbas de sombra (corta / rala): se dibujan siguiendo el contorno real de la mandíbula de cada forma de cara
  let chin = '';
  const opacidadSombra = cfg.barba === 'barbaCorta' ? 0.6 : cfg.barba === 'barbaRala' ? 0.3 : 0;
  const d = cfg.barba === 'chinstrap' || opacidadSombra ? svg.match(/<path d="(M132 36[^"]*)"/)?.[1] : undefined;
  if (d && cfg.barba === 'chinstrap') {
    chin = `<defs><clipPath id="cc"><path d="${d}"/></clipPath><clipPath id="cr"><rect x="0" y="142" width="280" height="${39 + dy}"/></clipPath></defs><g clip-path="url(#cc)" fill="none" stroke="#${cfg.peloColor}" stroke-linejoin="round" stroke-linecap="round"><g clip-path="url(#cr)"><path d="${d}" stroke-width="14"/></g><path d="M107 ${177 + dy}Q132 ${190 + dy} 157 ${177 + dy}" stroke-width="7"/></g>`;
  } else if (d) {
    chin = `<defs><clipPath id="cc"><path d="${d}"/></clipPath><clipPath id="cr"><rect x="0" y="138" width="280" height="${43 + dy}"/></clipPath><linearGradient id="sg" gradientUnits="userSpaceOnUse" x1="0" y1="138" x2="0" y2="${172 + dy}"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="sm"><rect x="0" y="138" width="280" height="${43 + dy}" fill="url(#sg)"/></mask></defs><g opacity="${opacidadSombra}"><g clip-path="url(#cc)" fill="none" stroke="#${cfg.peloColor}" stroke-linejoin="round" stroke-linecap="round"><g clip-path="url(#cr)" mask="url(#sm)"><path d="${d}" stroke-width="26"/></g><path d="M107 ${176 + dy}Q132 ${192 + dy} 157 ${176 + dy}" stroke-width="12"/></g><path transform="${ancho !== 56 ? escala + ' ' : ''}translate(49 72)" d="M62 74C72 68 83 74 83 74S94 68 104 74C100 82 94 82 83 80C72 82 66 82 62 74Z" fill="#${cfg.peloColor}"/></g>`;
  }
  // color de ojos: tiñe las pupilas/iris del grupo de ojos (el color oscuro original queda como estaba)
  // con happy, closed y xDizzy los ojos quedan negros (original), sin importar el color del jugador;
  // en wink el ojo guiñado queda negro y el ojo abierto lleva el color del jugador
  const ojosNegros = ['happy', 'closed', 'xDizzy'].includes(cfg.expresion);
  if (cfg.ojoColor && cfg.ojoColor !== OJO_OSCURO && !ojosNegros) {
    const ini = svg.indexOf('<g transform="translate(76 90)">');
    const fin = svg.indexOf('<g transform="translate(76 82)">', ini);
    if (ini >= 0 && fin > ini)
      svg =
        svg.slice(0, ini) +
        (cfg.expresion === 'side'
          ? ladoColor(svg.slice(ini, fin), cfg.ojoColor)
          : cfg.expresion === 'wink'
          ? svg.slice(ini, fin).replace('<path d="M36 22a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z"/>', `<path fill="#${cfg.ojoColor}" fill-opacity="1" d="M36 22a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z"/>`)
          : svg.slice(ini, fin).replace(/fill="#000" fill-opacity="\.[67]"/g, `fill="#${cfg.ojoColor}"`)) +
        svg.slice(fin);
  }
  // fondo blanco del ojo (esclera): un círculo/elipse algo más grande que la pupila de cada modelo
  if (cfg.ojoFondo && (!cfg.expresion || cfg.expresion === 'normal')) {
    const ini = svg.indexOf('<g transform="translate(76 90)">');
    if (ini >= 0) {
      const f = 'fill="#fff" stroke="#000" stroke-opacity=".18" stroke-width=".8"';
      const redondo = (r: number) => `<circle cx="30" cy="22" r="${r}" ${f}/><circle cx="82" cy="22" r="${r}" ${f}/>`;
      const rasgado = (rot: number) => `<ellipse cx="30" cy="22" rx="13" ry="9" transform="rotate(${rot} 30 22)" ${f}/><ellipse cx="82" cy="22" rx="13" ry="9" transform="rotate(${-rot} 82 22)" ${f}/>`;
      const fondo =
        cfg.ojos === 'grandes' ? redondo(13)
        : cfg.ojos === 'chicos' ? redondo(9.5)
        : cfg.ojos === 'rasgados' ? rasgado(8)
        : cfg.ojos === 'caidos' ? rasgado(-8)
        : redondo(11);
      svg = svg.slice(0, ini) + `<g transform="translate(76 90)">${fondo}</g>` + svg.slice(ini);
    }
  }
  svg = svg.replace('<g transform="translate(78 134)">', chin + detallesBajo(ancho, cfg.detalle ?? 'ninguno', colorCamiseta) + '<g transform="translate(78 134)">');
  const sobre = detallesSobre(cfg.detalle ?? 'ninguno');
  if (sobre) svg = svg.replace('<g transform="translate(62 42)">', sobre + '<g transform="translate(62 42)">');
  if (parte === 'cabeza') {
    // el pelo que cae por debajo del mentón se recorta: esa parte se dibuja aparte, detrás del cuerpo
    const marca = '<g transform="translate(62 42)">';
    const ini = svg.indexOf(marca);
    if (ini >= 0) {
      let prof = 0, fin = -1;
      const re = /<g[\s>]|<\/g>/g;
      re.lastIndex = ini;
      for (let m = re.exec(svg); m; m = re.exec(svg)) {
        prof += m[0] === '</g>' ? -1 : 1;
        if (prof === 0) { fin = m.index + 4; break; }
      }
      if (fin > 0) svg = svg.slice(0, ini) + '<g clip-path="url(#hcut)">' + svg.slice(ini, fin) + '</g>' + svg.slice(fin);
    }
    svg = svg.replace(/(<svg[^>]*>)/, `$1<defs><clipPath id="hcut"><rect x="-200" y="-200" width="700" height="${CORTE_PELO + dy + 200}"/></clipPath></defs>`);
  }
  if (parte) {
    // Solo cabeza y cuello: se saca la ropa y el cuello de camiseta que trae el dibujo (el cuerpo completo trae la suya)
    svg = svg.replace(/<g transform="translate\(0 170\)">[\s\S]*?<\/g>/, '');
    svg = svg.replace(/<path d="M97\.5 198\.5C98 212[^>]*\/>/, '');
    const hombros = 'h-4a72 72 0 0 0-72 72v9h200v-9a72 72 0 0 0-72-72h-4'; // igual en todas las formas de cara
    if (parte === 'cuello') svg = svg.replace(hombros, 'l-4 6v12q0 10-23 22v60h102v-60q-23-12-23-22v-12l-4-6'); // cuello que se abre hacia el pecho
    else {
      svg = svg.replace(hombros, 'q12 8 24 8t24-8'); // la cabeza termina en el mentón
      // el dibujo trae un cuello corto debajo del mentón: se saca y la cara termina en el contorno de la mandíbula
      svg = svg.replace(/V\d+(?:\.\d+)?q12 8 24 8t24-8V(\d+(?:\.\d+)?)/, (_, b) => `Q132 ${(Number(b) + 5).toFixed(2)} 156 ${b}`);
      svg = svg.replace(/<path d="M108 180\.61v8[^>]*\/>/, '');
    }
  }
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
// Cara de un jugador a partir de su semilla (siempre la misma)
export function configDeSemilla(seed: number): ConfigCara {
  const r = mulberry32(seed);
  const pick = <T,>(a: T[]): T => a[Math.floor(r() * a.length)];
  const edad = 18 + Math.floor(r() * 20);
  let peloColor = pick(PELO_COLORES);
  if (edad >= 33 && r() < 0.6) peloColor = PELO_CANOSO;
  const peloEstilo = pick(PELO_ESTILOS);
  const barba = edad >= 22 ? pick(BARBAS) : 'none';
  const forma = pick(FORMAS_CARA);
  const piel = pick(PIELES);
  const ojos = pick(OJOS);
  const cejas = pick(CEJAS);
  const boca = pick(BOCAS);
  const vincha = r() < 0.08;
  const ojoColor = pick(OJOS_COLORES_SORTEO);
  const detalle = pick(DETALLES_SORTEO);
  return { forma, piel, peloEstilo, peloColor, barba, ojos, expresion: 'normal', ojoColor, ojoFondo: true, cejas, boca, edad, vincha, detalle };
}
// Misma semilla + mismo color de camiseta = siempre la misma cara (se guarda en memoria para no regenerarla).
export function srcCara(seed: number, colorCamiseta: string, parte?: ParteCara): string {
  const clave = `${seed}|${colorCamiseta}${parte ? `|${parte}` : ''}`;
  const guardada = cache.get(clave);
  if (guardada) return guardada;
  const src = svgCara(configDeSemilla(seed), colorCamiseta, parte);
  cache.set(clave, src);
  return src;
}
// Para sortear una cara completa en el editor
export function configAleatoria(): ConfigCara {
  return configDeSemilla(Math.floor(Math.random() * 1e9));
}
