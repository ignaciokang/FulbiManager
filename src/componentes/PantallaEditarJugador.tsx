import { useState } from 'react';
import type { Jugador, Posicion } from '../../engine/tipos';
import type { ConfigCamiseta, ConfigEscudo } from '../club';
import { configDeSemilla } from '../caras';
import { Botin, botinDeSemilla, MODELOS_BOTIN, type ConfigBotin, type ModeloBotin } from './Botines';
import { CaraJugador } from './CaraJugador';
import { CuerpoJugador, guantesDeSemilla, type ConfigGuantes } from './CuerpoJugador';
import { BRAZO, MODELOS_TATUAJE, Tatuaje, tatuajesDeSemilla, type ConfigTatuajes, type ModeloTatuaje } from './Tatuajes';

const ORDEN_POS: Record<Posicion, number> = { POR: 0, DEF: 1, MED: 2, DEL: 3 };

export type AparienciaJugador = Pick<Jugador, 'botin' | 'tatuajes' | 'mangaLarga' | 'mediasLargas' | 'guantes'>;

interface Props {
  plantel: Jugador[];
  camiseta: ConfigCamiseta;
  camisetaArquero: ConfigCamiseta;
  escudo: ConfigEscudo;
  colorCamiseta: string;
  onCambiar: (id: string, parcial: AparienciaJugador) => void;
}

const caja = (activa: boolean): React.CSSProperties => ({
  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: 3,
  background: 'var(--bg-elev)', border: activa ? '2px solid var(--club)' : '1px solid var(--borde)',
  borderRadius: 8, cursor: 'pointer', color: 'var(--texto)', fontSize: 10,
});

