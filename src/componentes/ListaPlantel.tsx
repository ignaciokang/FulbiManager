import { aplicarBadges } from '../../engine/badges';
import { statsDe, type Jugador, type NombreStat } from '../../engine/tipos';
import { mejoresPuestos } from '../../engine/valoracion';
import { CaraJugador } from './CaraJugador';
import { BarraForma, PastillaPos, ValorStat } from './Visuales';

const COLUMNAS: { clave: NombreStat; etiqueta: string; titulo: string }[] = [
  { clave: 'velocidad', etiqueta: 'VEL', titulo: 'Velocidad' },
  { clave: 'resistencia', etiqueta: 'RES', titulo: 'Resistencia' },
  { clave: 'fuerza', etiqueta: 'FUE', titulo: 'Fuerza' },
  { clave: 'garra', etiqueta: 'GAR', titulo: 'Garra' },
  { clave: 'marcaje', etiqueta: 'MAR', titulo: 'Marcaje' },
  { clave: 'posicionamiento', etiqueta: 'POS', titulo: 'Posicionamiento' },
  { clave: 'agilidad', etiqueta: 'AGI', titulo: 'Agilidad' },
  { clave: 'control', etiqueta: 'CON', titulo: 'Control' },
  { clave: 'tiroLargo', etiqueta: 'TLA', titulo: 'Tiro largo' },
  { clave: 'inteligencia', etiqueta: 'INT', titulo: 'Inteligencia' },
  { clave: 'tecnica', etiqueta: 'TEC', titulo: 'Técnica' },
  { clave: 'remate', etiqueta: 'REM', titulo: 'Remate' },
  { clave: 'gambeta', etiqueta: 'GAM', titulo: 'Gambeta' },
  { clave: 'paseCorto', etiqueta: 'PCO', titulo: 'Pase corto' },
  { clave: 'paseLargo', etiqueta: 'PLA', titulo: 'Pase largo' },
  { clave: 'cabezazo', etiqueta: 'CAB', titulo: 'Cabezazo' },
  { clave: 'salto', etiqueta: 'SAL', titulo: 'Salto' },
  { clave: 'barrida', etiqueta: 'BAR', titulo: 'Barrida' },
  { clave: 'anticipacion', etiqueta: 'ANT', titulo: 'Anticipación' },
  { clave: 'reflejos', etiqueta: 'REF', titulo: 'Reflejos (arquero)' },
  { clave: 'atajada', etiqueta: 'ATA', titulo: 'Atajada (arquero)' },
  { clave: 'corteCentros', etiqueta: 'CEN', titulo: 'Corte en los centros (arquero)' },
  { clave: 'achique', etiqueta: 'ACH', titulo: 'Achique (arquero)' },
  { clave: 'atajapenales', etiqueta: 'PEN', titulo: 'Atajapenales (arquero)' },
  { clave: 'juegoConPies', etiqueta: 'PIE', titulo: 'Juego con los pies (arquero)' },
  { clave: 'comando', etiqueta: 'COM', titulo: 'Comando de área (arquero)' },
  { clave: 'aura', etiqueta: 'AUR', titulo: 'Aura (momentos importantes)' },
];

interface Props {
  plantel: Jugador[];
  titulares: Record<string, number>; // id de jugador -> índice del slot que ocupa
  formas: Record<string, number>;
  colorCamiseta: string;
  valorEnPuesto: Record<string, { valor: number; nombre: string }>; // solo titulares: valoración donde juegan
  haySeleccion: boolean;
  onElegir: (id: string) => void;
  onCambiarForma: (id: string, valor: number) => void;
  compacta?: boolean; // versión angosta: sin las columnas de stats ni mejor puesto
  sujetoId?: string | null; // jugador que se está mirando (se resalta)
}

export function ListaPlantel({ plantel, titulares, formas, colorCamiseta, valorEnPuesto, haySeleccion, onElegir, onCambiarForma, compacta, sujetoId }: Props) {
  return (
    <div className="tabla-scroll">
      <table className="tabla">
        <thead>
          <tr>
            <th>Jugador</th>
            <th>Pos</th>
            <th>Estado</th>
            <th>Forma</th>
            <th title="Valoración en el puesto donde juega">Val.</th>
            {!compacta && <th title="Puesto donde mejor rinde">Mejor puesto</th>}
            {!compacta && COLUMNAS.map((c) => (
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
            const mejor = mejoresPuestos(j)[0];
            const enPuesto = valorEnPuesto[j.id];
            return (
              <tr
                key={j.id}
                className={`${esTitular ? 'fila-titular' : ''} ${haySeleccion ? 'fila-elegible' : ''} ${sujetoId === j.id ? 'fila-sujeto' : ''}`}
                onClick={() => onElegir(j.id)}
              >
                <td className="celda-nombre">
                  <div className="celda-jugador">
                    <CaraJugador seed={j.caraSeed ?? 0} colorCamiseta={colorCamiseta} className="cara-mini" />
                    {j.nombre}
                  </div>
                </td>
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
                <td title={enPuesto ? `Como ${enPuesto.nombre}` : undefined}>
                  {enPuesto ? <ValorStat valor={enPuesto.valor} /> : '-'}
                </td>
                {!compacta && (
                  <td className="celda-mejor">
                    <ValorStat valor={mejor.valor} /> <small>{mejor.puesto.nombre}</small>
                  </td>
                )}
                {!compacta && COLUMNAS.map((c) => (
                  <td key={c.clave}>
                    {statsDe(j.posicion).includes(c.clave) ? <ValorStat valor={aplicarBadges(j)[c.clave]} /> : '-'}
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
