import { useEffect, useState, type ReactNode } from 'react';
import { KITS, type KitClave } from '../club';
import {
  CLUB_POR_DEFECTO,
} from '../club';
import type { CapaCamiseta, ConfigCamiseta, ConfigClub, DetalleManga, DisenoCapa, EstiloCuello } from '../club';
import { coloresMediasDe, coloresPantalonDe, estiloMediasDe, estiloPantalonDe, MAX_COLORES_PIEZA } from '../club';
import { capaCon, capasDe, coloresCuelloDe, coloresDe, coloresMangaDe, contrasteDe, MAX_COLORES_CUELLO, MAX_COLORES_MANGA, DISENOS_CAPA, MAX_COLORES, MODELOS_CAMISETA, MARCAS_CAMISETA } from '../club';
import { MarcaDibujo } from './MarcaCamiseta';
import { Camiseta } from './Camiseta';
import { CuerpoJugador, guantesDeSemilla } from './CuerpoJugador';
import { ESTILOS_MEDIAS, ESTILOS_PANTALON, Media, Pantalon } from './Uniforme';
import { Escudo } from './Escudo';
import { EditorEscudo } from './EditorEscudo';

// Colores guardados con 📌: valen para todas las piezas (mangas, cuello, pantalón, medias, escudo)
const CLAVE_PALETA = 'fulbimanager-colores-guardados';
const MAX_PALETA = 14;
let paleta: string[] = (() => {
  try { return JSON.parse(localStorage.getItem(CLAVE_PALETA) ?? sessionStorage.getItem(CLAVE_PALETA) ?? '[]') as string[]; } catch { return []; }
})();
const oyentes = new Set<() => void>();
function fijarPaleta(nueva: string[]) {
  paleta = nueva;
  try { localStorage.setItem(CLAVE_PALETA, JSON.stringify(nueva)); } catch { /* sin almacenamiento: vale solo en memoria */ }
  oyentes.forEach((f) => f());
}
// Colores que ya usa el uniforme que se está editando: se ofrecen en todos los selectores
let enUso: string[] = [];
function usePaleta() {
  const [, forzar] = useState(0);
  useEffect(() => {
    const f = () => forzar((n) => n + 1);
    oyentes.add(f);
    return () => { oyentes.delete(f); };
  }, []);
  return paleta;
}

// Selector de color con paleta: 📌 guarda el color actual, ▾ abre los guardados para aplicarlos
function SelectorColor({ valor, onChange, aria }: { valor: string; onChange: (v: string) => void; aria?: string }) {
  const guardados = usePaleta();
  const [abierto, setAbierto] = useState(false);
  const yaGuardado = guardados.includes(valor.toLowerCase());
  const usados = enUso.filter((c) => !guardados.includes(c));
  const boton = { padding: '0 5px', fontSize: 11, lineHeight: '22px', height: 24 } as const;
  const muestra = (c: string) => (
    <button key={c} type="button" title={c} aria-label={`Usar ${c}`} onClick={() => { onChange(c); setAbierto(false); }} style={{ width: 22, height: 22, padding: 0, borderRadius: 5, background: c, border: c === valor.toLowerCase() ? '2px solid var(--club)' : '1px solid rgba(255,255,255,0.35)', cursor: 'pointer' }} />
  );
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
      <input type="color" value={valor} aria-label={aria} onChange={(e) => onChange(e.target.value)} />
      <button type="button" style={boton} title={yaGuardado ? 'Este color ya está guardado' : 'Guardar este color'} disabled={yaGuardado} onClick={() => fijarPaleta([valor.toLowerCase(), ...guardados].slice(0, MAX_PALETA))}>📌</button>
      <button type="button" style={boton} title="Usar un color guardado" onClick={() => setAbierto((v) => !v)}>▾</button>
      {abierto && (
        <div style={{ position: 'absolute', top: '100%', left: 0, zIndex: 20, marginTop: 4, padding: 8, background: 'var(--bg-elev)', border: '1px solid var(--borde)', borderRadius: 8, boxShadow: '0 6px 18px rgba(0,0,0,0.35)', width: 176 }}>
          {usados.length > 0 && (
            <>
              <div className="ayuda" style={{ margin: '0 0 4px' }}>En este uniforme</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 8 }}>{usados.map(muestra)}</div>
            </>
          )}
          {guardados.length === 0 ? (
            <div className="ayuda" style={{ margin: 0 }}>No hay colores guardados. Usá 📌 para guardar el color actual.</div>
          ) : (
            <>
              <div className="ayuda" style={{ margin: '0 0 4px' }}>Guardados</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>{guardados.map(muestra)}</div>
              <button type="button" style={{ ...boton, marginTop: 8 }} onClick={() => fijarPaleta([])}>Vaciar</button>
            </>
          )}
        </div>
      )}
    </span>
  );
}

