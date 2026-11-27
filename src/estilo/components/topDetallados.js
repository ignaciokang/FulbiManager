import { escape } from '@dicebear/core';
// Peinados con más detalle (capas, sombras y reflejos), inspirados en una referencia hecha con IA.
// Coordenadas del grupo de pelo (centro de la cara en x=133).
const C = (colors) => escape.xml(`${colors.hair}`);
const sombra = (d, o = 0.2) => `<path d="${d}" fill="#000" fill-opacity="${o}"/>`;
const brillo = (d, o = 0.2) => `<path d="${d}" stroke="#fff" stroke-opacity="${o}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
const hebra = (d, o = 0.22) => `<path d="${d}" stroke="#000" stroke-opacity="${o}" stroke-width="2.5" stroke-linecap="round" fill="none"/>`;
const relleno = (d, c, o = 1) => `<path d="${d}" fill="${c}"${o < 1 ? ` fill-opacity="${o}"` : ''}/>`;
const espejo = (s) => `<g transform="translate(266 0) scale(-1 1)">${s}</g>`;
const par = (s) => s + espejo(s); // dibuja el lado izquierdo y su espejo
const circulos = (lista, c, r0 = 1) =>
    lista.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * r0}" fill="${c}"/>`).join('');
const sombraCirc = (lista) => lista.map(([x, y, r]) => `<circle cx="${x + 2}" cy="${y + 3}" r="${r * 0.62}" fill="#000" fill-opacity=".14"/>`).join('');
// puntos sobre un arco para armar rulos
function arco(cx, cy, rx, ry, a0, a1, n, r) {
    const out = [];
    for (let i = 0; i < n; i++) {
        const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
        out.push([Math.round(cx + rx * Math.cos(a)), Math.round(cy + ry * Math.sin(a)), r]);
    }
    return out;
}
const RULOS_CORTOS = [...arco(133, 78, 56, 46, 190, 350, 12, 15), ...arco(133, 80, 38, 28, 200, 340, 8, 15), [76, 100, 12], [190, 100, 12], [84, 84, 13], [182, 84, 13]];
const RULOS_PERM = [
    ...arco(133, 72, 62, 54, 185, 355, 13, 16),
    ...arco(133, 74, 40, 34, 200, 340, 8, 15),
    [66, 104, 14], [200, 104, 14], [62, 126, 14], [204, 126, 14], [66, 148, 13], [200, 148, 13], [74, 168, 11], [192, 168, 11],
];
export const topDetallados = {
    sideSwept: (_, c) => {
        const h = C(c);
        const base = 'M84 124C70 100 64 58 98 34C126 14 172 18 188 50C196 66 192 90 190 108C188 92 184 82 176 76C166 70 154 68 142 74C122 82 102 90 94 106C90 114 88 120 84 124Z';
        return relleno(base, h) + sombra('M94 106C102 90 122 82 142 74C154 68 166 70 176 76C166 76 152 78 140 86C124 94 108 100 94 106Z') +
            brillo('M100 54C116 40 140 34 164 38') + brillo('M96 68C112 54 134 50 158 54', 0.14) + hebra('M120 80C134 70 150 66 164 68');
    },
    buzzCut: (_, c) => {
        const h = C(c);
        return relleno('M77 106C72 62 98 32 133 32S194 62 189 106C187 90 183 80 177 72C150 62 116 62 89 72C83 80 79 90 77 106Z', h, 0.92) +
            par(relleno('M77 106C79 92 83 82 89 74L97 78C93 90 91 98 91 108Z', h, 0.28)) +
            brillo('M100 50C118 42 148 42 166 50', 0.12);
    },
    wolfCut: (_, c) => {
        const h = C(c);
        const flequillo = 'M72 112C58 56 92 16 134 16S210 56 196 112C192 92 186 78 176 70L170 80L162 70L152 82L142 70L132 84L122 70L112 82L102 70L94 80L88 72C80 82 76 96 72 112Z';
        const lado = 'M78 98C62 126 58 152 64 176L74 162L78 184L92 152C86 134 90 116 94 102Z';
        return relleno(flequillo, h) + par(relleno(lado, h)) + sombra('M88 72L94 80L102 70L112 82L122 70L132 84L142 70L152 82L162 70L170 80L176 70C168 84 150 88 133 88C116 88 98 84 88 72Z', 0.18) +
            brillo('M96 44C116 28 150 28 172 44') + hebra('M84 120C80 134 78 148 78 162') + hebra('M182 120C186 134 188 148 188 162');
    },
    bowlCut: (_, c) => {
        const h = C(c);
        return relleno('M78 106C68 52 98 22 133 22S198 52 188 106L186 98L186 84C162 92 104 92 80 84L80 98Z', h) +
            hebra('M98 34C96 52 96 70 98 88') + hebra('M116 28C114 48 114 68 116 90') + hebra('M133 24C133 48 133 68 133 92') +
            hebra('M150 28C152 48 152 68 150 90') + hebra('M168 34C170 52 170 70 168 88') + brillo('M96 40C116 28 150 28 170 40') +
            sombra('M80 84C104 92 162 92 186 84L186 90C162 98 104 98 80 90Z', 0.22);
    },
    cornrows: (_, c) => {
        const h = C(c);
        const piel = escape.xml(`${c.skin}`);
        const surcos = [
            'M96 74C92 60 94 48 100 40', 'M108 70C106 56 108 44 114 34', 'M121 68C120 54 121 42 125 32', 'M133 67C133 54 133 42 133 30',
            'M145 68C146 54 145 42 141 32', 'M158 70C160 56 158 44 152 34', 'M170 74C174 60 172 48 166 40',
        ];
        return relleno('M77 106C72 62 98 30 133 30S194 62 189 106C187 90 183 80 177 72C150 62 116 62 89 72C83 80 79 90 77 106Z', h) +
            surcos.map((d) => `<path d="${d}" stroke="${piel}" stroke-opacity=".55" stroke-width="3" stroke-linecap="round" fill="none"/>`).join('') +
            surcos.map((d) => hebra(d.replace(/(\d+)(?=C|\s|$)/, '$1'), 0)).join('') +
            brillo('M96 50C116 38 150 38 170 50', 0.12);
    },
    middlePart: (_, c) => {
        const h = C(c);
        return relleno('M70 122C56 62 92 20 133 20S210 62 196 122C192 126 186 118 184 108C180 90 168 76 150 72C142 70 136 68 133 66C130 68 124 70 116 72C98 76 86 90 82 108C80 118 74 126 70 122Z', h) +
            hebra('M133 66C130 52 128 40 126 28') + hebra('M92 70C86 56 90 44 100 36') + hebra('M174 70C180 56 176 44 166 36') +
            brillo('M96 46C112 32 130 30 148 34') + brillo('M150 36C164 40 174 50 178 62', 0.14) +
            sombra('M82 108C86 90 98 76 116 72C108 82 100 92 98 112C92 116 86 114 82 108Z', 0.14);
    },
    messyHair: (_, c) => {
        const h = C(c);
        return relleno('M76 112L70 86L80 78L74 58L90 54L92 36L110 40L116 22L132 32L144 18L156 34L172 26L176 44L192 48L186 68L196 84L186 92L190 112C188 96 184 86 176 80L168 88L158 76L148 88L138 74L126 86L114 76L106 88L96 80C86 88 80 100 76 112Z', h) +
            hebra('M104 44C112 52 114 60 112 70') + hebra('M132 36C134 48 136 58 134 68') + hebra('M160 40C156 52 154 60 156 70') + brillo('M92 58C104 50 118 48 128 50', 0.18);
    },
    fauxHawk: (_, c) => {
        const h = C(c);
        return relleno('M77 106C72 66 98 40 133 40S194 66 189 106C187 90 183 80 177 74C150 66 116 66 89 74C83 80 79 90 77 106Z', h, 0.92) +
            relleno('M110 74C104 52 114 30 126 4C130 20 136 12 138 22C152 36 160 54 156 74C150 62 142 56 133 54C124 56 116 62 110 74Z', h) +
            hebra('M122 30C120 44 120 56 122 66') + hebra('M138 30C142 44 144 56 142 66') + brillo('M124 14C130 24 136 32 142 40', 0.2);
    },
    curlyHair: (_, c) => {
        const h = C(c);
        return circulos(RULOS_CORTOS, h) + sombraCirc(RULOS_CORTOS) + relleno('M84 100C84 66 108 56 133 56S182 66 182 100C170 80 156 74 133 74S96 80 84 100Z', h);
    },
    permHair: (_, c) => {
        const h = C(c);
        return circulos(RULOS_PERM, h) + sombraCirc(RULOS_PERM) + relleno('M84 108C84 70 108 60 133 60S182 70 182 108C172 82 156 76 133 76S94 82 84 108Z', h) +
            hebra('M133 76C130 66 130 60 132 54');
    },
    mullet: (_, c) => {
        const h = C(c);
        const flequillo = 'M76 108C66 58 94 28 133 28S200 58 190 108L188 88L182 98L176 82L168 94L160 80L150 92L142 78L132 90L122 78L114 92L104 80L96 94L88 84L82 98Z';
        const lado = 'M78 102C66 124 64 148 68 170L78 156L82 174L92 146C86 130 88 114 92 104Z';
        return relleno('M108 32L102 12L120 24L124 4L138 24L152 8L152 32Z', h) + relleno(flequillo, h) + par(relleno(lado, h)) +
            sombra('M88 84L96 94L104 80L114 92L122 78L132 90L142 78L150 92L160 80L168 94L176 82L182 98C170 90 150 88 133 88C116 88 98 90 88 84Z', 0.16) + brillo('M98 46C118 34 148 34 168 46', 0.16);
    },
    undercut: (_, c) => {
        const h = C(c);
        return par(relleno('M77 112C75 96 78 84 84 78L92 82C88 92 86 102 86 112Z', h, 0.38)) +
            relleno('M82 108C74 84 70 60 90 40C112 18 160 14 184 36C198 50 196 76 186 104C184 90 180 80 172 74C150 62 118 64 96 80C90 88 86 98 82 108Z', h) +
            brillo('M96 52C116 34 150 28 176 40') + brillo('M104 66C124 50 150 44 176 54', 0.14) + hebra('M92 78C108 66 128 62 146 64');
    },
    balding: (_, c) => {
        const h = C(c);
        return par(relleno('M78 114C72 94 74 76 84 64L92 76C88 88 88 100 90 114Z', h)) +
            relleno('M112 56C120 44 146 44 154 56C146 54 140 60 133 66C126 60 120 54 112 56Z', h) + hebra('M120 54C126 52 138 52 146 54');
    },
    dreads: (_, c) => {
        const h = C(c);
        const rizos = [...arco(133, 74, 60, 50, 188, 352, 14, 8), ...arco(133, 78, 48, 40, 192, 348, 12, 8), ...arco(133, 82, 34, 28, 200, 340, 8, 8)];
        const colgantes = [[74, 104], [70, 116], [78, 124], [192, 104], [196, 116], [188, 124]];
        return relleno('M78 108C72 64 98 38 133 38S194 64 188 108C186 90 182 80 176 74C150 64 116 64 90 74C84 80 80 90 78 108Z', h) +
            circulos(rizos, h) + circulos(rizos, '#000', 0.5).replace(/fill="#000"/g, 'fill="#000" fill-opacity=".16"') +
            colgantes.map(([x, y]) => `<rect x="${x - 5}" y="${y - 8}" width="10" height="26" rx="5" fill="${h}"/>`).join('');
    },
    shaggy: (_, c) => {
        const h = C(c);
        const flequillo = 'M72 112C56 58 92 16 134 16S212 58 196 112L190 96L186 106L180 88L170 100L162 84L152 96L144 82L134 94L124 82L114 94L104 84L96 98L88 86L82 104Z';
        const lado = 'M76 100C60 126 58 154 66 178L76 164L82 186L94 152C88 134 90 118 94 106Z';
        return relleno(flequillo, h) + par(relleno(lado, h)) + sombra('M84 104L90 90L98 98L106 84L116 94L124 82L134 94L144 82L152 96L162 84L170 100L180 88L186 108C170 96 150 92 133 92C116 92 98 96 84 104Z', 0.16) +
            brillo('M92 40C112 24 154 24 176 40') + hebra('M86 124C82 140 80 154 82 170') + hebra('M180 124C184 140 186 154 184 170');
    },
};
