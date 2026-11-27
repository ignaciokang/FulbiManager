import type { ReactElement } from 'react';
// Tatuajes de brazo del jugador de cuerpo completo. Se dibujan recortados por el brazo; con manga larga la camiseta los tapa.
export type ModeloTatuaje = 'manga' | 'mangaOrnamental' | 'banda' | 'bandaPuas' | 'tribal' | 'maori' | 'flor' | 'rosa' | 'cruz' | 'numero';

export const MODELOS_TATUAJE: { valor: ModeloTatuaje; etiqueta: string }[] = [
  { valor: 'manga', etiqueta: 'Manga geométrica' },
  { valor: 'mangaOrnamental', etiqueta: 'Manga ornamental' },
  { valor: 'banda', etiqueta: 'Bandas' },
  { valor: 'bandaPuas', etiqueta: 'Banda con púas' },
  { valor: 'tribal', etiqueta: 'Tribal' },
  { valor: 'maori', etiqueta: 'Espirales maorí' },
  { valor: 'flor', etiqueta: 'Flor (chico)' },
  { valor: 'rosa', etiqueta: 'Rosa (chico)' },
  { valor: 'cruz', etiqueta: 'Cruz (chico)' },
  { valor: 'numero', etiqueta: 'Número (chico)' },
];

export interface ConfigTatuajes { izq?: ModeloTatuaje; der?: ModeloTatuaje; color?: string; numero?: number } // numero: el del tatuaje 'numero' (por defecto el dorsal)

// El brazo mide unos 18 de ancho (xc ± 9) y la parte a la vista va de y 160 a y 236
export const BRAZO = (xc: number) => `M${xc - 8} 134 Q${xc - 8} 128 ${xc} 128 Q${xc + 8} 128 ${xc + 8} 134 L${xc + 9} 236 Q${xc} 241 ${xc - 9} 236 Z`;

