import { useState } from 'react';
import type { ReactElement } from 'react';
import { LADOS, ZONAS_CAMPO, conocimientoEn, factorPuesto, puestoId } from '../../engine/conocimiento';
import { aplicarBadges } from '../../engine/badges';
import { statsDe, type Jugador, type NombreStat } from '../../engine/tipos';
import { PUESTOS_VAL, mejoresPuestos, valoracion, valoracionMezcla } from '../../engine/valoracion';
import type { RolMezcla } from '../../engine/valoracion';
import { colorForma, colorValor } from '../utilidades';
import { CaraJugador } from './CaraJugador';
import { PastillaPos } from './Visuales';
import { DatosFisicos } from './DetalleJugador';

const STATS: { clave: NombreStat; nombre: string }[] = [
  { clave: 'velocidad', nombre: 'Velocidad' },
  { clave: 'resistencia', nombre: 'Resistencia' },
  { clave: 'fuerza', nombre: 'Fuerza' },
  { clave: 'garra', nombre: 'Garra' },
  { clave: 'marcaje', nombre: 'Marcaje' },
  { clave: 'posicionamiento', nombre: 'Posicionamiento' },
  { clave: 'agilidad', nombre: 'Agilidad' },
  { clave: 'control', nombre: 'Control' },
  { clave: 'tiroLargo', nombre: 'Tiro largo' },
  { clave: 'inteligencia', nombre: 'Inteligencia' },
  { clave: 'tecnica', nombre: 'Técnica' },
  { clave: 'remate', nombre: 'Remate' },
  { clave: 'gambeta', nombre: 'Gambeta' },
  { clave: 'paseCorto', nombre: 'Pase corto' },
  { clave: 'paseLargo', nombre: 'Pase largo' },
  { clave: 'cabezazo', nombre: 'Cabezazo' },
  { clave: 'salto', nombre: 'Salto' },
  { clave: 'barrida', nombre: 'Barrida' },
  { clave: 'anticipacion', nombre: 'Anticipación' },
  { clave: 'reflejos', nombre: 'Reflejos' },
  { clave: 'atajada', nombre: 'Atajada' },
  { clave: 'corteCentros', nombre: 'Corte en los centros' },
  { clave: 'achique', nombre: 'Achique' },
  { clave: 'atajapenales', nombre: 'Atajapenales' },
  { clave: 'juegoConPies', nombre: 'Juego con los pies' },
  { clave: 'comando', nombre: 'Comando de área' },
  { clave: 'aura', nombre: 'Aura' },
];

const NOMBRE_LADO = { I: 'Izq.', C: 'Centro', D: 'Der.' } as const;
const NOMBRE_ZONA = { DEL: 'Ataque', MED: 'Medio', DEF: 'Defensa' } as const;

interface Props {
  a: Jugador;
  b: Jugador;
  colorCamiseta: string;
  formaA: number;
  formaB: number;
  roles: RolMezcla[]; // rol con el que se comparan ambos
  nombreRol: string;
  puesto: string | null; // puesto de la cancha (ej. 'MED-I'); null si no hay casillero
  onVolver: () => void;
  onOtro: () => void;
}

// Diferencia coloreada: verde si gana el de la izquierda de la fila, etc.
function Dif({ d }: { d: number }) {
  if (d === 0) return <span className="dif dif-cero">=</span>;
  return <span className={`dif ${d > 0 ? 'dif-mas' : 'dif-menos'}`}>{d > 0 ? `+${d}` : d}</span>;
}

