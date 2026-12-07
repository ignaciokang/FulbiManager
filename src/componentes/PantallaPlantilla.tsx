import { useMemo, useState } from 'react';
import { usePrimeraPose } from '../animarPose';
import { bonusBadges, leerBadge, type BadgeJugador } from '../../engine/badges';
import { COLOR_NIVEL, IconoBadge } from './IconoBadge';
import { conocimientoEn } from '../../engine/conocimiento';
import { statsDe, type Jugador, type Posicion } from '../../engine/tipos';
import { mejoresPuestos } from '../../engine/valoracion';
import { colorForma, colorValor } from '../utilidades';
import type { ConfigCamiseta, ConfigEscudo } from '../club';
import { CaraJugador } from './CaraJugador';
import { CuerpoJugador, guantesDeSemilla } from './CuerpoJugador';
import { botinDeSemilla } from './Botines';
import { tatuajesDeSemilla } from './Tatuajes';
import { RadarJugador } from './RadarJugador';
import { COL_DER, COL_IZQ, DatosFisicos, STATS } from './DetalleJugador';
import { PastillaPos } from './Visuales';

// Puestos donde se puede jugar, con la sigla que usa el juego
const PUESTOS: { id: string; sigla: string }[] = [
  { id: 'POR', sigla: 'ARQ' },
  { id: 'DEF-I', sigla: 'DFI' },
  { id: 'DEF-C', sigla: 'DFC' },
  { id: 'DEF-D', sigla: 'DFD' },
  { id: 'MED-I', sigla: 'MI' },
  { id: 'MED-CD', sigla: 'MCD' },
  { id: 'MED-C', sigla: 'MC' },
  { id: 'MED-CO', sigla: 'MCO' },
  { id: 'MED-D', sigla: 'MD' },
  { id: 'DEL-I', sigla: 'EI' },
  { id: 'DEL-C', sigla: 'DC' },
  { id: 'DEL-D', sigla: 'ED' },
];
const UMBRAL_PUESTO = 70; // conocimiento mínimo para decir que "puede jugar" ahí

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const ORDEN_POS: Record<Posicion, number> = { POR: 0, DEF: 1, MED: 2, DEL: 3 };
const dinero = (n: number) => `US$ ${n.toLocaleString('es-AR')}`;
const contrato = (c?: string) => {
  if (!c) return '-';
  const [a, m] = c.split('-');
  return `${MESES[Number(m) - 1]} ${a}`;
};

type Orden = 'posicion' | 'valoracion' | 'sueldo' | 'contrato' | 'dorsal';

interface Props {
  plantel: Jugador[];
  colorCamiseta: string;
  camiseta: ConfigCamiseta;
  camisetaArquero: ConfigCamiseta;
  escudo: ConfigEscudo;
  formas: Record<string, number>;
  titularesIds: string[]; // los que están en la alineación de la táctica actual
}

