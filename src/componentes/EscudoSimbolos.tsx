import type { ReactElement } from 'react';
import type { SimboloEscudo } from '../club';

// Símbolos nuevos del escudo. Están centrados en (0,0), dentro de unos ±23, y usan el color de relleno del grupo.
// Los detalles oscuros usan rgba(0,0,0,…) para que funcionen con cualquier color.
const OSC = 'rgba(0,0,0,0.62)';
const SOMBRA = 'rgba(0,0,0,0.26)';
const rad = (g: number) => (g * Math.PI) / 180;

// Plumas de un ala: salen de un punto base y se abren en abanico
function plumas(base: [number, number], angulos: number[], largos: number[], k = 1): ReactElement[] {
  return angulos.map((a, i) => (
    <path
      key={i}
      d="M0 0 C8 -5.2 20 -4.6 28 0 C20 4.6 8 5.2 0 0 Z"
      transform={`translate(${base[0]} ${base[1]}) rotate(${a}) scale(${(largos[i] / 28) * k})`}
      stroke="rgba(0,0,0,0.5)"
      strokeWidth={1.1}
    />
  ));
}

function engranaje(): string {
  const pts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const c = i * 45;
    for (const [r, d] of [[15, -14], [21.5, -9], [21.5, 9], [15, 14]] as const) {
      const a = rad(c + d);
      pts.push(`${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`);
    }
  }
  return `M${pts.join(' L')} Z M6.5 0 A6.5 6.5 0 1 0 -6.5 0 A6.5 6.5 0 1 0 6.5 0 Z`;
}

function estrellaBrujula(): string {
  const radios = [22, 5.5, 13, 5.5];
  const pts = Array.from({ length: 16 }, (_, i) => {
    const r = radios[i % 4];
    const a = rad(-90 + i * 22.5);
    return `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`;
  });
  return pts.join(' ');
}

function estrellaN(puntas: number, R: number, r: number): string {
  return Array.from({ length: puntas * 2 }, (_, i) => {
    const rr = i % 2 === 0 ? R : r;
    const a = rad(-90 + (i * 180) / puntas);
    return `${(rr * Math.cos(a)).toFixed(2)},${(rr * Math.sin(a)).toFixed(2)}`;
  }).join(' ');
}

