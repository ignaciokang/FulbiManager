import { SliderCasilleros } from './SliderCasilleros';
import { BARRAS_POR_FAMILIA, familiaDeRol, type Barras } from '../../engine/espacial/barras';

// Instrucciones individuales del jugador seleccionado: todas son de dos puntas, con el casillero 5 como lo estándar
// (ver claude/catalogo-instrucciones.md)
export function PanelBarras({ rolId, datos, barras, onCambio }: { rolId: string; datos: Record<string, number>; barras: Barras; onCambio: (b: Barras) => void }) {
  const fam = familiaDeRol(rolId);
  if (!fam) return <p className="ayuda" style={{ margin: 0 }}>Este puesto todavía no tiene instrucciones propias.</p>;
  const defs = BARRAS_POR_FAMILIA[fam];
  const cambiar = (k: keyof Barras, v: number | undefined) => {
    const sig: Barras = { ...barras };
    if (v === undefined) delete (sig as Record<string, unknown>)[k];
    else (sig as Record<string, unknown>)[k] = v;
    onCambio(sig);
  };
  return (
    <div style={{ display: 'grid', gap: 8, borderTop: '1px solid #8883', paddingTop: 8 }}>
      <strong>Instrucciones del jugador</strong>
      {defs.map((d) => {
        const valor = barras[d.clave];
        const ideal = d.ideal(datos, valor);
        const ambar = ideal < 55 && valor !== undefined && valor !== 0;
        return (
          <SliderCasilleros
            key={String(d.clave)}
            nombre={d.nombre}
            izq={d.izq}
            der={d.der}
            valor={typeof valor === 'number' && valor !== 0 ? (d.invertida ? -valor : valor) : undefined}
            min={-1}
            opcional
            alerta={ambar}
            nota={ambar ? `Le faltan habilidades (${Math.round(ideal)})` : undefined}
            ayuda={d.ayuda}
            onCambio={(v) => cambiar(d.clave, v === undefined ? undefined : d.invertida ? -v : v)}
          />
        );
      })}
    </div>
  );
}
