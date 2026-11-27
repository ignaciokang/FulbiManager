import { base } from './base.js';
// Formas de cara propias de FulbiManager. Se redibuja el contorno de la cabeza:
//   W  = medio ancho del cráneo (56 es el original)
//   eo = cuánto sobresalen las orejas
//   j  = curva de la mandíbula [c1x, c1y, c2x, c2y] (relativa al punto donde termina la oreja)
//   dy = cuánto baja el mentón
function forma({ W = 56, eo = 10, j = [3.7, 21, 16.7, 36], dy = 0 }) {
    const [c1x, c1y, c2x, c2y] = j;
    const f = (n) => Number(n.toFixed(2));
    const xl = 132 - W;
    const dx = W - 24.3; // desde el final de la oreja hasta el cuello (x = 108)
    const fin = 44.73 + dy;
    const izq = `M132 36A${W} 56 0 0 0 ${xl} 92V98.17A12 12 0 0 0 ${f(xl - eo)} 110V124A12 12 0 0 0 ${f(xl + 0.3)} 135.88c${c1x} ${c1y} ${c2x} ${c2y} ${f(dx)} ${f(fin)}V199.01`;
    const der = `V${f(180.61 + dy)}c${f(dx - c2x)} ${f(c2y - fin)} ${f(dx - c1x)} ${f(c1y - fin)} ${f(dx)} -${f(fin)}A12 12 0 0 0 ${f(132 + W + eo)} 124V110A12 12 0 0 0 ${f(132 + W)} 98.17V92A${W} 56 0 0 0 132 36Z`;
    return (components, colors) => {
        const s = base.default(components, colors);
        const a = s.indexOf('M132 36');
        const m = s.indexOf('h-4a72');
        const r = s.indexOf('v-18.39');
        const z = s.indexOf('Z"', r) + 1;
        return s.slice(0, a) + izq + s.slice(m, r) + der + s.slice(z);
    };
}
export const baseNuevos = {
    cuadrada: forma({ j: [0.2, 27, 9.5, 44.73] }),
    afilada: forma({ j: [5, 19, 17, 38] }),
    redonda: forma({ j: [2, 24, 14, 44.73], dy: 3 }),
    alargada: forma({ j: [4, 24, 17, 40], dy: 7 }),
    ancha: forma({ W: 62, eo: 9, j: [1, 26, 14, 44.73], dy: 2 }),
    estrecha: forma({ W: 49, eo: 11, j: [6, 22, 17, 40], dy: 4 }),
    huevo: forma({ W: 53, j: [8, 26, 22, 44], dy: 9 }),
    pera: forma({ W: 50, eo: 10, j: [-4, 22, 6, 44.73], dy: 2 }),
    barbilla: forma({ W: 57, j: [0, 30, 8, 46], dy: 8 }),
    marcada: forma({ W: 58, j: [-1, 30, 5, 44.73], dy: 4 }),
    mofletudo: forma({ W: 60, j: [-3, 26, 8, 44.73], dy: 2 }),
    orejasGrandes: forma({ eo: 17, j: [3.7, 21, 16.7, 36] }),
    orejasChicas: forma({ eo: 4, j: [3.7, 21, 16.7, 36] }),
};