export function PantallaPlantilla({ plantel, colorCamiseta, camiseta, camisetaArquero, escudo, formas, titularesIds }: Props) {
  const [abiertos, setAbiertos] = useState<Set<string>>(new Set());
  const [orden, setOrden] = useState<Orden>('posicion');
  const filas = useMemo(() => {
    const r = plantel.map((j) => ({ j, valor: mejoresPuestos(j)[0].valor }));
    r.sort((a, b) => {
      if (orden === 'valoracion') return b.valor - a.valor;
      if (orden === 'sueldo') return (b.j.sueldo ?? 0) - (a.j.sueldo ?? 0);
      if (orden === 'contrato') return (a.j.contratoHasta ?? '').localeCompare(b.j.contratoHasta ?? '');
      if (orden === 'dorsal') return (a.j.dorsal ?? 99) - (b.j.dorsal ?? 99);
      return ORDEN_POS[a.j.posicion] - ORDEN_POS[b.j.posicion] || b.valor - a.valor;
    });
    return r;
  }, [plantel, orden]);
  const alternar = (id: string) =>
    setAbiertos((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const masaSalarial = plantel.reduce((s, j) => s + (j.sueldo ?? 0), 0);

  return (
    <main style={{ padding: '16px 24px' }}>
      <section className="panel">
        <h2>Plantilla ({plantel.length} jugadores)</h2>
        <div className="controles" style={{ alignItems: 'center' }}>
          <label>
            Ordenar por
            <select value={orden} onChange={(e) => setOrden(e.target.value as Orden)}>
              <option value="posicion">Posición</option>
              <option value="valoracion">Valoración</option>
              <option value="dorsal">Dorsal</option>
              <option value="sueldo">Sueldo</option>
              <option value="contrato">Fin de contrato</option>
            </select>
          </label>
          <button type="button" onClick={() => setAbiertos(new Set(plantel.map((j) => j.id)))}>Abrir todos</button>
          <button type="button" onClick={() => setAbiertos(new Set())}>Cerrar todos</button>
          <span className="ayuda" style={{ marginLeft: 'auto' }}>Masa salarial: <b style={{ color: 'var(--texto)' }}>{dinero(masaSalarial)}</b> por mes</span>
        </div>
        <div style={{ display: 'grid', gap: 6 }}>
          {filas.map(({ j, valor }) => {
            const abierto = abiertos.has(j.id);
            const puede = PUESTOS.filter((p) => conocimientoEn(j, p.id) >= UMBRAL_PUESTO);
            const forma = formas[j.id] ?? j.forma;
            return (
              <article key={j.id} style={{ border: '1px solid var(--borde)', borderRadius: 10, background: 'var(--bg-elev)' }}>
                <button
                  type="button"
                  aria-expanded={abierto}
                  onClick={() => alternar(j.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '8px 12px', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', textAlign: 'left' }}
                >
                  <span aria-hidden style={{ width: 12, color: 'var(--suave)' }}>{abierto ? '▾' : '▸'}</span>
                  <CaraJugador seed={j.caraSeed ?? 0} colorCamiseta={colorCamiseta} className="cara-mini" />
                  <b style={{ width: 28, textAlign: 'right', color: 'var(--suave)' }}>{j.dorsal ?? '-'}</b>
                  <span style={{ flex: '1 1 160px', minWidth: 120 }}>
                    <b>{j.nombre}</b>
                    <small style={{ display: 'block', color: 'var(--suave)' }}>
                      {j.edad ? `${j.edad} años` : ''}{titularesIds.includes(j.id) ? ' · Titular' : ''}
                    </small>
                  </span>
                  <PastillaPos posicion={j.posicionNatural ?? j.posicion} />
                  <span style={{ display: 'flex', gap: 4, flexWrap: 'wrap', flex: '1 1 150px' }} title="Puestos donde puede jugar sin perder rendimiento">
                    {puede.map((p) => (
                      <span key={p.id} className="pastilla" style={{ background: 'rgba(255,255,255,0.08)', minWidth: 28 }}>{p.sigla}</span>
                    ))}
                  </span>
                  <span style={{ width: 120, textAlign: 'right' }} title="Sueldo por mes">{j.sueldo ? dinero(j.sueldo) : '-'}</span>
                  <span style={{ width: 80, textAlign: 'right' }} title="El contrato vence">{contrato(j.contratoHasta)}</span>
                  <b style={{ width: 28, textAlign: 'right', color: colorValor(valor) }} title="Valoración en su mejor puesto">{valor}</b>
                </button>
                {abierto && <DetalleStats j={j} forma={forma} camiseta={j.posicion === 'POR' ? camisetaArquero : camiseta} escudo={escudo} />}
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}

export function DetalleStats({ j, forma, camiseta, escudo }: { j: Jugador; forma: number; camiseta: ConfigCamiseta; escudo: ConfigEscudo }) {
  const { ref: refMuneco, angulos } = usePrimeraPose(j.id);
  const bonus = bonusBadges(j);
  const misBadges = (j.badges ?? []).map((c) => leerBadge(c)).filter((b): b is BadgeJugador => !!b);
  // Mismo orden que en Tácticas: los de campo con columnas fijas; el arquero, su lista partida a la mitad
  const esCampo = j.posicion !== 'POR';
  const lista = esCampo
    ? [...COL_IZQ, ...COL_DER].map((k) => STATS.find((s) => s.clave === k)).filter((s): s is (typeof STATS)[number] => !!s)
    : STATS.filter((s) => statsDe(j.posicion).includes(s.clave));
  const mitad = esCampo ? COL_IZQ.length : Math.ceil(lista.length / 2);
  const fila = (s: (typeof STATS)[number]) => {
    const plus = bonus[s.clave] ?? 0;
    const v = j[s.clave] + plus;
    return (
      <div key={s.clave} className="stat-fila">
        <span className="stat-nombre">{s.nombre}</span>
        <div className="stat-barra">
          <div style={{ width: `${Math.min(100, v)}%`, background: colorValor(Math.min(99, v)) }} />
        </div>
        <b style={{ color: colorValor(Math.min(99, v)) }}>
          {v}
          {plus !== 0 && <small style={{ color: plus > 0 ? '#3ddc84' : '#ff6b6b', marginLeft: 4 }}>({plus > 0 ? '+' : ''}{plus})</small>}
        </b>
      </div>
    );
  };
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, padding: '4px 14px 14px', alignItems: 'flex-start' }}>
      <div ref={refMuneco} style={{ flex: '0 0 auto' }}>
        <CuerpoJugador seed={j.caraSeed ?? 0} camiseta={{ ...camiseta, mangaLarga: !!j.mangaLarga }} botin={j.botin ?? botinDeSemilla(j.caraSeed ?? 0)} tatuajes={j.tatuajes ?? tatuajesDeSemilla(j.caraSeed ?? 0)} mediasLargas={j.mediasLargas ?? true} guantes={j.posicion === 'POR' ? j.guantes ?? guantesDeSemilla(j.caraSeed ?? 0) : undefined} escudo={escudo} nombre={j.nombre} dorsal={j.dorsal} alto={300} angulos={angulos} />
      </div>
      <div style={{ flex: '1 1 420px', minWidth: 0 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 18px', alignItems: 'center' }}>
          <DatosFisicos jugador={j} />
          <span style={{ fontSize: 12, color: 'var(--suave)' }}>Forma: <b style={{ color: colorForma(forma) }}>{Math.round(forma)}</b></span>
          {misBadges.map(({ badge, nivel, mods }) => (
            <span key={badge.id} title={`${badge.descripcion} (${nivel}) ${Object.entries(mods).map(([k, x]) => `${k} ${x > 0 ? '+' : ''}${x}`).join(', ')}`} style={{ border: `1px solid ${COLOR_NIVEL[nivel]}`, color: COLOR_NIVEL[nivel], borderRadius: 12, padding: '2px 8px 2px 4px', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <IconoBadge id={badge.id} nivel={nivel} />
              {badge.nombre}
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 22px', alignItems: 'flex-start' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 230px)', gap: '4px 18px', flex: '0 0 auto' }}>
            <div style={{ display: 'grid', gap: 4, alignContent: 'start' }}>{lista.slice(0, mitad).map(fila)}</div>
            <div style={{ display: 'grid', gap: 4, alignContent: 'start' }}>{lista.slice(mitad).map(fila)}</div>
          </div>
          <RadarJugador valor={(k) => Math.min(120, j[k] + (bonus[k] ?? 0))} arquero={!esCampo} />
        </div>
      </div>
    </div>
  );
}
