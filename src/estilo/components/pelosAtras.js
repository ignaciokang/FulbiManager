// Pelo que pasa por DETRÁS de la cabeza (se dibuja antes que la cara; el cuello y los hombros lo tapan).
// Coordenadas del dibujo base (centro de la cara en x=132). Recibe el color de pelo en hex sin '#'.
const masa = (d, color) => `<path d="${d}" fill="#${color}"/><path d="${d}" fill="#000" fill-opacity=".16"/>`;
export const pelosAtras = {
    melenaMedia: (c) => masa('M66 70C54 100 54 150 62 196L74 206H190L202 196C210 150 210 100 198 70C190 40 160 28 132 28C104 28 74 40 66 70Z', c),
    melenaLarga: (c) => masa('M64 70C48 106 48 160 56 214L80 232H184L208 214C216 160 216 106 200 70C190 40 160 28 132 28C104 28 74 40 64 70Z', c),
    ondasMedias: (c) => masa('M66 70C54 96 62 112 56 134C50 156 64 176 60 204L74 210C80 200 90 206 100 206H164C174 206 184 200 190 210L204 204C200 176 214 156 208 134C202 112 210 96 198 70C190 40 160 28 132 28C104 28 74 40 66 70Z', c),
    rulosMedios: (c) =>
        `<g fill="#${c}"><circle cx="64" cy="100" r="16"/><circle cx="200" cy="100" r="16"/><circle cx="58" cy="128" r="16"/><circle cx="206" cy="128" r="16"/><circle cx="60" cy="156" r="15"/><circle cx="204" cy="156" r="15"/><circle cx="66" cy="182" r="14"/><circle cx="198" cy="182" r="14"/><circle cx="76" cy="204" r="12"/><circle cx="188" cy="204" r="12"/><rect x="70" y="60" width="124" height="120" rx="40"/></g><g fill="#000" fill-opacity=".16"><circle cx="64" cy="100" r="16"/><circle cx="200" cy="100" r="16"/><circle cx="58" cy="128" r="16"/><circle cx="206" cy="128" r="16"/><circle cx="60" cy="156" r="15"/><circle cx="204" cy="156" r="15"/><circle cx="66" cy="182" r="14"/><circle cx="198" cy="182" r="14"/><circle cx="76" cy="204" r="12"/><circle cx="188" cy="204" r="12"/></g>`,
    colaCaballo: (c) =>
        masa('M150 96C192 104 218 146 210 198C206 216 190 224 182 212C192 170 176 134 146 120Z', c) +
        `<circle cx="154" cy="104" r="6" fill="#e11d48"/>`,
    cortinas: (c) => masa('M68 80C58 110 62 140 72 162H192C202 140 206 110 196 80C186 40 150 28 132 28C114 28 78 40 68 80Z', c),
    surfero: (c) => masa('M66 76C52 110 56 150 52 184L66 176L70 200L84 186L96 204L110 190H154L168 204L180 186L194 200L198 176L212 184C208 150 212 110 198 76C190 40 160 28 132 28C104 28 74 40 66 76Z', c),
    pelosOreja: (c) => masa('M68 78C60 106 64 140 76 158H188C200 140 204 106 196 78C188 40 160 28 132 28C104 28 76 40 68 78Z', c),
    // estilo shag
    shagCentro: (c) => masa('M68 76C58 108 60 146 70 176H194C204 146 206 108 196 76C186 40 160 28 132 28C104 28 78 40 68 76Z', c),
    shagRocker: (c) => masa('M62 70C44 106 44 164 54 220L80 236H184L210 220C220 164 220 106 202 70C190 38 160 26 132 26C104 26 74 38 62 70Z', c),
    // estilos detallados
    wolfCut: (c) => masa('M64 70C48 106 50 150 58 188L76 198H188L206 188C214 150 216 106 200 70C190 38 160 26 132 26C104 26 74 38 64 70Z', c),
    mullet: (c) => masa('M64 76C54 110 58 160 54 202L74 192L80 214L92 196L108 212H158L174 196L186 214L192 192L212 202C208 160 212 110 202 76C190 40 160 28 132 28C104 28 74 40 64 76Z', c),
    shaggy: (c) => masa('M62 70C46 108 48 156 58 192L78 204H188L208 192C218 156 220 108 204 70C190 38 160 26 132 26C104 26 74 38 62 70Z', c),
    permHair: (c) => masa('M62 100C50 130 52 168 66 196L90 206H176L200 196C214 168 216 130 204 100C196 60 170 40 132 40C94 40 68 60 62 100Z', c),
    // mechones laterales de shagLateral: van detrás del rostro (coordenadas del grupo de pelo, corridas 1px)
    shagLateral: (c) => `<g transform="translate(-1)">${masa('M80 96C62 120 56 146 62 170L72 156L76 178L92 142C86 126 86 112 90 100ZM186 96C204 120 210 146 204 170L194 156L190 178L174 142C180 126 180 112 176 100Z', c)}</g>`,

    // ---- nuevos: familia mullet y dreads (coordenadas del grupo de pelo) ----
    mulletPuas: (c) => `<g transform="translate(-1)">${masa('M72 92C60 130 60 176 66 212L78 202L88 222L100 206H166L178 222L188 202L200 212C206 176 206 130 194 92C186 56 160 40 133 40C106 40 80 56 72 92Z', c)}</g>`,
    mulletRizado: (c) => `<g transform="translate(-1)" fill="#${c}">${[[70,110],[64,134],[66,158],[72,182],[84,200],[102,208],[133,212],[164,208],[182,200],[194,182],[200,158],[202,134],[196,110]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="15"/>`).join('')}<path d="M72 100H194L190 200H76Z"/></g><g transform="translate(-1)" fill="#000" fill-opacity=".14">${[[70,110],[64,134],[66,158],[72,182],[84,200],[102,208],[133,212],[164,208],[182,200],[194,182],[200,158],[202,134],[196,110]].map(([x,y]) => `<circle cx="${x+3}" cy="${y+4}" r="9"/>`).join('')}</g>`,
    mulletFlequillo: (c) => `<g transform="translate(-1)">${masa('M68 84C56 130 58 184 68 224L84 232H182L198 224C208 184 210 130 198 84C190 44 160 30 133 30C106 30 76 44 68 84Z', c)}</g>`,
    dreadsLargos: (c) => { const L = [[84,80,76,214],[98,70,96,226],[112,64,114,232],[122,62,124,236]]; const R = L.map(([x1,y1,x2,y2]) => [266-x1,y1,266-x2,y2]); const ds = [...L,...R].map(([a,b,e,f]) => `<path d="M${a} ${b}C${a-8} ${b+50} ${e+8} ${f-60} ${e} ${f}"/>`).join(''); return `<g transform="translate(-1)"><g fill="none" stroke="#${c}" stroke-width="13" stroke-linecap="round">${ds}</g><g fill="none" stroke="#000" stroke-opacity=".3" stroke-width="13" stroke-dasharray="1 8">${ds}</g></g>`; },
    dreadsRecogidos: (c) => { const L = [[84,86,72,170],[98,76,92,184],[112,70,110,190]]; const R = L.map(([x1,y1,x2,y2]) => [266-x1,y1,266-x2,y2]); const ds = [...L,...R].map(([a,b,e,f]) => `<path d="M${a} ${b}C${a-6} ${b+40} ${e+6} ${f-40} ${e} ${f}"/>`).join(''); return `<g transform="translate(-1)"><g fill="none" stroke="#${c}" stroke-width="12" stroke-linecap="round">${ds}</g><g fill="none" stroke="#000" stroke-opacity=".3" stroke-width="12" stroke-dasharray="1 8">${ds}</g></g>`; },
};