function CampoColor({
  etiqueta,
  valor,
  onChange,
}: {
  etiqueta: string;
  valor: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="campo-color">
      {etiqueta}
      <SelectorColor valor={valor} onChange={onChange} aria={etiqueta} />
    </div>
  );
}

// Colores de una pieza (pantalón o medias): 1 si es lisa, de 2 a 3 si lleva diseño
function ColoresPieza({ cols, lisa, etiqueta, auxiliar, onChange }: { cols: string[]; lisa: boolean; etiqueta: string; auxiliar: string; onChange: (c: string[]) => void }) {
  const lista = lisa ? cols.slice(0, 1) : cols.length < 2 ? [cols[0], auxiliar === cols[0] ? contrasteDe(cols[0]) : auxiliar] : cols;
  return (
    <div className="controles">
      <span className="ayuda" style={{ margin: 0 }}>
        {lisa ? `Color de ${etiqueta.toLowerCase()}. Para sumar colores elegí un diseño.` : 'Colores (de 2 a 3): el 1.º es el fondo; el 2.º y el 3.º van en el diseño.'}
      </span>
      {lista.map((c, i) => (
        <SelectorColor key={i} valor={c} aria={`Color ${i + 1} de ${etiqueta.toLowerCase()}`} onChange={(v) => onChange(lista.map((x, k) => (k === i ? v : x)))} />
      ))}
      {!lisa && lista.length < MAX_COLORES_PIEZA && <button type="button" onClick={() => onChange([...lista, EXTRAS[lista.length - 1] ?? '#f2c200'])}>+ Color</button>}
      {!lisa && lista.length > 2 && <button type="button" onClick={() => onChange(lista.slice(0, -1))}>Quitar último</button>}
    </div>
  );
}

interface Props {
  club: ConfigClub;
  onCambiar: (club: ConfigClub) => void;
}

// Colores que se proponen al agregar un color al diseño
const EXTRAS = ['#f2c200', '#c8102e', '#111827', '#22c55e'];

const CUELLOS: { valor: EstiloCuello; etiqueta: string }[] = [
  { valor: 'redondo', etiqueta: 'Redondo' },
  { valor: 'v', etiqueta: 'En V' },
  { valor: 'vRelleno', etiqueta: 'En V con pechera' },
  { valor: 'cruzado', etiqueta: 'Cruzado' },
  { valor: 'solapas', etiqueta: 'Solapas al centro' },
  { valor: 'henley', etiqueta: 'Con botones' },
  { valor: 'polo', etiqueta: 'Polo' },
];
const DETALLES_MANGA: { valor: DetalleManga; etiqueta: string }[] = [
  { valor: 'puno', etiqueta: 'Puño' },
  { valor: 'doble', etiqueta: 'Doble franja' },
  { valor: 'bandas', etiqueta: 'Tres franjas' },
  { valor: 'puntas', etiqueta: 'Puño ancho' },
  { valor: 'lateral', etiqueta: 'Franja lateral' },
  { valor: 'aros', etiqueta: 'Aros' },
  { valor: 'degradado', etiqueta: 'Degradé' },
  { valor: 'lisa', etiqueta: 'Lisa' },
];

