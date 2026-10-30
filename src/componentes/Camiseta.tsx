import { useId } from 'react';
import type { ConfigCamiseta, ConfigEscudo, PatronCamiseta } from '../club';
import { EscudoContenido } from './Escudo';

// Lienzo de 200 x 200.
const CUERPO = 'M70 20 L52 26 L52 180 L148 180 L148 26 L130 20 Q100 40 70 20 Z';
const MANGA_IZQ = 'M52 26 L40 32 L10 70 L38 90 L52 76 Z';
const MANGA_DER = 'M148 26 L160 32 L190 70 L162 90 L148 76 Z';
const CUELLO = 'M70 20 Q100 40 130 20';

function PatronCuerpo({ patron }: { patron: PatronCamiseta }) {
  switch (patron) {
    case 'franjas':
      return (
        <>
          <rect x="71.2" y="0" width="19.2" height="200" />
          <rect x="109.6" y="0" width="19.2" height="200" />
        </>
      );
    case 'franjasFinas':
      return (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={52 + 16 * i} y={0} width={8} height={200} />
          ))}
        </>
      );
    case 'horizontales':
      return (
        <>
          {[1, 3, 5].map((i) => (
            <rect key={i} x={0} y={20 + i * 26.67} width={200} height={26.67} />
          ))}
        </>
      );
    case 'mitades':
      return <rect x="100" y="0" width="100" height="200" />;
    case 'faja':
      return <rect x="0" y="86" width="200" height="26" />;
    case 'banda':
      return <polygon points="0,60 0,92 200,150 200,118" />;
    default:
      return null;
  }
}

interface Props {
  camiseta: ConfigCamiseta;
  escudo: ConfigEscudo;
  nombre: string;
  tamano?: number; // lado en píxeles
}

export function Camiseta({ camiseta, escudo, nombre, tamano = 160 }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const clip = `clip-camiseta-${id}`;
  const inicial = nombre.trim().charAt(0).toUpperCase() || '?';
  const contorno = 'rgba(0,0,0,0.35)';
  return (
    <svg viewBox="0 0 200 200" width={tamano} height={tamano} role="img" aria-label={`Camiseta de ${nombre}`}>
      <defs>
        <clipPath id={clip}>
          <path d={CUERPO} />
        </clipPath>
      </defs>
      <path d={MANGA_IZQ} fill={camiseta.colorMangas} stroke={contorno} strokeWidth={1.5} />
      <path d={MANGA_DER} fill={camiseta.colorMangas} stroke={contorno} strokeWidth={1.5} />
      <path d={CUERPO} fill={camiseta.colorPrincipal} />
      <g clipPath={`url(#${clip})`} fill={camiseta.colorSecundario}>
        <PatronCuerpo patron={camiseta.patron} />
      </g>
      <path d={CUERPO} fill="none" stroke={contorno} strokeWidth={1.5} />
      <path d={CUELLO} fill="none" stroke={camiseta.colorCuello} strokeWidth={6} strokeLinecap="round" />
      {camiseta.mostrarEscudo && (
        <g transform="translate(66 46) scale(0.16)">
          <EscudoContenido escudo={escudo} inicial={inicial} />
        </g>
      )}
    </svg>
  );
}
