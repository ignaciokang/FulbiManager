import { useState } from 'react';
import { conocimientoEn } from '../../engine/conocimiento';
import type { Jugador, Posicion } from '../../engine/tipos';
import { buscarPuestoVal, puestosPermitidos, valoracion } from '../../engine/valoracion';
import { colorValor } from '../utilidades';

// Cancha con un circulito por puesto. Página 1: conocimiento del puesto (se "prende" donde el jugador rinde bien).
// Página 2: valoración que tendría el jugador en cada puesto (sale de sus stats, no del conocimiento).
export const UMBRAL_PRENDIDO = 70; // conocimiento mínimo para decir que "puede jugar" ahí

interface PuestoMapa {
  id: string; // puesto de conocimiento
  sigla: string;
  x: number;
  y: number;
  zona: Posicion; // para listar los roles que se pueden jugar ahí
  lado: 'I' | 'C' | 'D';
  rol: string; // rol principal (id de PUESTOS_VAL) cuya valoración se muestra en la página 2
}

const PUESTOS_MAPA: PuestoMapa[] = [
  { id: 'DEL-C', sigla: 'DC', x: 100, y: 44, zona: 'DEL', lado: 'C', rol: 'delanteroCentro' },
  { id: 'DEL-I', sigla: 'EI', x: 34, y: 76, zona: 'DEL', lado: 'I', rol: 'extremo' },
  { id: 'DEL-D', sigla: 'ED', x: 166, y: 76, zona: 'DEL', lado: 'D', rol: 'extremo' },
  { id: 'MED-CO', sigla: 'MCO', x: 100, y: 98, zona: 'MED', lado: 'C', rol: 'enganche' },
  { id: 'MED-I', sigla: 'MI', x: 30, y: 135, zona: 'MED', lado: 'I', rol: 'volanteBanda' },
  { id: 'MED-C', sigla: 'MC', x: 100, y: 135, zona: 'MED', lado: 'C', rol: 'mediocentro' },
  { id: 'MED-D', sigla: 'MD', x: 170, y: 135, zona: 'MED', lado: 'D', rol: 'volanteBanda' },
  { id: 'MED-CD', sigla: 'MCD', x: 100, y: 172, zona: 'MED', lado: 'C', rol: 'contencion' },
  { id: 'DEF-I', sigla: 'DFI', x: 30, y: 200, zona: 'DEF', lado: 'I', rol: 'lateral' },
  { id: 'DEF-C', sigla: 'DFC', x: 100, y: 209, zona: 'DEF', lado: 'C', rol: 'central' },
  { id: 'DEF-D', sigla: 'DFD', x: 170, y: 200, zona: 'DEF', lado: 'D', rol: 'lateral' },
  { id: 'POR', sigla: 'ARQ', x: 100, y: 248, zona: 'POR', lado: 'C', rol: 'arquero' },
];

const TITULOS = ['Conocimiento del puesto', 'Valoración en cada puesto'];

interface Props {
  jugador: Jugador;
  puesto?: string; // puesto donde está jugando ahora (ya no se marca en el dibujo)
  ancho?: number;
  pagina?: 0 | 1; // si se pasa, la página la controla quien lo usa (para mantener sincronizados varios mapas)
  onPagina?: (p: 0 | 1) => void;
}

