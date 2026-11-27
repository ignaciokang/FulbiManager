import { useMemo, useState } from 'react';
import { OJO_OSCURO, OPCIONES_CARA, PELOS_ELIMINADOS, configAleatoria, svgCara } from '../caras';
import type { ConfigCara } from '../caras';

type Categoria = 'peloEstilo' | 'forma' | 'barba' | 'ojos' | 'expresion' | 'cejas' | 'boca' | 'detalle';

const CATEGORIAS: { clave: Categoria; titulo: string }[] = [
  { clave: 'peloEstilo', titulo: 'Peinados' },
  { clave: 'forma', titulo: 'Formas de cara' },
  { clave: 'barba', titulo: 'Barbas' },
  { clave: 'ojos', titulo: 'Ojos (modelo)' },
  { clave: 'expresion', titulo: 'Expresión' },
  { clave: 'cejas', titulo: 'Cejas' },
  { clave: 'boca', titulo: 'Bocas' },
];

const INICIAL: ConfigCara = {
  forma: 'default',
  piel: 'd9a27c',
  peloEstilo: 'shortFlat',
  peloColor: '2c1b18',
  barba: 'none',
  ojos: 'default',
  expresion: 'normal',
  ojoColor: OJO_OSCURO,
  ojoFondo: true,
  cejas: 'defaultNatural',
  boca: 'serious',
  edad: 25,
  vincha: false,
  detalle: 'ninguno',
};

// Recorte de cabeza y hombros (igual que en el juego)
function Recorte({ src, ancho, fondo }: { src: string; ancho: number; fondo: string }) {
  return (
    <div
      style={{
        position: 'relative',
        width: ancho,
        height: Math.round(ancho * 1.17),
        overflow: 'hidden',
        borderRadius: 10,
        background: fondo,
        flex: '0 0 auto',
      }}
    >
      <img
        src={src}
        alt=""
        draggable={false}
        style={{ position: 'absolute', left: '-20%', top: '2%', width: '140%', display: 'block' }}
      />
    </div>
  );
}

function Muestras({ colores, valor, onElegir }: { colores: string[]; valor: string; onElegir: (c: string) => void }) {
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {colores.map((c) => (
        <button
          key={c}
          type="button"
          aria-label={`#${c}`}
          onClick={() => onElegir(c)}
          style={{
            width: 24,
            height: 24,
            padding: 0,
            borderRadius: '50%',
            background: `#${c}`,
            border: c === valor ? '3px solid var(--acento, #3fb950)' : '2px solid rgba(255,255,255,0.25)',
            cursor: 'pointer',
          }}
        />
      ))}
    </div>
  );
}

interface Props {
  colorClub: string;
}

