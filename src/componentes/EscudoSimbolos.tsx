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
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx={15.5 * Math.cos(rad(i * (360 / 14)))} cy={15.5 * Math.sin(rad(i * (360 / 14)))} r={6.6} />
          ))}
          <circle r="16" />
          <path d="M-9 -9 Q0 -13 9 -9 L10 3 Q8 12 0 17 Q-8 12 -10 3 Z" fill={SOMBRA} />
          <path d="M-6 -3 L-2 -1.6 L-6 -0.5 Z M6 -3 L2 -1.6 L6 -0.5 Z" fill={OSC} stroke={OSC} strokeWidth="1.2" />
          <path d="M-3 5 H3 L0 9 Z" fill={OSC} />
          <path d="M0 9 V12 M-4.5 13 Q0 15.5 4.5 13" fill="none" stroke={OSC} strokeWidth="1.3" strokeLinecap="round" />
        </g>
      );
    case 'toro':
      return (
        <g>
          {[1, -1].map((m) => (
            <g key={m} transform={`scale(${m} 1)`}>
              <path d="M-7 -8 C-13 -7 -20 -11 -22 -21 C-17 -17 -12 -16 -6 -15 Z" />
              <path d="M-9 -5 L-19 -2 L-10 1.5 Z" />
            </g>
          ))}
          <path d="M-8 -12 Q0 -15 8 -12 L9.5 2 Q8 14 3.4 19 Q0 21.5 -3.4 19 Q-8 14 -9.5 2 Z" />
          <path d="M-6 -4.4 L-2.6 -3.4 L-6 -2.4 Z M6 -4.4 L2.6 -3.4 L6 -2.4 Z" fill={OSC} stroke={OSC} strokeWidth="1.1" />
          <ellipse cx="-2.6" cy="14" rx="1.3" ry="2" fill={OSC} />
          <ellipse cx="2.6" cy="14" rx="1.3" ry="2" fill={OSC} />
          <path d="M-4 -12 Q0 -8 4 -12" fill="none" stroke={SOMBRA} strokeWidth="1.6" />
        </g>
      );
    case 'lobo':
      return (
        <g>
          <path d="M-15 -22 L-6 -10 Q0 -12 6 -10 L15 -22 L17 -3 Q15 5 8 14 L0 21 L-8 14 Q-15 5 -17 -3 Z" />
          <path d="M-13 -16 L-8.5 -9 L-6.5 -11 Z M13 -16 L8.5 -9 L6.5 -11 Z" fill={SOMBRA} />
          <path d="M-12 -3 L-4 -2.5 L-6 1 Z M12 -3 L4 -2.5 L6 1 Z" fill={OSC} />
          <path d="M-4.5 12 H4.5 L0 18 Z" fill={OSC} />
          <path d="M0 5 V12" stroke={SOMBRA} strokeWidth="1.5" />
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
          <path d="M-23 3 C-15 -6 -5 -9 3 -9 L8 -21 C10 -13 12 -9 17 -8 C20 -6 22 -3 24 -9 L21 3 L24 14 C20 9 15 10 11 9 C5 14 -6 14 -12 11 C-18 9 -21 7 -23 3 Z" />
          <circle cx="-15" cy="1" r="1.7" fill={OSC} />
          <path d="M-9 2 L-9 7 M-6 2 L-6 7 M-3 2 L-3 7" stroke={SOMBRA} strokeWidth="1.3" fill="none" />
          <path d="M-22 4.6 Q-16 8 -11 6.4" stroke={OSC} strokeWidth="1.2" fill="none" />
          <path d="M2 10 L-3 19 L9 11 Z" />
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
    case 'cruz':
      return <path d="M-6 -22 H6 V-6 H22 V6 H6 V22 H-6 V6 H-22 V-6 H-6 Z" />;
    default:
      return null;
  }
}
