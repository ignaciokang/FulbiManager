import { useState, type CSSProperties } from 'react';
import type { ConfigClub } from '../club';
import {
  CAPACIDAD_ESTADIO, FORMAS, MEJORAS_BASE, MEJORAS_COMPLETO, OCUPACION_PROVISORIA, PASOS_EVOLUCION, PRECIO_ENTRADA, SECTORES, capacidadTotal, esForma, fichaDe, recaudacionEstimada,
  type CespedEstadio, type ColoresEstadio, type ConfigEstadio, type BanderasEstadio, type BordeLuzEstadio, type FachadaEstadio, colorFachada2PorDefecto, colorFachadaPorDefecto, type TorresEstadio, type PerfilParedEstadio, type MejorasEstadio, type ModeloEstadio, type SectorEstadio, type TechoEstadio,
} from '../estadio';
import { VistaEstadio } from './VistaEstadio';
import { VistaIsometricaEstadio } from './VistaIsometricaEstadio';

interface Props {
  club: ConfigClub;
  estadio: ConfigEstadio;
  onCambiar: (e: ConfigEstadio) => void;
}

const num = (n: number) => n.toLocaleString('es-AR');
const plata = (n: number) => `$ ${n.toLocaleString('es-AR')}`;
const CAMPOS_COLOR: { clave: keyof ColoresEstadio; etiqueta: string }[] = [
  { clave: 'asientos', etiqueta: 'Asientos plateas: bandeja 1' },
  { clave: 'asientos2', etiqueta: 'Asientos plateas: bandeja 2' },
  { clave: 'asientos3', etiqueta: 'Asientos plateas: bandeja 3' },
  { clave: 'hinchada1', etiqueta: 'Hinchada: color 1' },
  { clave: 'hinchada2', etiqueta: 'Hinchada: color 2' },
  { clave: 'palcos', etiqueta: 'Palcos VIP' },
  { clave: 'fachada', etiqueta: 'Fachada: color 1' },
  { clave: 'fachada2', etiqueta: 'Fachada: color 2 (detalle)' },
  { clave: 'acento', etiqueta: 'Marquesinas y cartel' },
  { clave: 'textoNombre', etiqueta: 'Letras del nombre' },
];
// tonos de verde para el césped (el diseño se elige aparte)
const VERDES_CESPED: { color: string; nombre: string }[] = [
  { color: '#43a85a', nombre: 'Verde claro' },
  { color: '#2f8f46', nombre: 'Verde medio' },
  { color: '#1f6f38', nombre: 'Verde oscuro' },
];
const tarjeta: CSSProperties = { border: '1px solid var(--borde)', borderRadius: 10, padding: 10, background: 'var(--bg-elev)', marginBottom: 10 };

