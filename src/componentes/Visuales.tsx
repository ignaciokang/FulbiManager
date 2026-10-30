import type { Posicion } from '../../engine/tipos';
import { colorForma, colorValor } from '../utilidades';

export function PastillaPos({ posicion }: { posicion: Posicion }) {
  return <span className={`pastilla pastilla-${posicion.toLowerCase()}`}>{posicion}</span>;
}

export function ValorStat({ valor }: { valor: number }) {
  return (
    <span className="valor-stat" style={{ color: colorValor(valor) }}>
      {valor}
    </span>
  );
}

export function BarraForma({ valor }: { valor: number }) {
  const v = Math.min(100, Math.max(0, valor));
  return (
    <div className="barra-forma" title={`Forma: ${Math.round(v)}`}>
      <div className="barra-forma-relleno" style={{ width: `${v}%`, background: colorForma(v) }} />
    </div>
  );
}