export function Tatuaje({ modelo, xc, tinta, uid, numero = 10 }: { modelo: ModeloTatuaje; xc: number; tinta: string; uid: string; numero?: number }) {
  const clip = `tt${uid}${xc}`;
  let d: ReactElement | null = null;
  const x = (o: number) => xc + o;
  switch (modelo) {
    case 'manga':
      d = (
        <g fill="none" stroke={tinta} strokeWidth={1} strokeLinejoin="round" strokeLinecap="round">
          <path d={`M${x(-10)} 163 H${x(10)} M${x(-10)} 166.5 H${x(10)}`} />
          <path d={`M${x(-10)} 175 L${x(-8)} 169.5 L${x(-6)} 175 L${x(-4)} 169.5 L${x(-2)} 175 L${x(0)} 169.5 L${x(2)} 175 L${x(4)} 169.5 L${x(6)} 175 L${x(8)} 169.5 L${x(10)} 175`} />
          <path d={`M${x(-8.5)} 187 L${x(0)} 178 L${x(8.5)} 187 L${x(0)} 196 Z`} />
          <path d={`M${x(-4.5)} 187 L${x(0)} 182.5 L${x(4.5)} 187 L${x(0)} 191.5 Z`} fill={tinta} />
          <path d={`M${x(-10)} 187 H${x(-8.5)} M${x(8.5)} 187 H${x(10)}`} />
          <path d={`M${x(-9)} 203 L${x(0)} 198.5 L${x(9)} 203 M${x(-9)} 207 L${x(0)} 202.5 L${x(9)} 207 M${x(-9)} 211 L${x(0)} 206.5 L${x(9)} 211`} />
          <path d={`M${x(-10)} 215 H${x(10)}`} strokeWidth={2.4} />
          <path d={`M${x(-10)} 218.5 H${x(10)}`} strokeDasharray="1.6 1.6" />
          <circle cx={x(-5)} cy={224} r={1.3} fill={tinta} stroke="none" />
          <circle cx={x(0)} cy={224} r={1.3} fill={tinta} stroke="none" />
          <circle cx={x(5)} cy={224} r={1.3} fill={tinta} stroke="none" />
          <path d={`M${x(-10)} 230 L${x(-8)} 227.5 L${x(-6)} 230 L${x(-4)} 227.5 L${x(-2)} 230 L${x(0)} 227.5 L${x(2)} 230 L${x(4)} 227.5 L${x(6)} 230 L${x(8)} 227.5 L${x(10)} 230`} />
          <path d={`M${x(-10)} 233 H${x(10)}`} strokeWidth={1.8} />
        </g>
      );
      break;
    case 'mangaOrnamental':
      d = (
        <g fill="none" stroke={tinta} strokeWidth={0.9} strokeLinecap="round">
          <circle cx={x(0)} cy={178} r={7} />
          <circle cx={x(0)} cy={178} r={4.2} />
          <circle cx={x(0)} cy={178} r={1.4} fill={tinta} stroke="none" />
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i * Math.PI) / 4;
            return <path key={i} d={`M${x(Math.cos(a) * 4.2)} ${178 + Math.sin(a) * 4.2} L${x(Math.cos(a) * 7)} ${178 + Math.sin(a) * 7}`} />;
          })}
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i * Math.PI) / 4 + Math.PI / 8;
            return <circle key={`p${i}`} cx={x(Math.cos(a) * 9)} cy={178 + Math.sin(a) * 9} r={0.9} fill={tinta} stroke="none" />;
          })}
          <path d={`M${x(0)} 188 Q${x(-7)} 194 ${x(0)} 200 Q${x(7)} 206 ${x(0)} 212 Q${x(-7)} 218 ${x(0)} 224`} strokeWidth={1.2} />
          <path fill={tinta} stroke="none" d={`M${x(-1)} 194 Q${x(-8)} 190 ${x(-8)} 195 Q${x(-4)} 197 ${x(-1)} 194 Z M${x(1)} 206 Q${x(8)} 202 ${x(8)} 207 Q${x(4)} 209 ${x(1)} 206 Z M${x(-1)} 218 Q${x(-8)} 214 ${x(-8)} 219 Q${x(-4)} 221 ${x(-1)} 218 Z`} />
          <path d={`M${x(-10)} 165 H${x(10)}`} />
          <path d={`M${x(-10)} 229 H${x(10)} M${x(-10)} 232.5 H${x(10)}`} />
        </g>
      );
      break;
    case 'banda':
      d = (
        <g fill="none" stroke={tinta} strokeLinecap="round">
          <path d={`M${x(-10)} 170 Q${x(0)} 173 ${x(10)} 170`} strokeWidth={3.4} />
          <path d={`M${x(-10)} 175.5 Q${x(0)} 178.5 ${x(10)} 175.5`} strokeWidth={0.9} />
          <path d={`M${x(-10)} 179.5 Q${x(0)} 182.5 ${x(10)} 179.5`} strokeWidth={0.9} strokeDasharray="1.5 1.8" />
          <path d={`M${x(-10)} 214 Q${x(0)} 217 ${x(10)} 214`} strokeWidth={1.1} />
          <path d={`M${x(-10)} 218 Q${x(0)} 221 ${x(10)} 218`} strokeWidth={2.6} />
          <path d={`M${x(-10)} 222 Q${x(0)} 225 ${x(10)} 222`} strokeWidth={1.1} />
        </g>
      );
      break;
    case 'bandaPuas':
      d = (
        <g fill={tinta} stroke="none">
          <path d={`M${x(-10)} 182 Q${x(0)} 185 ${x(10)} 182 V188 Q${x(0)} 191 ${x(-10)} 188 Z`} />
          <path d={`M${x(-10)} 182 L${x(-8)} 176 L${x(-6)} 182.4 L${x(-4)} 176.6 L${x(-2)} 183 L${x(0)} 177 L${x(2)} 183 L${x(4)} 176.6 L${x(6)} 182.4 L${x(8)} 176 L${x(10)} 182 Z`} />
          <path d={`M${x(-10)} 188 L${x(-8)} 194 L${x(-6)} 188.6 L${x(-4)} 194.4 L${x(-2)} 189 L${x(0)} 195 L${x(2)} 189 L${x(4)} 194.4 L${x(6)} 188.6 L${x(8)} 194 L${x(10)} 188 Z`} />
          <path d={`M${x(-10)} 222 Q${x(0)} 225 ${x(10)} 222 V224.4 Q${x(0)} 227.4 ${x(-10)} 224.4 Z`} />
          <path d={`M${x(-10)} 229 Q${x(0)} 232 ${x(10)} 229 V230 Q${x(0)} 233 ${x(-10)} 230 Z`} />
        </g>
      );
      break;
    case 'tribal':
      d = (
        <g fill={tinta}>
          {[0, 1, 2, 3].map((i) => {
            const y = 164 + i * 17;
            return (
              <g key={i}>
                <path d={`M${x(-9)} ${y} Q${x(-6)} ${y + 8} ${x(0)} ${y + 15} Q${x(6)} ${y + 8} ${x(9)} ${y} Q${x(4)} ${y + 6} ${x(0)} ${y + 8.5} Q${x(-4)} ${y + 6} ${x(-9)} ${y} Z`} />
                <path d={`M${x(-9)} ${y + 3.5} L${x(-6)} ${y + 6} L${x(-9)} ${y + 8.5} Z M${x(9)} ${y + 3.5} L${x(6)} ${y + 6} L${x(9)} ${y + 8.5} Z`} />
              </g>
            );
          })}
        </g>
      );
      break;
    case 'maori':
      d = (
        <g fill="none" stroke={tinta} strokeWidth={1.5} strokeLinecap="round">
          {[184, 214].map((y, k) => (
            <g key={y} transform={k === 1 ? `translate(${2 * xc} 0) scale(-1 1)` : undefined}>
              <path d={`M${x(-6)} ${y + 8} C${x(-8)} ${y - 4} ${x(4)} ${y - 8} ${x(6)} ${y} C${x(7)} ${y + 5} ${x(1)} ${y + 6} ${x(0)} ${y + 2} C${x(-1)} ${y - 1} ${x(2)} ${y - 2} ${x(3)} ${y}`} />
              <path d={`M${x(-9)} ${y + 12} Q${x(-5)} ${y + 6} ${x(-1)} ${y + 12}`} strokeWidth={1} />
            </g>
          ))}
          <path d={`M${x(-10)} 164 H${x(10)}`} strokeWidth={1} />
          <path d={`M${x(-10)} 168 L${x(-8)} 172 L${x(-6)} 168 L${x(-4)} 172 L${x(-2)} 168 L${x(0)} 172 L${x(2)} 168 L${x(4)} 172 L${x(6)} 168 L${x(8)} 172 L${x(10)} 168`} strokeWidth={0.9} />
          <path d={`M${x(-10)} 200 H${x(10)}`} strokeWidth={1} />
          <path d={`M${x(-10)} 231 L${x(-8)} 227 L${x(-6)} 231 L${x(-4)} 227 L${x(-2)} 231 L${x(0)} 227 L${x(2)} 231 L${x(4)} 227 L${x(6)} 231 L${x(8)} 227 L${x(10)} 231`} strokeWidth={0.9} />
        </g>
      );
      break;
    case 'flor':
      d = (
        <g fill="none" stroke={tinta} strokeWidth={0.95} strokeLinecap="round" strokeLinejoin="round">
          {Array.from({ length: 6 }).map((_, i) => (
            <ellipse key={i} cx={x(0)} cy={194.5} rx={2.1} ry={3.6} transform={`rotate(${i * 60} ${x(0)} 200)`} />
          ))}
          <circle cx={x(0)} cy={200} r={1.7} fill={tinta} stroke="none" />
          <path d={`M${x(0)} 206 Q${x(-1.5)} 214 ${x(0)} 224`} strokeWidth={1.1} />
          <path d={`M${x(0)} 213 Q${x(-5)} 211 ${x(-6)} 207 Q${x(-2)} 207 ${x(0)} 213 Z M${x(0)} 218 Q${x(5)} 216 ${x(6)} 212 Q${x(2)} 212 ${x(0)} 218 Z`} fill={tinta} stroke="none" />
        </g>
      );
      break;
    case 'rosa':
      d = (
        <g fill="none" stroke={tinta} strokeWidth={0.95} strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${x(0)} 200 m-1 0 a1 1 0 1 1 2 0 a2.4 2.4 0 1 1 -4.8 0 a3.8 3.8 0 1 1 7.6 0 a5.2 5.2 0 0 1 -9.4 3`} />
          <path d={`M${x(-6.2)} 201 Q${x(-6)} 195 ${x(-2)} 193.6 M${x(6.2)} 201 Q${x(6.4)} 196 ${x(3)} 193.4`} />
          <path d={`M${x(0)} 208 Q${x(1.5)} 216 ${x(0)} 226`} strokeWidth={1.1} />
          <path d={`M${x(0.6)} 215 L${x(3.6)} 213.4 L${x(1.2)} 217.6 Z`} fill={tinta} stroke="none" />
          <path d={`M${x(0)} 219 Q${x(-5)} 217 ${x(-6)} 212.5 Q${x(-2)} 213 ${x(0)} 219 Z`} fill={tinta} stroke="none" />
        </g>
      );
      break;
    case 'cruz':
      d = (
        <g fill={tinta} stroke="none">
          <path d={`M${x(-1.7)} 186 H${x(1.7)} V193.5 H${x(6.5)} V197 H${x(1.7)} V214 H${x(-1.7)} V197 H${x(-6.5)} V193.5 H${x(-1.7)} Z`} />
          <path d={`M${x(0)} 189 V211`} stroke="rgba(255,255,255,0.22)" strokeWidth={0.5} />
          <path d={`M${x(-7.5)} 187.5 L${x(-5.5)} 189.5 M${x(7.5)} 187.5 L${x(5.5)} 189.5 M${x(0)} 182 V184.2 M${x(-4)} 183.4 L${x(-3)} 185 M${x(4)} 183.4 L${x(3)} 185`} stroke={tinta} strokeWidth={1} strokeLinecap="round" />
        </g>
      );
      break;
    case 'numero':
      d = (
        <g>
          <text x={x(0)} y={207} textAnchor="middle" fontSize={numero > 9 ? 15 : 19} fontWeight={800} fontFamily="Georgia, 'Times New Roman', serif" fill={tinta} transform={`rotate(-4 ${x(0)} 200)`}>{numero}</text>
          <path d={`M${x(-6)} 211 Q${x(0)} 213.5 ${x(6)} 211`} stroke={tinta} strokeWidth={0.9} fill="none" strokeLinecap="round" />
        </g>
      );
      break;
  }
  return (
    <g>
      <defs><clipPath id={clip}><path d={BRAZO(xc)} /></clipPath></defs>
      <g clipPath={`url(#${clip})`} opacity={0.82}>{d}</g>
    </g>
  );
}

// Mientras no se guarden por jugador: poco más de la mitad no tiene, el resto recibe uno o dos según su semilla
export function tatuajesDeSemilla(seed: number): ConfigTatuajes {
  const h = Math.imul(seed + 7, 2246822519) >>> 0;
  if (h % 100 < 45) return {};
  const m = MODELOS_TATUAJE;
  const a = m[(h >>> 8) % m.length].valor;
  const b = m[(h >>> 14) % m.length].valor;
  const lado = (h >>> 20) % 3; // 0: izquierdo, 1: derecho, 2: ambos
  return { izq: lado !== 1 ? a : undefined, der: lado !== 0 ? (lado === 2 ? b : a) : undefined, numero: 1 + ((h >>> 26) % 30) };
}