export function MapaConocimiento({ jugador, puesto, ancho = 190, pagina, onPagina }: Props) {
  const [interna, setInterna] = useState<0 | 1>(0);
  const pag = pagina ?? interna;
  const ir = (p: 0 | 1) => (onPagina ? onPagina(p) : setInterna(p));
  const linea = 'rgba(255,255,255,0.35)';
  return (
    <div style={{ width: ancho, maxWidth: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 4, fontSize: 12 }}>
        <button type="button" aria-label="Página anterior" onClick={() => ir(pag === 0 ? 1 : 0)} style={{ padding: '0 8px' }}>
          ◀
        </button>
        <b style={{ textAlign: 'center' }}>{TITULOS[pag]}</b>
        <button type="button" aria-label="Página siguiente" onClick={() => ir(pag === 0 ? 1 : 0)} style={{ padding: '0 8px' }}>
          ▶
        </button>
      </div>
      <svg viewBox="0 0 200 270" width="100%" role="img" aria-label={TITULOS[pag]} style={{ display: 'block' }}>
        <rect x="3" y="3" width="194" height="264" rx="6" fill="#14532d" stroke={linea} strokeWidth="1.5" />
        <line x1="3" y1="135" x2="197" y2="135" stroke={linea} />
        <circle cx="100" cy="135" r="24" fill="none" stroke={linea} />
        <rect x="50" y="3" width="100" height="40" fill="none" stroke={linea} />
        <rect x="76" y="3" width="48" height="16" fill="none" stroke={linea} />
        <rect x="50" y="227" width="100" height="40" fill="none" stroke={linea} />
        <rect x="76" y="251" width="48" height="16" fill="none" stroke={linea} />
        <text x="9" y="15" fontSize="7" fill="rgba(255,255,255,0.45)" fontWeight="700">ATAQUE</text>
        {PUESTOS_MAPA.map((p) => {
          if (pag === 0) {
            const v = Math.round(conocimientoEn(jugador, p.id));
            const prendido = v >= UMBRAL_PRENDIDO;
            return (
              <g key={p.id}>
                <title>{`${p.sigla}: ${v}% de conocimiento`}</title>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="16"
                  fill={prendido ? 'var(--club, #3ddc84)' : '#0b1a12'}
                  fillOpacity={prendido ? 0.35 + 0.65 * (v / 100) : 0.85}
                  stroke={prendido ? '#fff' : 'rgba(255,255,255,0.25)'}
                  strokeWidth={prendido ? 1.5 : 1}
                  style={prendido ? { filter: 'drop-shadow(0 0 5px var(--club, #3ddc84))' } : undefined}
                />
                <text x={p.x} y={p.y - 1} textAnchor="middle" fontSize="9" fontWeight="800" fill={prendido ? '#fff' : 'rgba(255,255,255,0.4)'}>
                  {p.sigla}
                </text>
                <text x={p.x} y={p.y + 9} textAnchor="middle" fontSize="7.5" fontWeight="600" fill={prendido ? '#fff' : 'rgba(255,255,255,0.4)'}>
                  {v}%
                </text>
              </g>
            );
          }
          const v = valoracion(jugador, buscarPuestoVal(p.rol));
          const color = colorValor(v);
          // En el tooltip, todos los roles que se pueden jugar en ese lugar
          const roles = p.zona === 'POR' ? [buscarPuestoVal('arquero')] : puestosPermitidos(p.zona, p.lado);
          const detalle = roles.map((r) => `${r.nombre.split('/')[0]} ${valoracion(jugador, r)}`).join(' · ');
          return (
            <g key={p.id}>
              <title>{`${p.sigla}: ${detalle}`}</title>
              <circle
                cx={p.x}
                cy={p.y}
                r="16"
                fill={color}
                fillOpacity={0.22}
                stroke={color}
                strokeWidth="1.5"
                style={v >= 80 ? { filter: `drop-shadow(0 0 5px ${color})` } : undefined}
              />
              <text x={p.x} y={p.y - 2} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fff">
                {p.sigla}
              </text>
              <text x={p.x} y={p.y + 9} textAnchor="middle" fontSize="10" fontWeight="800" fill={color}>
                {v}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="ayuda" style={{ margin: '4px 0 0' }}>
        {pag === 0
          ? 'Prendidos: puestos donde conoce bien (70 % o más).'
          : 'Según las stats que pide cada puesto; no depende del conocimiento. Pasá el mouse para ver todos los roles.'}
      </p>
    </div>
  );
}
