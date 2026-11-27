import { generarEquipo } from '../equiposDemo';
import { celdasDeFormacion, slotsDeCeldas } from '../../src/formaciones';
import { avanzar, crearMundo } from './mundo';
import { LARGO } from './tipos';
declare const process: { exit: (n: number) => void };

// Tras un gol: pausa, el goleador festeja con compañeros y el saque espera a que todos estén en su mitad.
const e = (n: string, s: number) => ({ equipo: generarEquipo(n, 65, '4-4-2', 'equilibrado', s), slots: slotsDeCeldas(celdasDeFormacion('4-4-2')) });
let fallos = 0;
const ok = (c: boolean, msg: string) => { console.log(`${c ? '  OK ' : ' FALLA'} ${msg}`); if (!c) fallos++; };
let goles = 0, juntos = 0, pausa = 0, ordenados = 0, quieta = 0;
for (let k = 0; k < 12; k++) {
  const m = crearMundo(e('A', 1 + k), e('B', 50 + k), 77 + k);
  let g0 = 0;
  let tGol = -1;
  let medido = false;
  for (let p = 0; p < 54000; p++) {
    avanzar(m);
    const tot = m.marcador[0] + m.marcador[1];
    if (tot > g0) { g0 = tot; tGol = m.t; medido = false; goles++; }
    if (tGol >= 0 && !medido && m.t - tGol >= 4.3) {
      medido = true;
      const c = m.celebracion;
      if (c) {
        const g = m.jug[c.goleador];
        const cerca = m.jug.filter((j, i) => j.equipo === c.equipo && i !== c.goleador && Math.hypot(j.x - g.x, j.y - g.y) < 8).length;
        if (cerca >= 2) juntos++;
        if (m.pelota.tipo === 'muerta') quieta++;
      }
    }
    if (tGol >= 0 && m.t - tGol >= 3 && m.t - tGol < 3.1 && m.reinicio) pausa++;
    // al reanudar: nadie en la mitad rival (los que festejaron ya volvieron)
    if (tGol >= 0 && !m.reinicio && m.t - tGol < 40 && m.t - tGol > 0.5 && !medido === false && m.celebracion === null && m.pelota.tipo !== 'muerta') {
      // primera vez tras el saque
      const enRival = m.jug.filter((j) => !j.expulsado && (j.equipo === 0 ? j.x > LARGO / 2 + 6 : j.x < LARGO / 2 - 6)).length;
      if (enRival === 0) ordenados++;
      tGol = -1;
    }
  }
}
console.log(`${goles} goles analizados`);
ok(goles > 10, 'hubo goles para analizar');
ok(pausa >= goles * 0.8, `el juego se detiene tras el gol (${pausa}/${goles})`);
ok(quieta >= goles * 0.8, `la pelota está quieta durante el festejo (${quieta}/${goles})`);
ok(juntos >= goles * 0.6, `2 o más compañeros se juntan con el goleador (${juntos}/${goles})`);
ok(ordenados >= goles * 0.7, `al reanudar todos están en su mitad (${ordenados}/${goles})`);
process.exit(fallos ? 1 : 0);