export function PantallaEstadio({ club, estadio, onCambiar }: Props) {
  const [resaltado, setResaltado] = useState<SectorEstadio | null>(null);
  const [dibujo, setDibujo] = useState<'arriba' | 'isometrica'>('isometrica'); // desde dónde se mira el estadio
  const [giro, setGiro] = useState(0); // cuartos de vuelta de la vista isométrica
  const [hinchada, setHinchada] = useState(false); // gente en las tribunas (solo para probar cómo se ve)
  const [cortado, setCortado] = useState(false); // en la isométrica: quitar las tribunas del frente para ver por dentro
  const [paso, setPaso] = useState(0); // para probar cómo evoluciona el estadio paso a paso
  const mirado = fichaDe(estadio.modelo);
  const ampliable = esForma(estadio.modelo);
  const mej = estadio.mejoras;
  // con 1 anillo solo cabe una tira de palcos; la segunda tira necesita al menos 2 anillos
  const cambiarMejoras = (m: Partial<MejorasEstadio>) => {
    const nuevas = { ...mej, ...m };
    if (nuevas.anillos === 1 && nuevas.palcos === 2) nuevas.palcos = 1;
    onCambiar({ ...estadio, mejoras: nuevas });
  };
  const irAPaso = (i: number) => {
    const k = Math.max(0, Math.min(PASOS_EVOLUCION.length - 1, i));
    setPaso(k);
    onCambiar({ ...estadio, mejoras: PASOS_EVOLUCION[k].mejoras });
  };
  const TECHOS: { id: TechoEstadio; nombre: string }[] = [
    { id: 'ninguno', nombre: 'Sin techo' },
    { id: 'lados', nombre: 'Media visera (solo tribunas de arriba y abajo)' },
    { id: 'visera', nombre: 'Visera (todo el contorno)' },
    { id: 'completo', nombre: 'Techo completo (con vigas)' },
    { id: 'burbujas', nombre: 'Cubierta de almohadillas (colores del club)' },
    { id: 'malla', nombre: 'Techo de malla (cancha abierta)' },
  ];
  const TORRES: { id: TorresEstadio; nombre: string }[] = [
    { id: 'ninguna', nombre: 'Sin torres' }, { id: 'esquinas', nombre: 'Torres en las esquinas' }, { id: 'ocho', nombre: '8 torres (esquinas y costados)' },
  ];
  const PERFILES: { id: PerfilParedEstadio; nombre: string }[] = [
    { id: 'recta', nombre: 'Pared recta' }, { id: 'escalonada', nombre: 'Escalonada (niveles parejos)' }, { id: 'porAnillos', nombre: 'Escalonada por anillos (cada nivel = una bandeja)' }, { id: 'invertida', nombre: 'Escalonada invertida (sobresale hacia arriba)' },
    { id: 'zocalo', nombre: 'Zócalo inclinado (base en talud)' },
  ];
  const BORDES_LUZ: { id: BordeLuzEstadio; nombre: string }[] = [
    { id: 'ninguno', nombre: 'Sin luces en el borde' }, { id: 'focos', nombre: 'Focos en el borde' }, { id: 'aro', nombre: 'Aro de luz continuo' },
  ];
  const BANDERAS: { id: BanderasEstadio; nombre: string }[] = [
    { id: 'ninguna', nombre: 'Sin banderas' }, { id: 'entrada', nombre: 'Dos mástiles en la entrada' }, { id: 'perimetro', nombre: 'Mástiles por todo el perímetro' }, { id: 'banderines', nombre: 'Guirnalda de banderines' },
  ];
  const FACHADAS: { id: FachadaEstadio; nombre: string }[] = [
    { id: 'ninguna', nombre: 'Lisa con franja del club' }, { id: 'rombos', nombre: 'Rombos' }, { id: 'ladrillo', nombre: 'Hileras' }, { id: 'vidrio', nombre: 'Paneles' },
    { id: 'columnas', nombre: 'Pilares' }, { id: 'franjas', nombre: 'Franjas verticales' }, { id: 'mosaico', nombre: 'Damero' },
    { id: 'tiras', nombre: 'Tres tiras (la del medio, color 2)' }, { id: 'escamas', nombre: 'Escamas' },
    { id: 'zigzag', nombre: 'Zigzag' }, { id: 'diagonales', nombre: 'Diagonales' }, { id: 'degrade', nombre: 'Degradé (color 1 abajo, color 2 arriba)' },
  ];
  const CESPEDES: { id: CespedEstadio; nombre: string }[] = [
    { id: 'liso', nombre: 'Liso' }, { id: 'rayas', nombre: 'Rayas verticales' }, { id: 'horizontal', nombre: 'Rayas horizontales' }, { id: 'cuadros', nombre: 'Cuadros' },
    { id: 'rombos', nombre: 'Rombos' }, { id: 'circulos', nombre: 'Círculos concéntricos' },
  ];
  const camiseta = club.camisetaTitular;
  const porDefecto: Record<keyof ColoresEstadio, string> = {
    asientos: camiseta.colorPrincipal, asientos2: estadio.colores.asientos ?? camiseta.colorPrincipal, asientos3: estadio.colores.asientos ?? camiseta.colorPrincipal, hinchada1: camiseta.colorPrincipal, hinchada2: camiseta.colorSecundario,
    palcos: '#f5c542', cesped: '#2f8f46', fachada: colorFachadaPorDefecto(estadio.mejoras.fachada, camiseta.colorPrincipal),
    acento: camiseta.colorPrincipal, textoNombre: '#f3f4f6', bandera1: camiseta.colorPrincipal, bandera2: camiseta.colorSecundario,
    fachada2: colorFachada2PorDefecto(estadio.mejoras.fachada, estadio.colores.fachada ?? colorFachadaPorDefecto(estadio.mejoras.fachada, camiseta.colorPrincipal), camiseta.colorSecundario),
  };
  const cambiarColor = (k: keyof ColoresEstadio, v: string) => onCambiar({ ...estadio, colores: { ...estadio.colores, [k]: v } });
  const hayColores = Object.values(estadio.colores).some(Boolean);
  // cuadradito de color que va al lado de cada opción
  const muestra = (k: keyof ColoresEstadio, titulo: string) => (
    <input key={k} type="color" title={titulo} aria-label={titulo} value={estadio.colores[k] ?? porDefecto[k]} onChange={(e) => cambiarColor(k, e.target.value)} style={{ width: 30, height: 24, padding: 0, flex: 'none' }} />
  );
  const nombre = estadio.nombre.trim() || `Estadio de ${club.nombre}`;

  return (
    <main style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) minmax(300px, 1fr)', gap: 12, padding: '12px 24px', alignItems: 'start' }}>
      <section className="panel">
        <h2>{nombre}</h2>
        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>
          {([['arriba', 'Desde arriba'], ['isometrica', 'Isométrica']] as const).map(([k, nombre]) => (
            <button key={k} type="button" aria-pressed={dibujo === k} onClick={() => setDibujo(k)} style={{ outline: dibujo === k ? '2px solid var(--club)' : 'none' }}>{nombre}</button>
          ))}
          {dibujo === 'isometrica' && (
            <>
              <button type="button" title="Girar a la izquierda" onClick={() => setGiro((g) => (g + 3) % 4)}>⟲</button>
              <button type="button" title="Girar a la derecha" onClick={() => setGiro((g) => (g + 1) % 4)}>⟳</button>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, marginLeft: 6 }}>
                <input type="checkbox" checked={cortado} onChange={(e) => setCortado(e.target.checked)} />
                Ver por dentro (sin las tribunas del frente)
              </label>
            </>
          )}
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, marginLeft: 6 }}>
            <input type="checkbox" checked={hinchada} onChange={(e) => setHinchada(e.target.checked)} />
            Hinchada
          </label>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          {dibujo === 'arriba' ? (
            <VistaEstadio club={club} modelo={estadio.modelo} mejoras={estadio.mejoras} colores={estadio.colores} seleccion={resaltado} hinchada={hinchada} ancho={720} />
          ) : (
            <VistaIsometricaEstadio club={club} modelo={estadio.modelo} mejoras={estadio.mejoras} colores={estadio.colores} cortado={cortado} giro={giro} hinchada={hinchada} nombre={nombre} ancho={720} />
          )}
        </div>
        <label style={{ display: 'block', marginTop: 10, fontSize: 12 }}>
          Nombre del estadio
          <input type="text" maxLength={28} value={estadio.nombre} placeholder={`Estadio de ${club.nombre}`} onChange={(e) => onCambiar({ ...estadio, nombre: e.target.value })} />
        </label>

        <div style={{ marginTop: 14 }}>
          <b style={{ fontSize: 13 }}>Elegí la forma</b>
          <p className="ayuda" style={{ margin: '2px 0 8px' }}>Cada forma se puede ampliar con anillos, palcos, techo, luces y fachada.</p>
          {[{ titulo: 'Formas', ids: FORMAS }].map((g) => (
            <div key={g.titulo} style={{ marginBottom: 10 }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>
                {g.ids.map((id: ModeloEstadio) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={estadio.modelo === id}
                    onClick={() => onCambiar({ ...estadio, modelo: id })}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 4, padding: 5, background: 'var(--bg-elev)', border: estadio.modelo === id ? '2px solid var(--club)' : '1px solid var(--borde)', borderRadius: 10, color: 'var(--texto)', cursor: 'pointer', fontSize: 11, textAlign: 'left' }}
                  >
                    <VistaEstadio club={club} modelo={id} mejoras={estadio.mejoras} colores={estadio.colores} ancho={140} />
                    <b style={{ fontSize: 12 }}>{fichaDe(id).nombre}</b>
                    {estadio.modelo === id && <span style={{ fontSize: 10, color: 'var(--club)' }}>● Tu estadio</span>}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel" style={{ maxHeight: 'calc(100vh - 110px)', overflowY: 'auto' }}>
        <h2>{mirado.nombre}</h2>
        <p className="ayuda" style={{ margin: '0 0 8px' }}>{mirado.descripcion}</p>

        <div style={tarjeta}>
          <b>Ampliaciones</b>
          {!ampliable ? (
            <p className="ayuda" style={{ margin: '4px 0 0' }}>Este estadio no se puede ampliar. Elegí una forma (rectangular, ovalado, octogonal o coliseo) para probar las mejoras.</p>
          ) : (
            <>
              <p className="ayuda" style={{ margin: '2px 0 8px' }}>Pruebas: acá todas las mejoras están desbloqueadas. Más adelante cada una va a costar plata y sumar capacidad.</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 10 }}>
                <button type="button" disabled={paso <= 0} onClick={() => irAPaso(paso - 1)}>◀ Quitar</button>
                <button type="button" disabled={paso >= PASOS_EVOLUCION.length - 1} onClick={() => irAPaso(paso + 1)}>Ampliar ▶</button>
                <span className="ayuda">Paso {paso + 1}/{PASOS_EVOLUCION.length}: <b style={{ color: 'var(--texto)' }}>{PASOS_EVOLUCION[paso].nombre}</b></span>
              </div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                <button type="button" onClick={() => { setPaso(0); cambiarMejoras({ ...MEJORAS_BASE }); }}>Estadio base</button>
                <button type="button" onClick={() => { setPaso(PASOS_EVOLUCION.length - 1); cambiarMejoras({ ...MEJORAS_COMPLETO }); }}>Estadio completo</button>
              </div>
              <div style={{ display: 'grid', gap: 8, fontSize: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ minWidth: 110 }}>Anillos (bandejas)</span>
                  {([1, 2, 3] as const).map((n) => (
                    <button key={n} type="button" aria-pressed={mej.anillos === n} onClick={() => cambiarMejoras({ anillos: n })} style={{ minWidth: 32, outline: mej.anillos === n ? '2px solid var(--club)' : 'none' }}>{n}</button>
                  ))}
                  <span className="ayuda" style={{ marginLeft: 8 }}>Asientos:</span>
                  {muestra('asientos', 'Asientos de la bandeja 1')}
                  {mej.anillos >= 2 && muestra('asientos2', 'Asientos de la bandeja 2')}
                  {mej.anillos >= 3 && muestra('asientos3', 'Asientos de la bandeja 3')}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span style={{ minWidth: 110 }}>Palcos VIP</span>
                  {([0, 1, 2] as const).map((n) => (
                    <button key={n} type="button" aria-pressed={mej.palcos === n} disabled={n === 2 && mej.anillos < 2} title={n === 2 && mej.anillos < 2 ? 'La segunda tira necesita 2 anillos' : undefined} onClick={() => cambiarMejoras({ palcos: n })} style={{ outline: mej.palcos === n ? '2px solid var(--club)' : 'none' }}>
                      {n === 0 ? 'Sin palcos' : n === 1 ? '1 tira' : '2 tiras'}
                    </button>
                  ))}
                  {mej.palcos > 0 && muestra('palcos', 'Color de los palcos VIP')}
                  <span className="ayuda">(con 1 anillo, hasta 1 tira en forma de franja; la 2ª tira necesita 2 anillos)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ minWidth: 110 }}>Populares</span>
                  {muestra('hinchada1', 'Hinchada: color 1')}
                  {muestra('hinchada2', 'Hinchada: color 2')}
                  <span className="ayuda">(detrás de los arcos)</span>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ minWidth: 110 }}>Techo</span>
                  <select value={mej.techo} onChange={(e) => cambiarMejoras({ techo: e.target.value as TechoEstadio })}>
                    {TECHOS.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                  </select>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ minWidth: 110 }}>Torres de luz</span>
                  <select value={mej.torres} onChange={(e) => cambiarMejoras({ torres: e.target.value as TorresEstadio })}>
                    {TORRES.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                  </select>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ minWidth: 110 }}>Luces del borde</span>
                  <select value={mej.bordeLuz} onChange={(e) => cambiarMejoras({ bordeLuz: e.target.value as BordeLuzEstadio })}>
                    {BORDES_LUZ.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                  </select>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ minWidth: 110 }}>Banderas</span>
                  <select value={mej.banderas} onChange={(e) => cambiarMejoras({ banderas: e.target.value as BanderasEstadio })}>
                    {BANDERAS.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                  </select>
                  {mej.banderas !== 'ninguna' && muestra('bandera1', 'Banderas: color 1')}
                  {mej.banderas !== 'ninguna' && muestra('bandera2', 'Banderas: color 2')}
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input type="checkbox" checked={mej.nombreEnEntrada} onChange={(e) => cambiarMejoras({ nombreEnEntrada: e.target.checked })} />
                  Nombre del estadio en las paredes de los costados
                  {mej.nombreEnEntrada && muestra('textoNombre', 'Color de las letras del nombre')}
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ minWidth: 110 }}>Fachada exterior</span>
                  <select value={mej.fachada} onChange={(e) => cambiarMejoras({ fachada: e.target.value as FachadaEstadio })}>
                    {FACHADAS.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                  </select>
                  {muestra('fachada', 'Fachada: color 1')}
                  {mej.fachada !== 'ninguna' && muestra('fachada2', 'Fachada: color 2 (detalle)')}
                  <span className="ayuda" style={{ marginLeft: 6 }}>Detalles:</span>
                  {muestra('acento', 'Marquesinas de las puertas, franja de la pared lisa y borde del cartel de la entrada')}
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ minWidth: 110 }}>Perfil de la pared</span>
                  <select value={mej.perfilPared} onChange={(e) => cambiarMejoras({ perfilPared: e.target.value as PerfilParedEstadio })}>
                    {PERFILES.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                  </select>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ minWidth: 110 }}>Diseño del césped</span>
                  <select value={mej.cesped} onChange={(e) => cambiarMejoras({ cesped: e.target.value as CespedEstadio })}>
                    {CESPEDES.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                  </select>
                  {VERDES_CESPED.map((v) => {
                    const activo = (estadio.colores.cesped ?? '#2f8f46').toLowerCase() === v.color;
                    return (
                      <button key={v.color} type="button" aria-pressed={activo} title={v.nombre} aria-label={v.nombre} onClick={() => cambiarColor('cesped', v.color)}
                        style={{ width: 24, height: 24, padding: 0, borderRadius: 6, background: v.color, border: '1px solid rgba(255,255,255,0.4)', outline: activo ? '2px solid var(--club)' : 'none' }} />
                    );
                  })}
                </label>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
                <button type="button" disabled={!hayColores} onClick={() => onCambiar({ ...estadio, colores: {} })}>Colores del club</button>
                <span className="ayuda">Los cuadraditos cambian los colores; lo que no cambies sigue los del club.</span>
              </div>
            </>
          )}
        </div>

        <div style={tarjeta}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <b>Capacidad total</b>
            <b style={{ fontSize: 16 }}>{num(capacidadTotal())}</b>
          </div>
          <div style={{ fontSize: 12, marginTop: 6 }}>
            Recaudación estimada por partido: <b>{plata(recaudacionEstimada())}</b>
            <span className="ayuda"> (con {Math.round(OCUPACION_PROVISORIA * 100)}% de ocupación; valores provisorios)</span>
          </div>
        </div>

        {SECTORES.map((s) => {
          const lugares = CAPACIDAD_ESTADIO[s.id];
          return (
            <div
              key={s.id}
              style={{ ...tarjeta, opacity: lugares > 0 ? 1 : 0.6, outline: resaltado === s.id ? '2px solid var(--club)' : 'none' }}
              onMouseEnter={() => setResaltado(s.id)}
              onMouseLeave={() => setResaltado(null)}
              onFocus={() => setResaltado(s.id)}
              onBlur={() => setResaltado(null)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <b>{s.nombre}</b>
                <span style={{ fontSize: 13 }}>
                  {lugares > 0 ? <b>{num(lugares)}</b> : '—'}
                  {lugares > 0 && <span className="ayuda"> lugares</span>}
                </span>
              </div>
              <p className="ayuda" style={{ margin: '2px 0 0' }}>
                {lugares > 0 ? `${s.ayuda} Entrada: ${plata(PRECIO_ENTRADA[s.id])}.` : 'Este estadio no tiene este sector.'}
              </p>
            </div>
          );
        })}

        {!ampliable && <div style={tarjeta}>
          <b>Colores</b>
          <p className="ayuda" style={{ margin: '2px 0 8px' }}>Se aplican a todos los modelos. Lo que no cambies sigue los colores del club.</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {CAMPOS_COLOR.filter((c) => c.clave !== 'fachada2' || estadio.mejoras.fachada !== 'ninguna').filter((c) => c.clave !== 'textoNombre' || estadio.mejoras.nombreEnEntrada).filter((c) => c.clave !== 'asientos2' || estadio.mejoras.anillos >= 2).filter((c) => c.clave !== 'asientos3' || estadio.mejoras.anillos >= 3).map((c) => (
              <label key={c.clave} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                <input type="color" value={estadio.colores[c.clave] ?? porDefecto[c.clave]} onChange={(e) => cambiarColor(c.clave, e.target.value)} style={{ width: 34, height: 26, padding: 0, flex: 'none' }} />
                {c.etiqueta}
              </label>
            ))}
          </div>
          <div style={{ marginTop: 10, fontSize: 12 }}>
            Césped
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              {VERDES_CESPED.map((v) => {
                const activo = (estadio.colores.cesped ?? '#2f8f46').toLowerCase() === v.color;
                return (
                  <button key={v.color} type="button" aria-pressed={activo} title={v.nombre} onClick={() => cambiarColor('cesped', v.color)}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, outline: activo ? '2px solid var(--club)' : 'none' }}>
                    <span style={{ width: 16, height: 16, borderRadius: 4, background: v.color, border: '1px solid rgba(255,255,255,0.4)' }} />
                    {v.nombre}
                  </button>
                );
              })}
            </div>
          </div>
          <button type="button" disabled={!hayColores} onClick={() => onCambiar({ ...estadio, colores: {} })} style={{ marginTop: 8 }}>
            Colores del club
          </button>
        </div>}

        <div style={tarjeta}>
          <p className="ayuda" style={{ margin: '8px 0 0' }}>
            La capacidad y los precios son provisorios: se definen cuando esté la economía.
          </p>
        </div>
      </section>
    </main>
  );
}
