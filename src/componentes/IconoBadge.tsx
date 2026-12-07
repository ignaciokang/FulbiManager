import { useState } from 'react';
import type { NivelBadge } from '../../engine/badges';

export const COLOR_NIVEL: Record<NivelBadge, string> = { plata: '#c3c9d3', oro: '#e2b63f', platino: '#7ec3ff' };

// Un badge se dibuja en dos capas: el escudo del nivel (public/badges/escudo-<nivel>.png) y el dibujo (public/badges/<id>.png).
// Si falta alguna imagen, muestra 🏅 sobre un círculo del color del nivel para no romper nada mientras se van cargando.
export function IconoBadge({ id, nivel, tam = 28 }: { id: string; nivel: NivelBadge; tam?: number }) {
  const [sinEscudo, setSinEscudo] = useState(false);
  const [sinDibujo, setSinDibujo] = useState(false);
  const base = import.meta.env.BASE_URL;
  const caja = { position: 'relative', display: 'inline-block', width: tam, height: tam, flex: '0 0 auto' } as const;
  if (sinEscudo && sinDibujo) {
    return (
      <span aria-hidden style={{ ...caja, borderRadius: '50%', background: COLOR_NIVEL[nivel], fontSize: tam * 0.6, lineHeight: `${tam}px`, textAlign: 'center' }}>🏅</span>
    );
  }
  return (
    <span aria-hidden style={caja}>
      {!sinEscudo && <img src={`${base}badges/escudo-${nivel}.png`} alt="" width={tam} height={tam} onError={() => setSinEscudo(true)} style={{ position: 'absolute', inset: 0 }} />}
      {!sinDibujo && (
        <img src={`${base}badges/${id}.png`} alt="" onError={() => setSinDibujo(true)} style={{ position: 'absolute', left: '20%', top: '20%', width: '60%', height: '60%', objectFit: 'contain' }} />
      )}
    </span>
  );
}
