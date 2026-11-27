import { useEffect, useRef, useState } from 'react';
import type { LineaRelato } from '../relato';

export interface ColoresEquipo {
  fondo: string;
  texto: string;
}

// Luminancia relativa de un color #rrggbb (para asegurar que el texto se lea sobre el fondo)
function luminancia(hex: string): number {
  const h = hex.replace('#', '');
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(n.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contraste = (a: string, b: string) => {
  const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
// Texto del color secundario del equipo; si no contrasta con el fondo se usa blanco o negro
export function colorLegible(fondo: string, preferido: string): string {
  if (contraste(fondo, preferido) >= 3) return preferido;
  return contraste(fondo, '#ffffff') >= contraste(fondo, '#000000') ? '#ffffff' : '#000000';
}

const minuto = (t: number) => `${Math.max(1, Math.ceil(t / 60))}'`;

// Relato al estilo Football Manager: cada línea toma los colores del equipo que tiene la pelota.
// Cuando hay un gol, la línea y un cartel titilan unos segundos.
export function RelatoPartido({ lineas, tiempo, colores, golEnVivo = true }: { lineas: LineaRelato[]; tiempo: number; colores: [ColoresEquipo, ColoresEquipo]; golEnVivo?: boolean }) {
  const visibles = lineas.filter((l) => l.t <= tiempo);
  const recientes = visibles.slice(-14).reverse();
  const ultimoGol = [...visibles].reverse().find((l) => l.tipo === 'gol');
  const [destello, setDestello] = useState<LineaRelato | null>(null);
  const yaVisto = useRef(-1);

  useEffect(() => {
    if (!ultimoGol || !golEnVivo) return;
    // solo titila si el gol acaba de ocurrir (no al saltar a otro momento del partido)
    if (ultimoGol.t > yaVisto.current && tiempo - ultimoGol.t < 8) {
      yaVisto.current = ultimoGol.t;
      setDestello(ultimoGol);
      const id = setTimeout(() => setDestello(null), 4500);
      return () => clearTimeout(id);
    }
    if (tiempo < yaVisto.current) yaVisto.current = -1; // se volvió atrás en el tiempo
  }, [ultimoGol, tiempo, golEnVivo]);

  return (
    <div style={{ margin: '8px 0', borderRadius: 8, overflow: 'hidden', border: '1px solid rgba(128,128,128,.4)' }} aria-label="Relato del partido" role="log">
      <style>{`@keyframes relato-gol { 0%,100% { filter: brightness(1); transform: scale(1); } 50% { filter: brightness(1.7); transform: scale(1.015); } }`}</style>
      {destello && (
        <div
          style={{
            background: colores[destello.equipo].fondo,
            color: colores[destello.equipo].texto,
            padding: '8px 12px',
            fontSize: 22,
            fontWeight: 800,
            textAlign: 'center',
            animation: 'relato-gol 0.5s ease-in-out infinite',
          }}
        >
          ⚽ {destello.titulo ?? destello.texto}
        </div>
      )}
      <div style={{ maxHeight: 200, overflowY: 'auto' }}>
        {recientes.length === 0 && <div style={{ padding: '6px 10px', opacity: 0.7, fontSize: 13 }}>El relato aparece cuando empieza el partido…</div>}
        {recientes.map((l, i) => {
          const c = colores[l.equipo];
          const esGol = l.tipo === 'gol';
          return (
            <div
              key={`${l.t}-${i}-${l.texto}`}
              style={{
                background: c.fondo,
                color: c.texto,
                padding: '4px 10px',
                fontSize: esGol ? 15 : 13,
                fontWeight: esGol || l.tipo === 'peligro' ? 700 : 400,
                borderTop: '1px solid rgba(0,0,0,.25)',
                animation: esGol && destello && destello.t === l.t ? 'relato-gol 0.5s ease-in-out infinite' : undefined,
              }}
            >
              <span style={{ opacity: 0.85, marginRight: 8, fontVariantNumeric: 'tabular-nums' }}>{minuto(l.t)}</span>
              {l.tipo === 'tarjeta' ? '🟨 ' : l.tipo === 'gol' ? '⚽ ' : ''}
              {l.texto}
            </div>
          );
        })}
      </div>
    </div>
  );
}
