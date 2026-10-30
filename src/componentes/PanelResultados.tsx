import type { Resultado } from '../../engine/tipos';

export interface ResumenMuchos {
  partidos: number;
  victorias: number; // porcentaje
  empates: number; // porcentaje
  derrotas: number; // porcentaje
  golesFavor: number; // promedio por partido
  golesContra: number; // promedio por partido
  remates: number; // promedio total por partido
  posesion: number; // promedio de mi equipo
  formaFinal: number; // promedio de forma final de mi equipo
}

export interface UltimoPartido {
  resultado: Resultado;
  formaFinalMia: number;
}

interface Props {
  ultimo: UltimoPartido | null;
  muchos: ResumenMuchos | null;
}

const ETIQUETA_EVENTO = {
  gol: '⚽ Gol',
  atajada: '🧤 Atajada',
  desviado: '↗ Desviado',
} as const;

export function PanelResultados({ ultimo, muchos }: Props) {
  return (
    <div className="resultados">
      {ultimo && (
        <div className="bloque">
          <h3>
            Mi equipo {ultimo.resultado.golesLocal} - {ultimo.resultado.golesVisitante} Rival
          </h3>
          <p className="detalle">
            Posesión: {ultimo.resultado.posesionLocal}% - {100 - ultimo.resultado.posesionLocal}% | Remates:{' '}
            {ultimo.resultado.rematesLocal} - {ultimo.resultado.rematesVisitante} | Forma final promedio de mi
            equipo: {ultimo.formaFinalMia.toFixed(1)}
          </p>
          <ul className="eventos">
            {ultimo.resultado.eventos.map((ev, i) => (
              <li key={i} className={ev.tipo === 'gol' ? 'evento-gol' : ''}>
                <span className="evento-min">{ev.minuto}'</span> {ETIQUETA_EVENTO[ev.tipo]} -{' '}
                {ev.jugador} ({ev.equipo === 'local' ? 'Mi equipo' : 'Rival'})
              </li>
            ))}
            {ultimo.resultado.eventos.length === 0 && <li>Sin remates en el partido.</li>}
          </ul>
        </div>
      )}
      {muchos && (
        <div className="bloque">
          <h3>Simulación de {muchos.partidos} partidos</h3>
          <p className="detalle">
            Gano {muchos.victorias.toFixed(1)}% | Empato {muchos.empates.toFixed(1)}% | Pierdo{' '}
            {muchos.derrotas.toFixed(1)}%
          </p>
          <p className="detalle">
            Goles a favor: {muchos.golesFavor.toFixed(2)} | Goles en contra: {muchos.golesContra.toFixed(2)} |
            Total: {(muchos.golesFavor + muchos.golesContra).toFixed(2)} por partido
          </p>
          <p className="detalle">
            Remates totales: {muchos.remates.toFixed(1)} | Mi posesión: {muchos.posesion.toFixed(1)}% | Forma
            final promedio: {muchos.formaFinal.toFixed(1)}
          </p>
        </div>
      )}
      {!ultimo && !muchos && <p className="detalle">Todavía no simulaste nada.</p>}
    </div>
  );
}