export function SimboloNuevo({ simbolo }: { simbolo: SimboloEscudo }): ReactElement | null {
  switch (simbolo) {
    case 'aguila':
      return (
        <g transform="translate(0 2)">
          {[1, -1].map((m) => (
            <g key={m} transform={`scale(${m} 1)`}>
              <path d="M3 -6 C9 -17 18 -23 24 -20 L21 -13 L24 -10 L20 -5 L22 0 L16 2 L16 8 L9 6 L5 12 Z" />
              <path d="M8 -5 L22 -12 M7 0 L20 -3 M6 5 L15 3" stroke={SOMBRA} strokeWidth="1.2" fill="none" />
            </g>
          ))}
          <path d="M-8 14 L-5 24 L0 20 L5 24 L8 14 Z" />
          <path d="M0 -9 C5 -9 7 -4 6 3 L3.5 16 L0 20 L-3.5 16 L-6 3 C-7 -4 -5 -9 0 -9 Z" />
          <circle cx="0" cy="-13.5" r="5" />
          <path d="M3.4 -15.2 C9 -15 11 -11 8.6 -8 C8 -10.4 5.6 -11 3.2 -10.6 Z" />
          <circle cx="1.8" cy="-14.4" r="1.2" fill={OSC} />
        </g>
      );
    case 'leon':
      return (
        <g>
          <polygon points="0,-23 4.6,-17.5 10.9,-20.2 12.5,-13.4 19.3,-12.7 18,-5.6 23,-0.5 18.2,4.5 21,10.8 14.4,12.6 13.4,19.6 6.7,17.8 2.6,23 -2.6,23 -6.7,17.8 -13.4,19.6 -14.4,12.6 -21,10.8 -18.2,4.5 -23,-0.5 -18,-5.6 -19.3,-12.7 -12.5,-13.4 -10.9,-20.2 -4.6,-17.5" />
          <path fill="rgba(0,0,0,0.65)" d="M0 -13 C8 -13 12 -7 11.5 2 C11 10 6 16 0 17 C-6 16 -11 10 -11.5 2 C-12 -7 -8 -13 0 -13 Z" />
          <path d="M-8 -3 L-3 -2 L-4 1.5 Z M8 -3 L3 -2 L4 1.5 Z M-3 8 H3 L0 12 Z" />
          <path d="M0 3 V8 M0 12 Q-4 15 -7 12 M0 12 Q4 15 7 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case 'toro':
      return (
        <g>
          <path d="M-8.5 -10 H8.5 L12 3 L6.5 20 H-6.5 L-12 3 Z" />
          <path d="M9 -8 C18 -7 23 -12 22.5 -23 C19 -15 14 -14 8 -15 Z" />
          <path d="M-9 -8 C-18 -7 -23 -12 -22.5 -23 C-19 -15 -14 -14 -8 -15 Z" />
          <path d="M11 -4 L19 -2 L12 2 Z M-11 -4 L-19 -2 L-12 2 Z" />
          <path fill="rgba(0,0,0,0.62)" d="M-8 -3 L-3 -1 L-4 2.5 Z M8 -3 L3 -1 L4 2.5 Z M-7 12 H7 L6 19 H-6 Z" />
          <circle cx="-2.6" cy="15" r="1.2" />
          <circle cx="2.6" cy="15" r="1.2" />
        </g>
      );
    case 'lobo':
      return (
        <g>
          <path d="M0 -9 L5 -12 L12 -25 L17.5 -9 L23 -3 L17 5 L21.5 14 L10 12 L6 20 L0 23.5 Z" />
          <path d="M0 -9 L-5 -12 L-12 -25 L-17.5 -9 L-23 -3 L-17 5 L-21.5 14 L-10 12 L-6 20 L0 23.5 Z" />
          <path fill="rgba(0,0,0,0.62)" d="M4 -1 L13 -5.5 L10.5 1.5 Z M-4 -1 L-13 -5.5 L-10.5 1.5 Z M-3.4 17 H3.4 L0 22 Z M0 -9 L2.2 2 L0 9 L-2.2 2 Z" />
        </g>
      );
    case 'buho':
      return (
        <g>
          <path d="M0 -17 C10 -17 15 -9 15 1 C15 12 8 21 0 21 C-8 21 -15 12 -15 1 C-15 -9 -10 -17 0 -17 Z" />
          <path d="M-13 -13 L-16 -23 L-6 -16 Z M13 -13 L16 -23 L6 -16 Z" />
          <circle cx="-6.4" cy="-4.4" r="6.4" fill="rgba(255,255,255,0.88)" />
          <circle cx="6.4" cy="-4.4" r="6.4" fill="rgba(255,255,255,0.88)" />
          <circle cx="-6" cy="-4" r="2.9" fill={OSC} />
          <circle cx="6" cy="-4" r="2.9" fill={OSC} />
          <path d="M-2.4 0 L2.4 0 L0 5.4 Z" fill={OSC} />
          <path d="M-7 9 Q-4 12 0 9 Q4 12 7 9 M-5 14 Q-2.5 16.5 0 14 Q2.5 16.5 5 14" fill="none" stroke={SOMBRA} strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case 'tiburon':
      return (
        <g>
          <path d="M-18 14 C-8 12 2 4 5 -22 C9 -6 15 6 21 14 Z" />
          <path d="M-23 19 q5.7 -5 11.5 0 t11.5 0 t11.5 0 t11.5 0" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      );
    case 'caballo':
      return (
        <g transform="translate(0 1)">
          <path d="M-13 22 L-11 6 C-19 2 -17 -8 -9 -14 L-9 -23 L-3 -17 C5 -22 15 -15 17 -4 L19 4 L10 6 L8 9 C6 15 8 19 11 22 Z" />
          <circle cx="2" cy="-9" r="1.7" fill={OSC} />
          <path d="M-9 -23 C-14 -14 -13 -2 -9 6" fill="none" stroke={SOMBRA} strokeWidth="3" />
        </g>
      );
    case 'calavera':
      return (
        <g>
          <g stroke={OSC} strokeWidth="1.2">
            {[38, -38].map((r) => (
              <g key={r} transform={`rotate(${r})`}>
                <rect x="-24" y="-2.4" width="48" height="4.8" rx="2.4" />
                <circle cx="-24" cy="-2.6" r="3.1" /><circle cx="-24" cy="2.6" r="3.1" /><circle cx="24" cy="-2.6" r="3.1" /><circle cx="24" cy="2.6" r="3.1" />
              </g>
            ))}
          </g>
          <path d="M-12 3 C-17 -11 -8 -21 0 -21 C8 -21 17 -11 12 3 L9 6 V12 H-9 V6 Z" stroke={OSC} strokeWidth="1.2" />
          <circle cx="-5.2" cy="-5" r="3.9" fill={OSC} />
          <circle cx="5.2" cy="-5" r="3.9" fill={OSC} />
          <path d="M0 1 L-2.3 6 H2.3 Z" fill={OSC} />
          <path d="M-3.5 8 V12 M0 8 V12 M3.5 8 V12" stroke={OSC} strokeWidth="1.1" />
        </g>
      );
    case 'casco':
      return (
        <g transform="translate(0 2)">
          <path d="M0 -24 C-5 -31 5 -32 13 -26 C7 -27 6 -24 0 -24 Z" />
          <path d="M-13 20 V-6 C-13 -18 -7 -23 0 -23 C7 -23 13 -18 13 -6 V20 L7 14 H-7 Z" />
          <rect x="-9.5" y="-8" width="19" height="4.4" rx="1.2" fill={OSC} />
          <path d="M0 -3.6 V12 M-4 4 H4 M-4 8 H4" stroke={OSC} strokeWidth="1.3" fill="none" />
          <path d="M0 -23 V-9" stroke={SOMBRA} strokeWidth="2" />
        </g>
      );
    case 'martillos':
      return (
        <>
          {[-40, 40].map((r) => (
            <g key={r} transform={`rotate(${r})`}>
              <rect x="-2" y="-14" width="4" height="38" rx="1.4" />
              <rect x="-10" y="-23" width="20" height="10" rx="2" />
              <rect x="-10" y="-20" width="20" height="2" fill={SOMBRA} />
            </g>
          ))}
        </>
      );
    case 'engranaje':
      return <path d={engranaje()} fillRule="evenodd" />;
    case 'velero':
      return (
        <g>
          <path d="M-19 12 H19 L12 21 H-12 Z" />
          <rect x="-1" y="-21" width="2.2" height="33" />
          <path d="M3.4 -21 V9 H19 Z" />
          <path d="M-3.4 -14 V9 H-17 Z" />
        </g>
      );
    case 'montana':
      return (
        <g>
          <path d="M-23 19 L-8 -7 L-2 3 L8 -19 L23 19 Z" />
          <path d="M8 -19 L13.5 -8 L9.5 -10.5 L7.5 -7 L3.5 -10.5 Z M-8 -7 L-4.6 -1 L-7.4 -3 L-9.5 -1 Z" fill="rgba(255,255,255,0.7)" />
        </g>
      );
    case 'palmera':
      return (
        <g>
          <path d="M-3 20 Q0 4 5 -8" fill="none" stroke="currentColor" strokeWidth="4.4" strokeLinecap="round" />
          {[-175, -140, -105, -65, -28, 8].map((a) => (
            <path key={a} d="M0 0 C6 -9 16 -10 23 -3 C15 -3.4 7 -2.4 0 0 Z" transform={`translate(5 -9) rotate(${a})`} />
          ))}
          <path d="M-17 21 Q0 14 17 21 Z" />
        </g>
      );
    case 'cohete':
      return (
        <g transform="rotate(40)">
          <path d="M0 -23 C9 -15 9 4 6.5 13 H-6.5 C-9 4 -9 -15 0 -23 Z" />
          <path d="M-6.5 3 L-15 17 L-6.5 12 Z M6.5 3 L15 17 L6.5 12 Z" />
          <circle cx="0" cy="-7" r="3.4" fill={OSC} />
          <path d="M-3.4 15 L0 25 L3.4 15 Z" />
        </g>
      );
    case 'botin':
      return (
        <g>
          <path d="M-22 11 V-6 Q-22 -9 -19 -9 H-7 L-5 -15 H4 L6.5 -4 Q17 -3 22 5.5 V11 Z" />
          {[-17, -8, 5, 15].map((x) => <rect key={x} x={x} y="11" width="3.6" height="4.6" rx="1" />)}
          <path d="M-4 -9 L1 -5 M0 -12 L5 -8" stroke={OSC} strokeWidth="1.4" fill="none" />
          <path d="M-22 5 H22" stroke={SOMBRA} strokeWidth="1.6" />
        </g>
      );
    case 'bandera':
      return (
        <g>
          <rect x="-14" y="-23" width="3.2" height="46" rx="1.2" />
          <path d="M-10.8 -21 Q-1 -27 8 -21 T23 -21 V-3 Q14 3 5 -3 T-10.8 -3 Z" />
          <path d="M-10.8 -12 Q-1 -18 8 -12 T23 -12" fill="none" stroke={SOMBRA} strokeWidth="1.6" />
        </g>
      );
    case 'cruzMaltesa':
      return (
        <g>
          {[0, 90, 180, 270].map((r) => <path key={r} d="M0 0 L-9 -22 L0 -16.5 L9 -22 Z" transform={`rotate(${r})`} />)}
          <circle r="5" fill={SOMBRA} />
        </g>
      );
    case 'ojo':
      return (
        <g>
          <path d="M-23 0 Q0 -21 23 0 Q0 21 -23 0 Z" />
          <circle r="9" fill={OSC} />
          <circle r="4" fill="rgba(255,255,255,0.9)" />
          <circle cx="-3" cy="-3" r="1.8" fill="#fff" />
        </g>
      );
    case 'ala':
      return (
        <g transform="translate(0 4)">
          {plumas([-15, 15], [-100, -80, -58, -36, -14, 8], [38, 42, 40, 35, 29, 22], 0.95)}
          <path d="M-18 16 C-22 6 -17 -4 -8 -8 C-2 -6 0 2 -2 12 C-6 18 -14 20 -18 16 Z" stroke="rgba(0,0,0,0.5)" strokeWidth="1.1" />
        </g>
      );
    case 'timon':
      return (
        <g>
          <circle r="12.5" fill="none" stroke="currentColor" strokeWidth="3.6" />
          <circle r="4.6" />
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 45})`}>
              <rect x="-1.5" y="-21" width="3" height="17" rx="1" />
              <circle cy="-21.5" r="2.5" />
            </g>
          ))}
        </g>
      );
    case 'brujula':
      return (
        <g>
          <polygon points={estrellaBrujula()} />
          <circle r="17" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle r="2.4" fill={OSC} />
        </g>
      );
    case 'llave':
      return (
        <g transform="rotate(35)">
          <circle cy="-15" r="6.6" fill="none" stroke="currentColor" strokeWidth="4" />
          <rect x="-2" y="-9" width="4" height="31" rx="1" />
          <rect x="2" y="9" width="7.5" height="4" />
          <rect x="2" y="16" width="5.5" height="4" />
        </g>
      );
    case 'gaviota':
      return <path d="M-23 3 Q-13 -15 0 3 Q13 -15 23 3" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />;
    case 'ola':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round">
          {[-12, 0, 12].map((y) => <path key={y} d={`M-22 ${y} q5.5 -8 11 0 t11 0 t11 0 t11 0`} />)}
        </g>
      );
    case 'estrella8':
      return <polygon points={estrellaN(8, 23, 10)} />;
    case 'estrellaAnillo':
      return (
        <g>
          <circle r="20.5" fill="none" stroke="currentColor" strokeWidth="3" />
          <polygon points={estrellaN(5, 14, 5.6)} />
        </g>
      );
    case 'aspa':
      return <path transform="rotate(45) scale(0.82)" d="M-6 -22 H6 V-6 H22 V6 H6 V22 H-6 V6 H-22 V-6 H-6 Z" />;
    case 'cruzPatada':
      return <path d="M-9 -22 H9 L4 -4 L22 -9 V9 L4 4 L9 22 H-9 L-4 4 L-22 9 V-9 L-4 -4 Z" />;
    case 'solRadiante':
      return (
        <g>
          <polygon points={estrellaN(12, 23, 13)} />
          <circle r="6.5" fill="none" stroke={OSC} strokeWidth="1.8" />
        </g>
      );
    case 'laurel':
      return (
        <g>
          {[1, -1].map((m) => (
            <g key={m} transform={`scale(${m} 1)`}>
              <path d="M-3 21 A19 19 0 0 1 -17 -10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              {[104, 130, 156, 182, 208, 234].map((g) => {
                const a = rad(g);
                return (
                  <ellipse key={g} cx={(18 * Math.cos(a)).toFixed(2)} cy={(18 * Math.sin(a)).toFixed(2)} rx="6.2" ry="2.7" transform={`rotate(${g + 60} ${(18 * Math.cos(a)).toFixed(2)} ${(18 * Math.sin(a)).toFixed(2)})`} />
                );
              })}
            </g>
          ))}
        </g>
      );
    case 'hachas':
      return (
        <g>
          {[1, -1].map((m) => (
            <g key={m} transform={`scale(${m} 1) rotate(32) scale(0.98)`}>
              <path d="M-1.9 -21 H1.9 V23 H-1.9 Z" />
              <path d="M1.9 -21 C15 -23 19 -12 16.5 -3 C11 -8 6 -8 1.9 -8 Z" />
            </g>
          ))}
        </g>
      );
    case 'antorcha':
      return (
        <g>
          <path d="M-3 6 H3 L2 23 H-2 Z" />
          <path d="M-9 -4 H9 L4.5 6 H-4.5 Z" />
          <path d="M0 -24 C8 -16 10 -11 8.5 -6.5 H-8.5 C-10 -12 -4 -15 0 -24 Z" />
          <path d="M0 -14 C3.5 -10.5 4 -8.5 3.6 -6.5 H-3.6 C-4 -9 -2 -11 0 -14 Z" fill={SOMBRA} />
        </g>
      );
    case 'espada':
      return (
        <g>
          <path d="M0 -25 L4 -18 V5 H-4 V-18 Z" />
          <path d="M-12 5 H12 V9 H-12 Z" />
          <path d="M-2.2 9 H2.2 V19 H-2.2 Z" />
          <circle cy="21.5" r="2.8" />
          <path d="M0 -17 V3" stroke={SOMBRA} strokeWidth="1.2" fill="none" />
        </g>
      );
    case 'lanza':
      return (
        <g>
          <path d="M-1.5 -6 H1.5 V25 H-1.5 Z" />
          <path d="M0 -26 L6.5 -11 L0 -6 L-6.5 -11 Z" />
          <path d="M-5 -2 H5 L3 2 H-3 Z" />
          <path d="M0 -22 V-9" stroke={SOMBRA} strokeWidth="1.2" fill="none" />
        </g>
      );
    case 'circulo':
      return <circle r="21" />;
    case 'semicirculo':
      return <path d="M-22 11 A22 22 0 0 1 22 11 Z" />;
    case 'cuadrado':
      return <rect x="-19" y="-19" width="38" height="38" />;
    case 'rombo':
      return <path d="M0 -23 L17 0 L0 23 L-17 0 Z" />;
    case 'triangulo':
      return <path d="M0 -21 L22 17 H-22 Z" />;
    case 'cruz':
      return <path d="M-6 -22 H6 V-6 H22 V6 H6 V22 H-6 V6 H-22 V-6 H-6 Z" />;
    default:
      return null;
  }
}