export function PantallaEditarJugador({ plantel, camiseta, camisetaArquero, escudo, colorCamiseta, onCambiar }: Props) {
  const ordenados = [...plantel].sort((a, b) => ORDEN_POS[a.posicion] - ORDEN_POS[b.posicion] || (a.dorsal ?? 99) - (b.dorsal ?? 99));
  const [id, setId] = useState<string>(ordenados[0]?.id ?? '');
  const j = plantel.find((x) => x.id === id) ?? ordenados[0];
  if (!j) return <p className="ayuda" style={{ padding: '16px 24px' }}>No hay jugadores.</p>;

  const seed = j.caraSeed ?? 0;
  const piel = `#${configDeSemilla(seed).piel}`;
  const botin: ConfigBotin = j.botin ?? botinDeSemilla(seed);
  const tatuajes: ConfigTatuajes = j.tatuajes ?? tatuajesDeSemilla(seed);
  const esArquero = j.posicion === 'POR';
  const guantes: ConfigGuantes = j.guantes ?? guantesDeSemilla(seed);
  const mangaLarga = !!j.mangaLarga;
  const mediasLargas = j.mediasLargas ?? true;
  const kit = j.posicion === 'POR' ? camisetaArquero : camiseta;
  const tinta = tatuajes.color ?? '#1f2233';

  const ponerBotin = (parcial: Partial<ConfigBotin>) => onCambiar(j.id, { botin: { ...botin, ...parcial } });
  const ponerTatuajes = (parcial: Partial<ConfigTatuajes>) => onCambiar(j.id, { tatuajes: { ...tatuajes, ...parcial } });

  const brazo = (lado: 'izq' | 'der', titulo: string) => (
    <div style={{ marginBottom: 10 }}>
      <b style={{ fontSize: 12 }}>{titulo}</b>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
        <button type="button" style={{ ...caja(!tatuajes[lado]), width: 70, justifyContent: 'center', height: 100 }} onClick={() => ponerTatuajes({ [lado]: undefined })}>
          Ninguno
        </button>
        {MODELOS_TATUAJE.map((m) => (
          <button key={m.valor} type="button" title={m.etiqueta} style={caja(tatuajes[lado] === m.valor)} onClick={() => ponerTatuajes({ [lado]: m.valor as ModeloTatuaje })}>
            <svg viewBox="22 150 48 92" width={48} height={92}>
              <path d={BRAZO(46)} fill={piel} />
              <Tatuaje modelo={m.valor} xc={46} tinta={tinta} uid={`ed${lado}${m.valor}`} numero={tatuajes.numero ?? j.dorsal ?? 10} />
            </svg>
            <div style={{ maxWidth: 62, textAlign: 'center' }}>{m.etiqueta}</div>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <main className="club-grid" style={{ gridTemplateColumns: 'minmax(220px, 260px) minmax(240px, 300px) 1fr' }}>
      <section className="panel" style={{ maxHeight: 'calc(100vh - 110px)', overflowY: 'auto' }}>
        <h2>Jugadores</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {ordenados.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setId(p.id)}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 8px', background: p.id === j.id ? 'rgba(255,255,255,0.1)' : 'var(--bg-elev)', border: p.id === j.id ? '1px solid var(--club)' : '1px solid var(--borde)', borderRadius: 8, color: 'inherit', cursor: 'pointer', textAlign: 'left' }}
            >
              <CaraJugador seed={p.caraSeed ?? 0} colorCamiseta={colorCamiseta} className="cara-mini" />
              <b style={{ width: 22, color: 'var(--suave)', textAlign: 'right' }}>{p.dorsal ?? '-'}</b>
              <span style={{ flex: 1 }}>{p.nombre}</span>
              <small style={{ color: 'var(--suave)' }}>{p.posicionNatural ?? p.posicion}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h2 style={{ alignSelf: 'stretch' }}>{j.nombre}</h2>
        <CuerpoJugador seed={seed} camiseta={{ ...kit, mangaLarga }} botin={botin} tatuajes={tatuajes} mediasLargas={mediasLargas} guantes={esArquero ? guantes : undefined} escudo={escudo} nombre={j.nombre} dorsal={j.dorsal} alto={430} />
        <button type="button" style={{ marginTop: 8 }} onClick={() => onCambiar(j.id, { botin: undefined, tatuajes: undefined, mangaLarga: undefined, mediasLargas: undefined, guantes: undefined })}>
          Volver al aspecto automático
        </button>
      </section>

      <section className="panel" style={{ maxHeight: 'calc(100vh - 110px)', overflowY: 'auto' }}>
        <h2>Aspecto</h2>

        <b style={{ fontSize: 12 }}>Ropa</b>
        <div className="controles" style={{ margin: '6px 0 12px' }}>
          <label className="casilla">
            <input type="checkbox" checked={mangaLarga} onChange={(e) => onCambiar(j.id, { mangaLarga: e.target.checked })} />
            Camiseta de manga larga (tapa los tatuajes)
          </label>
          <label className="casilla">
            <input type="radio" name="medias" checked={mediasLargas} onChange={() => onCambiar(j.id, { mediasLargas: true })} />
            Medias largas
          </label>
          <label className="casilla">
            <input type="radio" name="medias" checked={!mediasLargas} onChange={() => onCambiar(j.id, { mediasLargas: false })} />
            Medias cortas
          </label>
        </div>

        {esArquero && (
          <>
            <b style={{ fontSize: 12 }}>Guantes</b>
            <div className="controles" style={{ margin: '6px 0 14px' }}>
              <label className="campo-color">
                Guante
                <input type="color" value={guantes.color} onChange={(e) => onCambiar(j.id, { guantes: { ...guantes, color: e.target.value } })} />
              </label>
              <label className="campo-color">
                Muñequera
                <input type="color" value={guantes.puno} onChange={(e) => onCambiar(j.id, { guantes: { ...guantes, puno: e.target.value } })} />
              </label>
            </div>
          </>
        )}

        <b style={{ fontSize: 12 }}>Botines</b>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '6px 0' }}>
          {MODELOS_BOTIN.map((m) => (
            <button key={m.valor} type="button" title={m.etiqueta} style={caja(botin.modelo === m.valor)} onClick={() => ponerBotin({ modelo: m.valor as ModeloBotin })}>
              <svg viewBox="52 374 96 44" width={96} height={44}>
                <rect x={60} y={374} width={26} height={12} fill={kit.colorPrincipal} />
                <rect x={114} y={374} width={26} height={12} fill={kit.colorPrincipal} />
                <Botin modelo={m.valor} colores={botin.colores} x={60} y={386} lado={-1} uid={`edb${m.valor}`} />
                <Botin modelo={m.valor} colores={botin.colores} x={114} y={386} lado={1} uid={`edb${m.valor}`} />
              </svg>
              <div>{m.etiqueta}</div>
            </button>
          ))}
        </div>
        <div className="controles" style={{ margin: '0 0 14px' }}>
          {['Principal', 'Detalle', 'Suela'].map((etq, i) => (
            <label key={etq} className="campo-color">
              {etq}
              <input type="color" value={botin.colores[i] ?? '#ffffff'} onChange={(e) => ponerBotin({ colores: [0, 1, 2].map((k) => (k === i ? e.target.value : botin.colores[k] ?? '#ffffff')) })} />
            </label>
          ))}
        </div>

        <b style={{ fontSize: 12 }}>Tatuajes</b>
        <div className="controles" style={{ margin: '6px 0 10px' }}>
          <label className="campo-color">
            Tinta
            <input type="color" value={tinta} onChange={(e) => ponerTatuajes({ color: e.target.value })} />
          </label>
          <label>
            Número del tatuaje
            <input type="number" min={1} max={99} value={tatuajes.numero ?? j.dorsal ?? 10} style={{ width: 70 }} onChange={(e) => ponerTatuajes({ numero: Math.max(1, Math.min(99, Number(e.target.value) || 1)) })} />
          </label>
        </div>
        {brazo('izq', 'Brazo izquierdo (el de la izquierda en pantalla)')}
        {brazo('der', 'Brazo derecho')}
      </section>
    </main>
  );
}
