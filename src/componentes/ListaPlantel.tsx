import type { Jugador, NombreStat } from '../../engine/tipos';
import { BarraForma, PastillaPos, ValorStat } from './Visuales';

const COLUMNAS: { clave: NombreStat; etiqueta: string; titulo: string }[] = [
  { clave: 'velocidad', etiqueta: 'VEL', titulo: 'Velocidad' },
  { clave: 'resistencia', etiqueta: 'RES', titulo: 'Resistencia' },
  { clave: 'inteligencia', etiqueta: 'INT', titulo: 'Inteligencia' },
  { clave: 'remate', etiqueta: 'REM', titulo: 'Remate' },
  { clave: 'cabezazo', etiqueta: 'CAB', titulo: 'Cabezazo' },
  { clave: 'gambeta', etiqueta: 'GAM', titulo: 'Gambeta' },
  { clave: 'paseCorto', etiqueta: 'PCO', titulo: 'Pase corto' },
  { clave: 'paseLargo', etiqueta: 'PLA', titulo: 'Pase largo' },
  { clave: 'tecnica', etiqueta: 'TEC', titulo: 'Técnica' },
  { clave: 'barrida', etiqueta: 'BAR', titulo: 'Barrida' },
  { clave: 'anticipacion', etiqueta: 'ANT', titulo: 'Anticipación' },
  { clave: 'fuerza', etiqueta: 'FUE', titulo: 'Fuerza' },
  { clave: 'garra', etiqueta: 'GAR', titulo: 'Garra' },
  { clave: 'reflejos', etiqueta: 'REF', titulo: 'Reflejos (arquero)' },
  { clave: 'juegoAereo', etiqueta: 'AER', titulo: 'Juego aéreo (arquero)' },
];

interface Props {
  plantel: Jugador[];
  titulares: Record<string, number>; // id de jugador -> índice del slot que ocupa
  formas: Record<string, number>;
  haySeleccion: boolean;
  onElegir: (id: string) => void;
  onCambiarForma: (id: string, valor: number) => void;
}

export function ListaPlantel({ plantel, titulares, formas, haySeleccion, onElegir, onCambiarForma }: Props) {
  return (
    <div className="tabla-scroll">
      <table className="tabla">
        <thead>
          <tr>
            <th>Jugador</th>
            <th>Pos</th>
            <th>Estado</th>
            <th>Forma</th>
            {COLUMNAS.map((c) => (
              <th key={c.clave} title={c.titulo}>
                {c.etiqueta}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {plantel.map((j) => {
            const esTitular = titulares[j.id] !== undefined;
            const forma = Math.round(formas[j.id] ?? 100);
            return (
              <tr
                key={j.id}
                className={`${esTitular ? 'fila-titular' : ''} ${haySeleccion ? 'fila-elegible' : ''}`}
                onClick={() => onElegir(j.id)}
              >
                <td className="celda-nombre">{j.nombre}</td>
                <td>
                  <PastillaPos posicion={j.posicion} />
                </td>
                <td>
                  <span className={esTitular ? 'estado estado-titular' : 'estado'}>
                    {esTitular ? 'Titular' : 'Suplente'}
                  </span>
                </td>
                <td>
                  <div className="celda-forma">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={forma}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        onCambiarForma(j.id, Math.min(100, Math.max(0, Number.isNaN(v) ? 0 : v)));
                      }}
                    />
                    <BarraForma valor={forma} />
                  </div>
                </td>
                {COLUMNAS.map((c) => (
                  <td key={c.clave}>
                    <ValorStat valor={j[c.clave]} />
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
