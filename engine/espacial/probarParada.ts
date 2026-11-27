import { generarEquipo } from '../equiposDemo';
import { celdasDeFormacion, slotsDeCeldas } from '../../src/formaciones';
import { avanzar, crearMundo } from './mundo';
import { ANCHO, DT, type PelotaParada } from './tipos';
import { aEquipo } from './anclas';
declare const process: { argv: string[] };

// Uso: tsx engine/espacial/probarParada.ts [partidos]
// Verifica que los pateadores elegidos patean (córners, tiros libres y penales) y que los cabeceadores van en el orden pedido.
const N = Number(process.argv[2] ?? 20);
const cfg: PelotaParada = {
  pateadores: { penales: 9, cornerD: 7, cornerI: 8, libreCercanoD: 5, libreCercanoI: 6, libreLejanoD: 3, libreLejanoI: 4 },
  cabeceadores: [2, 6, 9, 10, 7, 1],
};
const total = { corner: 0, cornerOk: 0, libre: 0, libreOk: 0, penal: 0, penalOk: 0, area: 0, areaOk: 0 };
for (let k = 0; k < N; k++) {
  const A = generarEquipo('A', 65, '4-4-2', 'equilibrado', 300 + k);
  const B = generarEquipo('B', 65, '4-4-2', 'equilibrado', 400 + k);
  const slots = slotsDeCeldas(celdasDeFormacion('4-4-2'));
  const m = crearMundo({ equipo: A, slots, pelotaParada: cfg }, { equipo: B, slots }, 7000 + k);
  for (let p = 0; p < Math.round(5400 / DT); p++) {
    avanzar(m);
    const r = m.reinicio;
    if (r && r.equipo === 0 && r.total === undefined && ['corner', 'tiroLibre', 'penal'].includes(r.tipo)) {
      // al iniciarse el reinicio ya está elegido el tomador
      const idx = r.tomador;
      const exp = m.jug[idx].expulsado;
      const v = aEquipo(0, r.x, r.y).v;
      const der = v >= ANCHO / 2;
      if (r.tipo === 'penal') { total.penal++; if (idx === cfg.pateadores.penales) total.penalOk++; }
      if (r.tipo === 'corner') { total.corner++; if (idx === (der ? cfg.pateadores.cornerD : cfg.pateadores.cornerI)) total.cornerOk++; }
      if (r.tipo === 'tiroLibre') {
        const cerca = Math.hypot(105 - r.x, 34 - r.y) < 30;
        const esp = cerca ? (der ? cfg.pateadores.libreCercanoD : cfg.pateadores.libreCercanoI) : der ? cfg.pateadores.libreLejanoD : cfg.pateadores.libreLejanoI;
        total.libre++;
        if (idx === esp || exp) total.libreOk++;
      }
    }
    // En el córner los 4 primeros de la lista (sin el que patea) deben estar en el área al momento de patear
    if (r && r.equipo === 0 && r.tipo === 'corner' && (r.total ?? 0) > 5.9 && (r.total ?? 0) < 6.0 + DT) {
      const esperados = cfg.cabeceadores.filter((i) => i !== r.tomador - 0).slice(0, 4);
      total.area += esperados.length;
      for (const i of esperados) if (Math.abs(m.jug[i].x - 105) < 16 && Math.abs(m.jug[i].y - 34) < 14) total.areaOk++;
    }
  }
}
console.log(`penales: ${total.penalOk}/${total.penal}`);
console.log(`córners: ${total.cornerOk}/${total.corner}`);
console.log(`tiros libres: ${total.libreOk}/${total.libre}`);
console.log(`cabeceadores en el área al patear córner: ${total.areaOk}/${total.area}`);
