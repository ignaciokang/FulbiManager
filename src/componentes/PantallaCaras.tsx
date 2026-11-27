import { useMemo, useState } from 'react';
import { createAvatar } from '@dicebear/core';
import * as avataaars from '../estilo/index.js';
import type { ConfigClub } from '../club';
import EditorCara from './EditorCara';

const APELLIDOS = [
  'Gómez', 'Fernández', 'Rodríguez', 'López', 'Martínez', 'Pérez', 'Sánchez', 'Romero', 'Díaz', 'Álvarez',
  'Torres', 'Ruiz', 'Ramírez', 'Flores', 'Benítez', 'Acosta', 'Medina', 'Herrera', 'Suárez', 'Aguirre',
  'Giménez', 'Molina', 'Silva', 'Castro', 'Rojas', 'Ortiz', 'Núñez', 'Luna', 'Cabrera', 'Ríos',
];

interface Kit {
  fondo: string;
  camiseta: string;
  cuello: string;
}

const KITS: Kit[] = [
  { fondo: '#fde2e2', camiseta: '#d62828', cuello: '#ffffff' },
  { fondo: '#dbeafe', camiseta: '#1d4ed8', cuello: '#ffd43b' },
  { fondo: '#ccfbf1', camiseta: '#0f766e', cuello: '#ffffff' },
  { fondo: '#e5e7eb', camiseta: '#111827', cuello: '#e11d48' },
  { fondo: '#fef3c7', camiseta: '#f59e0b', cuello: '#111827' },
  { fondo: '#ede9fe', camiseta: '#7c3aed', cuello: '#ffffff' },
  { fondo: '#c7d2fe', camiseta: '#ffffff', cuello: '#1d4ed8' },
  { fondo: '#dcfce7', camiseta: '#15803d', cuello: '#fef08a' },
];

const PELO_ESTILOS = [
  // clásicos del estilo original (solo masculinos)
  'none', 'dreads01', 'dreads02', 'frizzle', 'shaggyMullet', 'shortCurly', 'shortFlat', 'shortFlat', 'shortRound',
  'shortWaved', 'sides', 'theCaesar', 'theCaesarAndSidePart', 'fro',
  // cortes propios (src/estilo/components/topNuevos.js)
  'fade', 'fade', 'undercut', 'quiff',
  'textured', 'manBun', 'tightCurls', 'pompadour',
];
const PELO_COLORES = ['2c1b18', '2c1b18', '4a312c', '724133', 'a55728', 'b58143', 'd6b370', 'c93305'];
const PELO_CANOSO = 'e8e1e1';
const BARBAS = ['none', 'none', 'none', 'beardLight', 'beardMedium', 'beardMajestic', 'moustacheFancy', 'moustacheMagnum'];
const ACCESORIOS = ['none']; // sin anteojos
const OJOS = ['default', 'default', 'happy', 'side', 'squint', 'surprised', 'wink'];
const CEJAS = [
  'defaultNatural', 'flatNatural', 'raisedExcitedNatural', 'sadConcernedNatural', 'unibrowNatural',
  'upDownNatural', 'angryNatural', 'default',
];
const BOCAS = ['default', 'default', 'smile', 'smile', 'serious', 'twinkle', 'concerned', 'grimace'];
const PIELES = ['f8d5b8', 'eac19b', 'd9a27c', 'b97a56', '8d5a3b', '5f3a22'];

function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface JugadorCara {
  seed: number;
  nombre: string;
  edad: number;
  kit: Kit;
  pelo: string;
  top: string;
  barba: string;
  accesorio: string;
  ojos: string;
  cejas: string;
  boca: string;
  piel: string;
}

function crearJugador(seed: number): JugadorCara {
  const r = mulberry32(seed);
  const pick = <T,>(a: T[]): T => a[Math.floor(r() * a.length)];
  const edad = 18 + Math.floor(r() * 20);
  let pelo = pick(PELO_COLORES);
  if (edad >= 33 && r() < 0.6) pelo = PELO_CANOSO;
  return {
    seed,
    nombre: pick(APELLIDOS),
    edad,
    kit: pick(KITS),
    pelo,
    top: pick(PELO_ESTILOS),
    barba: edad >= 22 ? pick(BARBAS) : 'none',
    accesorio: pick(ACCESORIOS),
    ojos: pick(OJOS),
    cejas: pick(CEJAS),
    boca: pick(BOCAS),
    piel: pick(PIELES),
  };
}

function dibujar(j: JugadorCara, colorCamiseta: string): string {
  const opciones: Record<string, unknown> = {
    seed: String(j.seed),
    style: ['default'],
    clothing: ['shirtCrewNeck'],
    clothesColor: [colorCamiseta.replace('#', '')],
    skinColor: [j.piel],
    hairColor: [j.pelo],
    facialHairColor: [j.pelo],
    eyes: [j.ojos],
    eyebrows: [j.cejas],
    mouth: [j.boca],
    top: j.top === 'none' ? ['shortFlat'] : [j.top],
    topProbability: j.top === 'none' ? 0 : 100,
    facialHair: j.barba === 'none' ? ['beardLight'] : [j.barba],
    facialHairProbability: j.barba === 'none' ? 0 : 100,
    accessories: j.accesorio === 'none' ? ['round'] : [j.accesorio],
    accessoriesProbability: j.accesorio === 'none' ? 0 : 100,
  };
  return createAvatar(avataaars, opciones as never).toDataUri();
}

