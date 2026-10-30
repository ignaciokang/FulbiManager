import { simularPartido } from './simulador';
import { generarEquipo } from './equiposDemo';
import { conFormas, recuperarForma } from './forma';
import type { Equipo, Estilo } from './tipos';

const N = 3000;

interface Resumen {
  victoriasLocal: number;
  empates: number;
  victoriasVisitante: number;
  golesPorPartido: number;
  rematesPorPartido: number;
  posesionLocal: number;
  formaFinalLocal: number;
  formaFinalVisitante: number;
}

const promedio = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

function correr(local: Equipo, visitante: Equipo, n: number): Resumen {
  let vl = 0,
    em = 0,
    vv = 0,
    goles = 0,
    remates = 0,
    pos = 0,
    fl = 0,
    fv = 0;
  for (let i = 0; i < n; i++) {
    const r = simularPartido(local, visitante, i + 1);
    if (r.golesLocal > r.golesVisitante) vl++;
    else if (r.golesLocal < r.golesVisitante) vv++;
    else em++;
    goles += r.golesLocal + r.golesVisitante;
    remates += r.rematesLocal + r.rematesVisitante;
    pos += r.posesionLocal;
    fl += promedio(Object.values(r.formaFinalLocal));
    fv += promedio(Object.values(r.formaFinalVisitante));
  }
  return {
    victoriasLocal: (vl / n) * 100,
    empates: (em / n) * 100,
    victoriasVisitante: (vv / n) * 100,
    golesPorPartido: goles / n,
    rematesPorPartido: remates / n,
    posesionLocal: pos / n,
    formaFinalLocal: fl / n,
    formaFinalVisitante: fv / n,
  };
}

function imprimir(titulo: string, r: Resumen) {
  console.log(`\n=== ${titulo} (${N} partidos) ===`);
  console.log(
    `Local gana: ${r.victoriasLocal.toFixed(1)}% | Empate: ${r.empates.toFixed(1)}% | Visitante gana: ${r.victoriasVisitante.toFixed(1)}%`,
  );
  console.log(
    `Goles/partido: ${r.golesPorPartido.toFixed(2)} | Remates/partido: ${r.rematesPorPartido.toFixed(2)} | Posesión local: ${r.posesionLocal.toFixed(1)}%`,
  );
  console.log(
    `Forma final promedio -> local: ${r.formaFinalLocal.toFixed(1)} | visitante: ${r.formaFinalVisitante.toFixed(1)}`,
  );
}

// Prueba 1: equipos parejos (mismo plantel, mismo estilo)
imprimir(
  'Parejos (nivel 60 vs 60)',
  correr(
    generarEquipo('A', 60, '4-4-2', 'equilibrado', 11),
    generarEquipo('B', 60, '4-4-2', 'equilibrado', 11),
    N,
  ),
);

// Prueba 2: uno más fuerte que el otro
imprimir(
  'Fuerte vs débil (nivel 70 vs 55)',
  correr(
    generarEquipo('Fuerte', 70, '4-4-2', 'equilibrado', 21),
    generarEquipo('Debil', 55, '4-4-2', 'equilibrado', 22),
    N,
  ),
);

// Prueba 3: matriz de estilos con el mismo plantel (puntaje de la fila contra la columna)
const estilos: Estilo[] = ['equilibrado', 'posesion', 'contragolpe', 'pelotazo'];
console.log('\n=== Matriz de estilos (% de puntos de la FILA contra la COLUMNA, 50 = parejo) ===');
console.log(['', ...estilos].map((s) => s.padEnd(12)).join(''));
for (const a of estilos) {
  const fila: string[] = [a.padEnd(12)];
  for (const b of estilos) {
    const r = correr(
      generarEquipo('A', 60, '4-4-2', a, 31),
      generarEquipo('B', 60, '4-4-2', b, 31),
      N,
    );
    const puntos = r.victoriasLocal + r.empates * 0.5;
    fila.push(puntos.toFixed(1).padEnd(12));
  }
  console.log(fila.join(''));
}

// Prueba 4: formaciones con el mismo nivel
console.log('\n=== Formaciones (A en 4-3-3 / 4-5-1 contra B en 4-4-2) ===');
for (const f of ['4-3-3', '4-5-1'] as const) {
  imprimir(
    `${f} vs 4-4-2`,
    correr(
      generarEquipo('A', 60, f, 'equilibrado', 41),
      generarEquipo('B', 60, '4-4-2', 'equilibrado', 41),
      N,
    ),
  );
}

// Prueba 5: cansancio. Mismo plantel, uno descansado (forma 100) y otro con forma 60
imprimir(
  'Cansancio: descansado (forma 100) vs cansado (forma 60), mismo plantel',
  correr(
    generarEquipo('A', 60, '4-4-2', 'equilibrado', 51),
    generarEquipo('B', 60, '4-4-2', 'equilibrado', 51, { forma: 60 }),
    N,
  ),
);

// Prueba 6: resistencia. Mismo nivel, uno con resistencia 85 y otro con 40, ambos con forma 100
imprimir(
  'Resistencia: 85 (local) vs 40 (visitante), ambos con forma 100',
  correr(
    generarEquipo('A', 60, '4-4-2', 'equilibrado', 61, { resistencia: 85 }),
    generarEquipo('B', 60, '4-4-2', 'equilibrado', 61, { resistencia: 40 }),
    N,
  ),
);

// Prueba 7: semana de 13 partidos sin rotar a nadie contra un rival parejo siempre descansado.
// Entre el partido de la mañana y el de la tarde pasan 6 horas; entre la tarde y la mañana siguiente, 18.
function simularSemanaSinRotar(repeticiones: number) {
  const plantel = generarEquipo('A', 60, '4-4-2', 'equilibrado', 71);
  const rival = generarEquipo('B', 60, '4-4-2', 'equilibrado', 71);
  const fechas = 13;
  const sumaForma = Array<number>(fechas).fill(0);
  const sumaPuntos = Array<number>(fechas).fill(0);

  for (let rep = 0; rep < repeticiones; rep++) {
    let formas: Record<string, number> = {};
    for (const j of plantel.jugadores) formas[j.id] = 100;

    for (let p = 0; p < fechas; p++) {
      const equipo = conFormas(plantel, formas);
      sumaForma[p] += promedio(Object.values(formas));
      const r = simularPartido(equipo, rival, rep * 1000 + p + 1);
      sumaPuntos[p] += r.golesLocal > r.golesVisitante ? 1 : r.golesLocal === r.golesVisitante ? 0.5 : 0;

      const horas = p % 2 === 0 ? 6 : 18;
      const nuevas: Record<string, number> = {};
      for (const [id, f] of Object.entries(r.formaFinalLocal)) nuevas[id] = recuperarForma(f, horas);
      formas = nuevas;
    }
  }

  console.log(`\n=== Semana sin rotar (${repeticiones} semanas, 13 fechas) ===`);
  console.log('Fecha  Momento   Forma inicial   % de puntos');
  for (let p = 0; p < fechas; p++) {
    const momento = p % 2 === 0 ? 'mañana' : 'tarde';
    console.log(
      `${String(p + 1).padEnd(7)}${momento.padEnd(10)}${(sumaForma[p] / repeticiones).toFixed(1).padEnd(16)}${((sumaPuntos[p] / repeticiones) * 100).toFixed(1)}`,
    );
  }
}

simularSemanaSinRotar(300);
