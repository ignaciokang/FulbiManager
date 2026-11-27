// Modelos de ojos propios de FulbiManager (forma permanente de cada jugador). Las expresiones (happy, wink…) se aplican aparte.
// Coordenadas locales del grupo de ojos: centros en (30,22) y (82,22). Mismo relleno que el ojo 'default' para poder teñirlos.
const R = '#000" fill-opacity=".6';
const par = (forma) => `<g fill="${R}">${forma(30, 1)}${forma(82, -1)}</g>`;
export const eyesNuevos = {
    grandes: () => par((x) => `<circle cx="${x}" cy="22" r="8"/>`),
    chicos: () => par((x) => `<circle cx="${x}" cy="22" r="4.5"/>`),
    rasgados: () => par((x, s) => `<ellipse cx="${x}" cy="22" rx="8" ry="4.6" transform="rotate(${8 * s} ${x} 22)"/>`),
    caidos: () => par((x, s) => `<ellipse cx="${x}" cy="22" rx="8" ry="4.6" transform="rotate(${-8 * s} ${x} 22)"/>`),
};