interface PropsTarjeta {
  src: string;
  kit: Kit;
  zoom: number;
  desplazamiento: number;
  camisetaClub: boolean;
  altoCamiseta: number;
}

function Tarjeta({ src, kit, zoom, desplazamiento, camisetaClub, altoCamiseta }: PropsTarjeta) {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '120 / 140',
        overflow: 'hidden',
        borderRadius: 12,
        background: kit.fondo,
      }}
    >
      <img
        src={src}
        alt=""
        style={{
          position: 'absolute',
          left: `${(100 - zoom) / 2}%`,
          top: `${desplazamiento}%`,
          width: `${zoom}%`,
          display: 'block',
        }}
      />
      {camisetaClub && (
        <svg
          viewBox="0 0 120 140"
          style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}
          aria-hidden="true"
        >
          <g transform={`translate(0 ${altoCamiseta})`}>
            <path
              d="M-10 200 L-10 142 C0 134 26 126 46 123 Q60 134 74 123 C94 126 120 134 130 142 L130 200 Z"
              fill={kit.camiseta}
            />
            <path d="M46 123 Q60 134 74 123" fill="none" stroke={kit.cuello} strokeWidth="5" strokeLinecap="round" />
          </g>
        </svg>
      )}
    </div>
  );
}

interface Props {
  club: ConfigClub;
}

export default function PantallaCaras({ club }: Props) {
  const [base, setBase] = useState(() => Math.floor(Math.random() * 100000));
  const [zoom, setZoom] = useState(160);
  const [desplazamiento, setDesplazamiento] = useState(-3);
  const [altoCamiseta, setAltoCamiseta] = useState(-4);
  const [camisetaClub, setCamisetaClub] = useState(false);
  const [usarMiClub, setUsarMiClub] = useState(false);
  const [tabla, setTabla] = useState(false);

  const kitMio = useMemo<Kit>(
    () => ({
      fondo: `color-mix(in srgb, ${club.camisetaTitular.colorPrincipal} 16%, #ffffff)`,
      camiseta: club.camisetaTitular.colorPrincipal,
      cuello: club.camisetaTitular.colorSecundario,
    }),
    [club.camisetaTitular.colorPrincipal, club.camisetaTitular.colorSecundario],
  );

  const tarjetas = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const jugador = crearJugador(base + i * 7919);
        const kit = usarMiClub ? kitMio : jugador.kit;
        return { jugador, kit, src: dibujar(jugador, kit.camiseta) };
      }),
    [base, usarMiClub, kitMio],
  );

  return (
    <main style={{ padding: '16px 24px' }}>
      <section className="panel">
        <h2>Prueba de caras (DiceBear, estilo Avataaars)</h2>
        <div className="controles">
          <button type="button" className="boton-principal" onClick={() => setBase(Math.floor(Math.random() * 100000))}>
            Generar otros
          </button>
          <label>
            Zoom ({zoom}%)
            <input type="range" min={100} max={220} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
          </label>
          <label>
            Altura de la cara ({desplazamiento})
            <input
              type="range"
              min={-40}
              max={20}
              value={desplazamiento}
              onChange={(e) => setDesplazamiento(Number(e.target.value))}
            />
          </label>
          <label>
            Altura de la camiseta ({altoCamiseta})
            <input
              type="range"
              min={-30}
              max={20}
              value={altoCamiseta}
              onChange={(e) => setAltoCamiseta(Number(e.target.value))}
            />
          </label>
        </div>
        <div className="controles">
          <label className="casilla">
            <input type="checkbox" checked={camisetaClub} onChange={(e) => setCamisetaClub(e.target.checked)} />
            Dibujar camiseta del club encima de la original
          </label>
          <label className="casilla">
            <input type="checkbox" checked={usarMiClub} onChange={(e) => setUsarMiClub(e.target.checked)} />
            Usar los colores de mi club
          </label>
          <label className="casilla">
            <input type="checkbox" checked={tabla} onChange={(e) => setTabla(e.target.checked)} />
            Tamaño de tabla
          </label>
        </div>
        <div
          style={
            tabla
              ? { display: 'flex', flexWrap: 'wrap', gap: 8 }
              : { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 12 }
          }
        >
          {tarjetas.map(({ jugador, kit, src }) => (
            <div key={jugador.seed} style={tabla ? { width: 56 } : undefined}>
              <Tarjeta
                src={src}
                kit={kit}
                zoom={zoom}
                desplazamiento={desplazamiento}
                camisetaClub={camisetaClub}
                altoCamiseta={altoCamiseta}
              />
              {!tabla && (
                <p style={{ margin: '6px 0 0', fontSize: 13 }}>
                  {jugador.nombre} <span style={{ color: 'var(--suave)' }}>{jugador.edad} años</span>
                </p>
              )}
            </div>
          ))}
        </div>
        <p className="ayuda">
          La camiseta original del avatar ya toma el color de tu club. Si preferís la que dibujamos nosotros (con cuello
          de otro color), activá la casilla. Si la cara queda cortada, ajustá los tres controles y decime los valores
          que mejor se vean.
        </p>
      </section>
      <EditorCara colorClub={club.camisetaTitular.colorPrincipal} />
    </main>
  );
}