export function ComparacionJugadores({ a, b, colorCamiseta, formaA, formaB, roles, nombreRol, puesto, onVolver, onOtro }: Props) {
  const [pagina, setPagina] = useState(0);

  const valA = valoracionMezcla(a, roles);
  const valB = valoracionMezcla(b, roles);
  const mejorA = mejoresPuestos(a)[0];
  const mejorB = mejoresPuestos(b)[0];

  const paginas: { titulo: string; contenido: ReactElement }[] = [
    {
      titulo: 'Resumen',
      contenido: (
        <div className="comp-resumen">
          {[
            { j: a, v: valA, f: formaA, m: mejorA, d: valA - valB },
            { j: b, v: valB, f: formaB, m: mejorB, d: valB - valA },
          ].map(({ j, v, f, m, d }) => (
            <div key={j.id} className="comp-jugador">
              <CaraJugador seed={j.caraSeed ?? 0} colorCamiseta={colorCamiseta} forma="cuadrado" className="comp-cara" />
              <div className="detalle-nombre">{j.nombre}</div>
              <div className="detalle-sub">
                <PastillaPos posicion={j.posicionNatural ?? j.posicion} />
              </div>
              <small>Como {nombreRol}</small>
              <b className="detalle-valor" style={{ color: colorValor(v) }}>
                {v}
              </b>
              <Dif d={d} />
              <small>Forma</small>
              <b style={{ color: colorForma(f) }}>{Math.round(f)}</b>
              <DatosFisicos jugador={j} />
              <small>Mejor puesto</small>
              <b>
                {m.puesto.nombre} ({m.valor})
              </b>
            </div>
          ))}
        </div>
      ),
    },
    {
      titulo: 'Estadísticas',
      contenido: (
        <div className="comp-stats">
          {STATS.filter((s) => statsDe(a.posicion).includes(s.clave) && statsDe(b.posicion).includes(s.clave)).map((s) => {
            const x = aplicarBadges(a)[s.clave];
            const y = aplicarBadges(b)[s.clave];
            return (
              <div key={s.clave} className="comp-fila">
                <b className={x > y ? 'gana' : ''} style={{ color: colorValor(x) }}>
                  {x}
                </b>
                <div className="comp-barra comp-barra-izq">
                  <div style={{ width: `${x}%`, background: colorValor(x) }} />
                </div>
                <span className="comp-nombre">
                  {s.nombre} <Dif d={x - y} />
                </span>
                <div className="comp-barra">
                  <div style={{ width: `${y}%`, background: colorValor(y) }} />
                </div>
                <b className={y > x ? 'gana' : ''} style={{ color: colorValor(y) }}>
                  {y}
                </b>
              </div>
            );
          })}
        </div>
      ),
    },
    {
      titulo: 'Valoración por puesto',
      contenido: (
        <div className="comp-puestos">
          {PUESTOS_VAL.map((p) => {
            const x = valoracion(a, p);
            const y = valoracion(b, p);
            const activo = roles.some((r) => r.id === p.id);
            return (
              <div key={p.id} className={`comp-fila-puesto ${activo ? 'conocimiento-actual' : ''}`}>
                <b style={{ color: colorValor(x) }}>{x}</b>
                <span className="comp-nombre">
                  {p.nombre} <Dif d={x - y} />
                </span>
                <b style={{ color: colorValor(y) }}>{y}</b>
              </div>
            );
          })}
        </div>
      ),
    },
  ];

  if (puesto) {
    paginas.push({
      titulo: 'Conocimiento de puesto',
      contenido: (
        <div className="comp-conocimiento">
          {[a, b].map((j) => (
            <div key={j.id}>
              <div className="conocimiento-titulo">
                <b>{j.nombre}</b>: {Math.round(conocimientoEn(j, puesto))}% en este puesto · rinde al{' '}
                {Math.round(factorPuesto({ ...j, puesto } as Jugador) * 100)}%
              </div>
              <div className="conocimiento-mapa">
                {ZONAS_CAMPO.slice()
                  .reverse()
                  .map((z) =>
                    LADOS.map((l) => {
                      const id = puestoId(z, l);
                      const v = Math.round(conocimientoEn(j, id));
                      return (
                        <div
                          key={id}
                          className={`conocimiento-celda ${id === puesto ? 'conocimiento-actual' : ''}`}
                          style={{ color: colorForma(v) }}
                        >
                          <small>
                            {NOMBRE_ZONA[z]} {NOMBRE_LADO[l]}
                          </small>
                          {v}%
                        </div>
                      );
                    }),
                  )}
              </div>
            </div>
          ))}
        </div>
      ),
    });
  }

  const total = paginas.length;
  const irA = (i: number) => setPagina((i + total) % total);

  return (
    <div className="comparacion">
      <div className="comp-cabecera">
        <button type="button" onClick={onVolver}>
          ← Volver
        </button>
        <b>
          {a.nombre} vs {b.nombre}
        </b>
        <button type="button" onClick={onOtro}>
          Elegir otro
        </button>
      </div>

      <div className="comp-pager">
        <button type="button" onClick={() => irA(pagina - 1)} aria-label="Página anterior">
          ◀
        </button>
        <div className="comp-tabs">
          {paginas.map((p, i) => (
            <button
              key={p.titulo}
              type="button"
              className={i === pagina ? 'comp-tab comp-tab-activa' : 'comp-tab'}
              onClick={() => irA(i)}
            >
              {p.titulo}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => irA(pagina + 1)} aria-label="Página siguiente">
          ▶
        </button>
      </div>
      <div className="comp-pagina-n">
        Página {pagina + 1} de {total}
      </div>

      {paginas[pagina].contenido}
    </div>
  );
}