function Paso({ numero, titulo, ayuda, children }: { numero: number; titulo: string; ayuda: string; children: ReactNode }) {
  return (
    <div style={{ borderTop: '1px solid var(--borde)', marginTop: 14, paddingTop: 10 }}>
      <h3 style={{ margin: '0 0 2px', fontSize: 14 }}>
        <span style={{ display: 'inline-block', width: 22, height: 22, lineHeight: '22px', textAlign: 'center', borderRadius: '50%', background: 'var(--club)', color: '#0d1220', marginRight: 8, fontSize: 12 }}>{numero}</span>
        {titulo}
      </h3>
      <p className="ayuda" style={{ margin: '0 0 8px' }}>{ayuda}</p>
      {children}
    </div>
  );
}

function Opcion({ activa, titulo, onClick, children }: { activa?: boolean; titulo: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      title={titulo}
      aria-pressed={activa}
      onClick={onClick}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: 2, background: 'var(--bg-elev)', border: activa ? '2px solid var(--club)' : '1px solid var(--borde)', borderRadius: 8, cursor: 'pointer', color: 'var(--texto)', fontSize: 10 }}
    >
      {children}
    </button>
  );
}

type TabClub = 'resumen' | 'escudo' | KitClave;
const TABS: { id: TabClub; etiqueta: string }[] = [
  { id: 'resumen', etiqueta: 'Resumen' },
  { id: 'escudo', etiqueta: 'Escudo' },
  { id: 'camisetaTitular', etiqueta: 'Titular' },
  { id: 'camisetaAlternativa', etiqueta: 'Suplente' },
  { id: 'camisetaArqueroTitular', etiqueta: 'Arquero titular' },
  { id: 'camisetaArqueroSuplente', etiqueta: 'Arquero suplente' },
];
const GRUPOS_KITS: { titulo: string; claves: KitClave[] }[] = [
  { titulo: 'Camisetas', claves: ['camisetaTitular', 'camisetaAlternativa'] },
  { titulo: 'Arqueros', claves: ['camisetaArqueroTitular', 'camisetaArqueroSuplente'] },
];