export default function EditorCara({ colorClub }: Props) {
  const [cfg, setCfg] = useState<ConfigCara>(INICIAL);
  const [categoria, setCategoria] = useState<Categoria>('peloEstilo');
  const [camiseta, setCamiseta] = useState(colorClub);
  const [copiado, setCopiado] = useState(false);

  const cambiar = <K extends keyof ConfigCara>(clave: K, valor: ConfigCara[K]) => setCfg((p) => ({ ...p, [clave]: valor }));
  const fondo = `color-mix(in srgb, ${camiseta} 18%, #ffffff)`;
  const principal = useMemo(() => svgCara(cfg, camiseta), [cfg, camiseta]);

  // Cada miniatura es la cara actual con esa opción puesta
  const miniaturas = useMemo(
    () =>
      OPCIONES_CARA[categoria].map((opcion) => ({
        opcion,
        src: svgCara({ ...cfg, [categoria]: opcion }, camiseta),
      })),
    [categoria, cfg, camiseta],
  );

  // Peinados deshabilitados, con la cara actual puesta (solo en la pestaña Peinados)
  const eliminados = useMemo(
    () =>
      categoria === 'peloEstilo'
        ? PELOS_ELIMINADOS.map((opcion) => ({ opcion, src: svgCara({ ...cfg, peloEstilo: opcion }, camiseta) }))
        : [],
    [categoria, cfg, camiseta],
  );

  async function copiar() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(cfg));
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1500);
    } catch {
      /* sin portapapeles */
    }
  }

  const selector = (titulo: string, clave: 'ojos' | 'expresion' | 'cejas' | 'boca' | 'detalle' | 'barba' | 'forma' | 'peloEstilo') => (
    <label>
      {titulo}
      <select value={cfg[clave]} onChange={(e) => cambiar(clave, e.target.value as never)}>
        {OPCIONES_CARA[clave].map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <section className="panel" style={{ marginTop: 16 }}>
      <h2>Editor de caras</h2>
      <p className="ayuda">
        Armá una cara a tu gusto. Abajo ves todas las opciones de cada categoría puestas sobre la cara actual: tocá una
        para elegirla.
      </p>

      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
          <Recorte src={principal} ancho={220} fondo={fondo} />
          <div style={{ display: 'flex', gap: 8 }}>
            <Recorte src={principal} ancho={56} fondo={fondo} />
            <Recorte src={principal} ancho={34} fondo={fondo} />
          </div>
          <div className="controles">
            <button type="button" className="boton-principal" onClick={() => setCfg(configAleatoria())}>
              Aleatoria
            </button>
            <button type="button" onClick={copiar}>
              {copiado ? '¡Copiado!' : 'Copiar configuración'}
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 10, flex: '1 1 320px', minWidth: 280 }}>
          <div className="controles">
            {selector('Peinado', 'peloEstilo')}
            {selector('Forma de cara', 'forma')}
            {selector('Barba', 'barba')}
          </div>
          <div className="controles">
            {selector('Ojos (modelo)', 'ojos')}
            {selector('Expresión', 'expresion')}
            {selector('Cejas', 'cejas')}
            {selector('Boca', 'boca')}
          </div>
          <div>
            <small>Color de pelo y barba</small>
            <Muestras colores={OPCIONES_CARA.pelos} valor={cfg.peloColor} onElegir={(c) => cambiar('peloColor', c)} />
          </div>
          <div>
            <small>Color de ojos</small>
            <Muestras colores={OPCIONES_CARA.ojosColores} valor={cfg.ojoColor} onElegir={(c) => cambiar('ojoColor', c)} />
          </div>
          <div className="controles">
            <label className="casilla">
              <input type="checkbox" checked={!!cfg.ojoFondo} onChange={(e) => cambiar('ojoFondo', e.target.checked)} />
              Fondo blanco en los ojos
            </label>
          </div>
          <div>
            <small>Tono de piel</small>
            <Muestras colores={OPCIONES_CARA.pieles} valor={cfg.piel} onElegir={(c) => cambiar('piel', c)} />
          </div>
          <div className="controles">
            <label>
              Camiseta
              <input type="color" value={camiseta} onChange={(e) => setCamiseta(e.target.value)} />
            </label>
          </div>
          <div className="controles">
            <label className="casilla">
              <input type="checkbox" checked={cfg.vincha} onChange={(e) => cambiar('vincha', e.target.checked)} />
              Vincha
            </label>
          </div>
        </div>
      </div>

      <div className="controles" style={{ marginTop: 16 }}>
        {CATEGORIAS.map((c) => (
          <button
            key={c.clave}
            type="button"
            className={c.clave === categoria ? 'boton-principal' : ''}
            onClick={() => setCategoria(c.clave)}
          >
            {c.titulo} ({OPCIONES_CARA[c.clave].length})
          </button>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))', gap: 10 }}>
        {miniaturas.map(({ opcion, src }) => (
          <button
            key={opcion}
            type="button"
            onClick={() => cambiar(categoria, opcion as never)}
            style={{
              padding: 4,
              background: 'transparent',
              border: cfg[categoria] === opcion ? '2px solid var(--acento, #3fb950)' : '2px solid transparent',
              borderRadius: 12,
              cursor: 'pointer',
              color: 'inherit',
            }}
          >
            <Recorte src={src} ancho={92} fondo={fondo} />
            <div style={{ fontSize: 11, marginTop: 4, wordBreak: 'break-word' }}>{opcion}</div>
          </button>
        ))}
      </div>

      {eliminados.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <h3 style={{ margin: '0 0 6px' }}>Eliminados ({eliminados.length})</h3>
          <p className="ayuda">Están deshabilitados. Tocá uno para probarlo en la cara y decime cuáles querés traer de vuelta.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))', gap: 10 }}>
            {eliminados.map(({ opcion, src }) => (
              <button
                key={opcion}
                type="button"
                onClick={() => cambiar('peloEstilo', opcion)}
                style={{
                  padding: 4,
                  background: 'rgba(220, 38, 38, 0.28)',
                  border: cfg.peloEstilo === opcion ? '2px solid #fca5a5' : '2px solid rgba(220, 38, 38, 0.55)',
                  borderRadius: 12,
                  cursor: 'pointer',
                  color: 'inherit',
                }}
              >
                <Recorte src={src} ancho={92} fondo={fondo} />
                <div style={{ fontSize: 11, marginTop: 4, wordBreak: 'break-word' }}>{opcion}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
