import { srcCara } from '../caras';

interface Props {
  seed: number;
  colorCamiseta: string;
  forma?: 'circulo' | 'cuadrado';
  zoom?: number; // % de ampliación de la imagen
  desplazamiento?: number; // % hacia arriba/abajo
  className?: string;
}

// Recorte de cabeza y hombros. El tamaño lo define el contenedor (CSS), la cara se adapta.
export function CaraJugador({ seed, colorCamiseta, forma = 'circulo', zoom = 140, desplazamiento = 2, className = '' }: Props) {
  return (
    <div
      className={`cara cara-${forma} ${className}`}
      style={{ background: `color-mix(in srgb, ${colorCamiseta} 18%, #ffffff)` }}
    >
      <img
        src={srcCara(seed, colorCamiseta)}
        alt=""
        draggable={false}
        style={{ left: `${(100 - zoom) / 2}%`, top: `${desplazamiento}%`, width: `${zoom}%` }}
      />
    </div>
  );
}