export function PantallaClub({ club, onCambiar }: Props) {
  const [tab, setTab] = useState<TabClub>('resumen');
  const esKit = tab !== 'resumen' && tab !== 'escudo';
  const kit: KitClave = esKit ? tab : 'camisetaTitular';
  const esArquero = kit === 'camisetaArqueroTitular' || kit === 'camisetaArqueroSuplente';

  const camiseta = club[kit];
  enUso = Array.from(new Set([camiseta.colorPrincipal, ...capasDe(camiseta).flatMap((k) => coloresDe(k)), ...(camiseta.coloresDiseno ?? []), ...coloresMangaDe(camiseta), ...coloresCuelloDe(camiseta), ...coloresPantalonDe(camiseta), ...coloresMediasDe(camiseta), ...(camiseta.colorMarca ? [camiseta.colorMarca] : [])].filter(Boolean).map((c) => c.toLowerCase())));

  function actualizarCamiseta(parcial: Partial<ConfigCamiseta>) {
    const nueva = { ...camiseta, ...parcial };
    onCambiar({ ...club, [kit]: nueva });
  }

  // Pone (o quita, con null) el diseño de la posición n; el color de detalles sigue al de la primera capa
  function ponerCapa(n: number, capa: CapaCamiseta | null) {
    const previa = capasDe(camiseta)[n];
    const capas = [...capasDe(camiseta)];
    if (capa) capas[n] = capa;
    else capas.splice(n, 1);
    const nuevas = capas.filter(Boolean);
    // los colores del diseño del frente se recuerdan aunque se elija la camiseta lisa
    const recordar = n === 0 ? { coloresDiseno: capa ? coloresDe(capa) : previa ? coloresDe(previa) : camiseta.coloresDiseno } : {};
    actualizarCamiseta({ capas: nuevas, colorSecundario: nuevas[0]?.color ?? camiseta.colorSecundario, ...recordar });
  }

  return (
    <main className="club-pantalla">
      <nav className="club-tabs" aria-label="Secciones del club">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={`pestana ${tab === t.id ? 'pestana-activa' : ''}`} onClick={() => setTab(t.id)}>
            {t.etiqueta}
          </button>
        ))}
      </nav>

      {tab === 'resumen' && (
        <>
          <section className="panel">
            <h2>Identidad</h2>
            <div className="controles">
              <label>
                Nombre del club
                <input type="text" value={club.nombre} maxLength={24} onChange={(e) => onCambiar({ ...club, nombre: e.target.value })} />
              </label>
              <label>
                Abreviatura
                <input type="text" value={club.abreviatura} maxLength={3} onChange={(e) => onCambiar({ ...club, abreviatura: e.target.value.toUpperCase() })} />
              </label>
            </div>
            <button type="button" className="club-escudo-card" onClick={() => setTab('escudo')} aria-label="Editar el escudo">
              <Escudo escudo={club.escudo} nombre={club.nombre} tamano={130} />
              <span>Tu escudo · tocá para editarlo</span>
            </button>
          </section>
          {GRUPOS_KITS.map((g) => (
            <section className="panel" key={g.titulo}>
              <h2>{g.titulo}</h2>
              <div className="club-kits">
                {g.claves.map((clave) => (
                  <button key={clave} type="button" className="club-kit" onClick={() => setTab(clave)} aria-label={`Editar ${KITS.find((k) => k.clave === clave)?.etiqueta}`}>
                    <Camiseta camiseta={club[clave]} escudo={club.escudo} nombre={club.nombre} tamano={120} />
                    <span>{KITS.find((k) => k.clave === clave)?.etiqueta}</span>
                  </button>
                ))}
              </div>
            </section>
          ))}
          <button type="button" onClick={() => onCambiar(CLUB_POR_DEFECTO)}>
            Restablecer diseño
          </button>
        </>
      )}

      {tab === 'escudo' && <EditorEscudo club={club} onCambiar={onCambiar} Color={CampoColor} />}

      {esKit && (
      <section className="panel">
        <h2>Camiseta {KITS.find((k) => k.clave === kit)?.etiqueta.toLowerCase()}</h2>
        <div className="club-vista-grande" style={{ display: 'flex', gap: 24, justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
          <Camiseta camiseta={camiseta} escudo={club.escudo} nombre={club.nombre} tamano={210} />
          <CuerpoJugador seed={7} camiseta={camiseta} escudo={club.escudo} nombre={club.nombre} dorsal={10} alto={300} guantes={esArquero ? guantesDeSemilla(7) : undefined} />
        </div>
        <details style={{ margin: '10px 0' }}>
          <summary style={{ cursor: 'pointer', color: 'var(--suave)', fontSize: 12 }}>Modelos listos (atajo para empezar)</summary>
          <p className="ayuda" style={{ margin: '6px 0' }}>Cada modelo usa los colores de la camiseta y después se puede ajustar paso a paso.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {MODELOS_CAMISETA.map((m) => (
              <Opcion
                key={m.id}
                titulo={m.nombre}
                onClick={() => {
                  const parcial = m.armar(camiseta.colorPrincipal, camiseta.colorSecundario);
                  actualizarCamiseta({ ...parcial, coloresManga: undefined, colorSecundario: parcial.capas?.[0]?.color ?? camiseta.colorSecundario });
                }}
              >
                <Camiseta camiseta={{ ...camiseta, ...m.armar(camiseta.colorPrincipal, camiseta.colorSecundario) }} escudo={club.escudo} nombre={club.nombre} tamano={64} />
              </Opcion>
            ))}
          </div>
        </details>

        <Paso numero={1} titulo="Centro de la camiseta" ayuda="El color de fondo y un diseño encima, que puede tener hasta 5 colores.">
          <div className="controles">
            <CampoColor etiqueta="Color de fondo" valor={camiseta.colorPrincipal} onChange={(v) => actualizarCamiseta({ colorPrincipal: v })} />
          </div>
          {(() => {
            const actual = capasDe(camiseta)[0];
            const cols = actual ? coloresDe(actual) : (camiseta.coloresDiseno ?? []).slice(0, MAX_COLORES); // en la lisa se muestran los últimos colores
            const color = actual?.color ?? camiseta.colorSecundario;
            const fijarColores = (nuevos: string[]) => (actual ? ponerCapa(0, capaCon(actual.diseno, nuevos)) : actualizarCamiseta({ coloresDiseno: nuevos }));
            return (
              <div style={{ marginTop: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                  <b style={{ fontSize: 12 }}>Diseño</b>
                  {(actual || cols.length > 0) && (
                    <>
                      <span className="ayuda" style={{ margin: 0 }}>Colores:</span>
                      {cols.map((c, i) => (
                        <SelectorColor key={i} valor={c} aria={`Color ${i + 1} del diseño`} onChange={(v) => fijarColores(cols.map((x, k) => (k === i ? v : x)))} />
                      ))}
                      {cols.length < MAX_COLORES && (
                        <button type="button" onClick={() => fijarColores([...cols, EXTRAS[cols.length - 1] ?? '#f2c200'])}>+ Color</button>
                      )}
                      {cols.length > 1 && (
                        <button type="button" onClick={() => fijarColores(cols.slice(0, -1))}>Quitar último</button>
                      )}
                    </>
                  )}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <Opcion activa={!actual} titulo="Lisa" onClick={() => ponerCapa(0, null)}>
                    <Camiseta camiseta={{ ...camiseta, capas: [] }} escudo={club.escudo} nombre={club.nombre} tamano={56} />
                  </Opcion>
                  {DISENOS_CAPA.map((d) => (
                    <Opcion key={d.valor} activa={actual?.diseno === d.valor} titulo={d.etiqueta} onClick={() => ponerCapa(0, capaCon(d.valor, cols.length ? cols : [color]))}>
                      <Camiseta camiseta={{ ...camiseta, capas: [capaCon(d.valor, cols.length ? cols : [color])] }} escudo={club.escudo} nombre={club.nombre} tamano={56} />
                    </Opcion>
                  ))}
                </div>
              </div>
            );
          })()}
        </Paso>

        <Paso numero={2} titulo="Cuello" ayuda="Forma y colores del cuello (hasta 3): en la banda se reparten en franjas; en el polo y la pechera, en cada pieza.">
          <div className="controles">
            {(() => {
              const cols = coloresCuelloDe(camiseta);
              const fijar = (nuevos: string[]) => actualizarCamiseta({ coloresCuello: nuevos, colorCuello: nuevos[0] });
              return (
                <>
                  <span className="ayuda" style={{ margin: 0 }}>Colores del cuello:</span>
                  {cols.map((c, i) => (
                    <SelectorColor key={i} valor={c} aria={`Color ${i + 1} del cuello`} onChange={(v) => fijar(cols.map((x, k) => (k === i ? v : x)))} />
                  ))}
                  {cols.length < MAX_COLORES_CUELLO && <button type="button" onClick={() => fijar([...cols, EXTRAS[cols.length - 1] ?? '#f2c200'])}>+ Color</button>}
                  {cols.length > 1 && <button type="button" onClick={() => fijar(cols.slice(0, -1))}>Quitar último</button>}
                </>
              );
            })()}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {CUELLOS.map((c) => (
              <Opcion key={c.valor} activa={(camiseta.estiloCuello ?? 'redondo') === c.valor} titulo={c.etiqueta} onClick={() => actualizarCamiseta({ estiloCuello: c.valor })}>
                <Camiseta camiseta={{ ...camiseta, estiloCuello: c.valor }} escudo={club.escudo} nombre={club.nombre} tamano={150} vista="cuello" />
                <div>{c.etiqueta}</div>
              </Opcion>
            ))}
          </div>
        </Paso>

        <Paso numero={3} titulo="Mangas" ayuda="Colores y terminación de las mangas. El modelo es de manga corta: si un jugador usa manga larga, la camiseta se adapta sola con el mismo diseño.">
          <div className="controles">
            {(() => {
              const lisa = (camiseta.detalleManga ?? 'lisa') === 'lisa';
              const base = coloresMangaDe(camiseta);
              // con detalle hacen falta 2 colores como mínimo; la manga lisa usa uno solo
              const cols = lisa ? base.slice(0, 1) : base.length < 2 ? [base[0], contrasteDe(base[0])] : base;
              const fijar = (nuevos: string[]) => actualizarCamiseta({ coloresManga: nuevos, colorMangas: nuevos[0] });
              return (
                <>
                  <span className="ayuda" style={{ margin: 0 }}>
                    {lisa ? 'Color de las mangas. Para sumar colores elegí un modelo con detalle.' : 'Colores de las mangas (de 2 a 3): el 1.º es el fondo; el 2.º y el 3.º se usan en el detalle.'}
                  </span>
                  {cols.map((c, i) => (
                    <SelectorColor key={i} valor={c} aria={`Color ${i + 1} de las mangas`} onChange={(v) => fijar(cols.map((x, k) => (k === i ? v : x)))} />
                  ))}
                  {!lisa && cols.length < MAX_COLORES_MANGA && <button type="button" onClick={() => fijar([...cols, EXTRAS[cols.length - 1] ?? '#f2c200'])}>+ Color</button>}
                  {!lisa && cols.length > 2 && <button type="button" onClick={() => fijar(cols.slice(0, -1))}>Quitar último</button>}
                </>
              );
            })()}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {DETALLES_MANGA.map((d) => (
              <Opcion
                key={d.valor}
                activa={(camiseta.detalleManga ?? 'lisa') === d.valor}
                titulo={d.etiqueta}
                onClick={() => {
                  // con un solo color un detalle no se vería: se agrega un segundo color de contraste (editable)
                  const cols = coloresMangaDe(camiseta);
                  actualizarCamiseta({ mangaLarga: false, detalleManga: d.valor, ...(d.valor === 'lisa' ? { coloresManga: [cols[0]], colorMangas: cols[0] } : cols.length < 2 ? { coloresManga: [cols[0], contrasteDe(cols[0])], colorMangas: cols[0] } : {}) });
                }}
              >
                <Camiseta camiseta={{ ...camiseta, mangaLarga: false, detalleManga: d.valor }} escudo={club.escudo} nombre={club.nombre} tamano={120} vista="manga" />
                <div>{d.etiqueta}</div>
              </Opcion>
            ))}
          </div>
        </Paso>


        <Paso numero={4} titulo="Marca" ayuda="La marca de la ropa va en el pecho, del lado izquierdo (el escudo va del derecho), siempre con el mismo tamaño. Son marcas inventadas del juego.">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {MARCAS_CAMISETA.map((m) => (
              <Opcion key={m.valor} activa={(camiseta.marca ?? 'ninguna') === m.valor} titulo={m.etiqueta} onClick={() => actualizarCamiseta({ marca: m.valor })}>
                <svg viewBox="-14 -14 28 28" width={52} height={52}>
                  {m.valor === 'ninguna'
                    ? <path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity={0.5} />
                    : <g fill="currentColor" color="currentColor"><MarcaDibujo marca={m.valor} /></g>}
                </svg>
                <div>{m.etiqueta}</div>
              </Opcion>
            ))}
          </div>
          {camiseta.marca && camiseta.marca !== 'ninguna' && (
            <div className="controles" style={{ alignItems: 'flex-end', marginTop: 8 }}>
              <CampoColor etiqueta="Color de la marca" valor={camiseta.colorMarca ?? contrasteDe(camiseta.colorPrincipal)} onChange={(v) => actualizarCamiseta({ colorMarca: v })} />
            </div>
          )}
        </Paso>

        <Paso numero={5} titulo="Pantalón" ayuda="Colores (hasta 3) y diseño del pantalón. Liso usa un solo color; los demás piden 2 como mínimo.">
          <ColoresPieza
            cols={coloresPantalonDe(camiseta)}
            lisa={estiloPantalonDe(camiseta) === 'liso'}
            etiqueta="Pantalón"
            auxiliar={camiseta.colorPrincipal}
            onChange={(nuevos) => actualizarCamiseta({ coloresPantalon: nuevos })}
          />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {ESTILOS_PANTALON.map((e) => (
              <Opcion
                key={e.valor}
                activa={estiloPantalonDe(camiseta) === e.valor}
                titulo={e.etiqueta}
                onClick={() => {
                  const cols = coloresPantalonDe(camiseta);
                  actualizarCamiseta({ estiloPantalon: e.valor, coloresPantalon: e.valor === 'liso' ? [cols[0]] : cols.length < 2 ? [cols[0], contrasteDe(cols[0])] : cols });
                }}
              >
                <svg viewBox="40 218 120 112" width={84} height={78}>
                  <Pantalon camiseta={{ ...camiseta, estiloPantalon: e.valor, coloresPantalon: e.valor === 'liso' ? [coloresPantalonDe(camiseta)[0]] : coloresPantalonDe(camiseta).length < 2 ? [coloresPantalonDe(camiseta)[0], contrasteDe(coloresPantalonDe(camiseta)[0])] : coloresPantalonDe(camiseta) }} uid={`op${e.valor}`} />
                </svg>
                <div>{e.etiqueta}</div>
              </Opcion>
            ))}
          </div>
        </Paso>

        <Paso numero={6} titulo="Medias" ayuda="Colores (hasta 3) y diseño de las medias. Lisas usa un solo color; los demás piden 2 como mínimo.">
          <ColoresPieza
            cols={coloresMediasDe(camiseta)}
            lisa={estiloMediasDe(camiseta) === 'lisas'}
            etiqueta="Medias"
            auxiliar={camiseta.colorSecundario}
            onChange={(nuevos) => actualizarCamiseta({ coloresMedias: nuevos })}
          />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {ESTILOS_MEDIAS.map((e) => (
              <Opcion
                key={e.valor}
                activa={estiloMediasDe(camiseta) === e.valor}
                titulo={e.etiqueta}
                onClick={() => {
                  const cols = coloresMediasDe(camiseta);
                  actualizarCamiseta({ estiloMedias: e.valor, coloresMedias: e.valor === 'lisas' ? [cols[0]] : cols.length < 2 ? [cols[0], contrasteDe(cols[0])] : cols });
                }}
              >
                <svg viewBox="56 336 108 56" width={100} height={52}>
                  {(() => {
                    const cols = coloresMediasDe(camiseta);
                    const c = { ...camiseta, estiloMedias: e.valor, coloresMedias: e.valor === 'lisas' ? [cols[0]] : cols.length < 2 ? [cols[0], contrasteDe(cols[0])] : cols };
                    return (
                      <>
                        <Media camiseta={c} x={60} uid={`om${e.valor}`} />
                        <Media camiseta={c} x={114} uid={`om${e.valor}`} />
                      </>
                    );
                  })()}
                </svg>
                <div>{e.etiqueta}</div>
              </Opcion>
            ))}
          </div>
        </Paso>

        <div className="controles" style={{ marginTop: 12 }}>
          <label className="casilla">
            <input
              type="checkbox"
              checked={camiseta.mostrarEscudo}
              onChange={(e) => actualizarCamiseta({ mostrarEscudo: e.target.checked })}
            />
            Mostrar escudo en el pecho
          </label>
          <CampoColor
            etiqueta="Color de detalles"
            valor={camiseta.colorSecundario}
            onChange={(v) => {
              const capas = capasDe(camiseta);
              actualizarCamiseta({ colorSecundario: v, capas: capas.length ? [capaCon(capas[0].diseno, [v, ...coloresDe(capas[0]).slice(1)])] : capas });
            }}
          />
        </div>
      </section>
      )}
    </main>
  );
}
