// Control de 10 casilleros para las instrucciones (extremo izquierdo ↔ extremo derecho).
// El casillero 5 es siempre lo estándar (el valor neutro); 1 es el extremo izquierdo y 10 el derecho.
const N = 10;
const CENTRO = 5;

interface Props {
  nombre: string;
  izq: string;
  der: string;
  valor: number | undefined; // valor real de la instrucción (entre min y 1); undefined = estándar
  min: number; // -1 (bipolar) o 0
  neutro?: number; // valor que corresponde al casillero 5 (0 por defecto)
  onCambio: (valor: number | undefined) => void;
  opcional?: boolean; // en el casillero 5 se guarda "sin instrucción" (undefined) en vez del valor neutro
  alerta?: boolean; // le faltan habilidades: se pinta en ámbar
  ayuda?: string;
  nota?: string; // texto ámbar al lado del nombre
}

// casillero (1..10) más cercano a un valor, y valor que corresponde a cada casillero (el 5 = neutro)
function aCasillero(v: number, min: number, neutro: number): number {
  const t = v >= neutro ? CENTRO + ((v - neutro) / (1 - neutro || 1)) * (N - CENTRO) : CENTRO - ((neutro - v) / (neutro - min || 1)) * (CENTRO - 1);
  return Math.min(N, Math.max(1, Math.round(t)));
}
function aValor(c: number, min: number, neutro: number): number {
  const v = c >= CENTRO ? neutro + ((c - CENTRO) / (N - CENTRO)) * (1 - neutro) : neutro - ((CENTRO - c) / (CENTRO - 1)) * (neutro - min);
  return Number(v.toFixed(3));
}

export function SliderCasilleros({ nombre, izq, der, valor, min, neutro = 0, onCambio, opcional, alerta, ayuda, nota }: Props) {
  const actual = valor === undefined ? CENTRO : aCasillero(valor, min, neutro);
  const desde = Math.min(actual, CENTRO);
  const hasta = Math.max(actual, CENTRO);
  return (
    <div className={`sc ${alerta ? 'sc-alerta' : ''}`} title={ayuda} role="radiogroup" aria-label={`${nombre}: de ${izq} a ${der}`}>
      <div className="sc-cabecera">
        <span className="sc-nombre">{nombre}</span>
        {nota ? <span className="sc-nota">{nota}</span> : null}
        <span className={`sc-valor ${actual === CENTRO ? 'sc-valor-estandar' : ''}`}>{actual === CENTRO ? 'Estándar' : actual}</span>
      </div>
      <div className="sc-casilleros">
        {Array.from({ length: N }, (_, i) => {
          const c = i + 1;
          const lleno = c >= desde && c <= hasta;
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={c === actual}
              aria-label={`${nombre} ${c} de ${N}${c === CENTRO ? ' (estándar)' : ''}`}
              className={`sc-casillero ${lleno ? 'sc-lleno' : ''} ${c === actual ? 'sc-actual' : ''} ${c === CENTRO ? 'sc-centro' : ''}`}
              onClick={() => onCambio(opcional && c === CENTRO ? undefined : aValor(c, min, neutro))}
            />
          );
        })}
      </div>
      <div className="sc-extremos">
        <span>{izq}</span>
        <span>{der}</span>
      </div>
    </div>
  );
}
