import { useEffect, useRef, useState } from 'react';
import type { ConfigClub } from '../club';
import { FORMAS_TORSO, type FormaTorso } from './Camiseta';
import { CuerpoJugador, PERFIL_ACTUAL, POSES, type NombrePose, type PerfilCuerpo } from './CuerpoJugador';

// Pantalla de prueba: distintos modelos de cuerpo (proporciones) para elegir el que más guste
const MODELOS: { nombre: string; nota: string; perfil: PerfilCuerpo }[] = [
  { nombre: 'A · Elegido', nota: 'El que está en el juego ahora (el que más te gustó).', perfil: PERFIL_ACTUAL },
  { nombre: 'B · Cuello ancho', nota: 'Igual al elegido pero con el cuello más grueso.', perfil: { ...PERFIL_ACTUAL, cuello: 36 } },
  { nombre: 'C · Atlético', nota: 'Hombros más anchos, brazos fuertes, cuello grueso.', perfil: { cabeza: 0.86, cuello: 38, torso: 1.08, brazoAncho: 22, brazoLargo: 1.08, medias: 1.12, short: 0.88 } },
  { nombre: 'D · Compacto', nota: 'Cabeza grande y cuerpo corto (estilo caricatura).', perfil: { cabeza: 1.0, cuello: 38, torso: 1.0, brazoAncho: 22, brazoLargo: 1.0, medias: 1.0, short: 0.88 } },
  { nombre: 'E · Esbelto', nota: 'Más alto y fino: piernas y brazos largos.', perfil: { cabeza: 0.8, cuello: 30, torso: 0.94, brazoAncho: 17, brazoLargo: 1.15, medias: 1.25, short: 0.8 } },
  { nombre: 'F · Robusto', nota: 'Torso y brazos gruesos, piernas cortas.', perfil: { cabeza: 0.92, cuello: 40, torso: 1.1, brazoAncho: 24, brazoLargo: 1.0, medias: 1.05, short: 0.92 } },
];

const CAMPOS: { clave: keyof PerfilCuerpo; etiqueta: string; min: number; max: number; paso: number }[] = [
  { clave: 'cabeza', etiqueta: 'Cabeza', min: 0.7, max: 1.1, paso: 0.01 },
  { clave: 'cuello', etiqueta: 'Cuello (0 = el de la cara)', min: 0, max: 46, paso: 1 },
  { clave: 'torso', etiqueta: 'Ancho del torso', min: 0.85, max: 1.2, paso: 0.01 },
  { clave: 'brazoAncho', etiqueta: 'Grosor de brazos', min: 14, max: 28, paso: 1 },
  { clave: 'brazoLargo', etiqueta: 'Largo de brazos', min: 0.9, max: 1.25, paso: 0.01 },
  { clave: 'medias', etiqueta: 'Largo de medias', min: 0.9, max: 1.4, paso: 0.01 },
  { clave: 'short', etiqueta: 'Ancho del short', min: 0.7, max: 1.0, paso: 0.01 },
];

// 0 → 1 → pausa → 1 → 0 (una vez), con suavizado
const DUR = 900, PAUSA = 700;
function useAnimacion() {
  const [t, setT] = useState<number | null>(null);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const play = () => {
    cancelAnimationFrame(raf.current);
    const ini = performance.now();
    const suave = (x: number) => x * x * (3 - 2 * x);
    const paso = (ahora: number) => {
      const ms = ahora - ini;
      if (ms >= DUR * 2 + PAUSA) { setT(null); return; }
      setT(ms < DUR ? suave(ms / DUR) : ms < DUR + PAUSA ? 1 : suave(1 - (ms - DUR - PAUSA) / DUR));
      raf.current = requestAnimationFrame(paso);
    };
    raf.current = requestAnimationFrame(paso);
  };
  return { t, play };
}

// ángulos intermedios entre relajado (0) y la pose (1)
const ang = (k: NombrePose, t: number | null) => t === null ? undefined : {
  izq: POSES[k].izq.map((v) => v * t) as [number, number],
  der: POSES[k].der.map((v) => v * t) as [number, number],
};

export function PantallaCuerpos({ club }: { club: ConfigClub }) {
  const [mio, setMio] = useState<PerfilCuerpo>({ ...PERFIL_ACTUAL, cuello: 36 });
  const anim = useAnimacion();
  const todos = [...MODELOS, { nombre: 'G · Personalizado', nota: 'Movelo con los controles de abajo.', perfil: mio }];
  return (
    <main style={{ padding: '16px 24px' }}>
      <section className="panel">
        <h2>Cuerpos (prueba)</h2>
        <p className="ayuda">Mismos jugadores con distintas proporciones. Decime con qué letra te quedás (o qué mezclarías).</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          {todos.map((m) => (
            <div key={m.nombre} style={{ border: '1px solid var(--borde)', borderRadius: 10, padding: 10, width: 250, background: 'var(--bg-elev)' }}>
              <b>{m.nombre}</b>
              <div className="ayuda" style={{ margin: '2px 0 8px', minHeight: 30 }}>{m.nota}</div>
              <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                <CuerpoJugador seed={7} camiseta={club.camisetaTitular} escudo={club.escudo} nombre={club.nombre} dorsal={10} alto={300} perfil={m.perfil} />
                <CuerpoJugador seed={41} camiseta={club.camisetaTitular} escudo={club.escudo} nombre={club.nombre} dorsal={7} alto={300} perfil={m.perfil} />
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Torsos (con las proporciones de G)</h2>
        <p className="ayuda">Distintas siluetas de la camiseta. Se aplican sobre el modelo personalizado de abajo.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          {(Object.keys(FORMAS_TORSO) as FormaTorso[]).map((k) => (
            <div key={k} onClick={() => setMio({ ...mio, torsoForma: k })} style={{ cursor: 'pointer', border: (mio.torsoForma ?? 'recto') === k ? '2px solid var(--club)' : '1px solid var(--borde)', borderRadius: 10, padding: 10, width: 230, background: 'var(--bg-elev)', textAlign: 'center' }}>
              <b style={{ fontSize: 12 }}>{FORMAS_TORSO[k].nombre}</b>
              <CuerpoJugador seed={7} camiseta={club.camisetaTitular} escudo={club.escudo} nombre={club.nombre} dorsal={10} alto={380} perfil={{ ...mio, torsoForma: k }} />
            </div>
          ))}
        </div>
      </section>
      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Poses</h2>
        <p className="ayuda">Brazos articulados (hombro y codo). Decime cuáles te gustan y qué ajustarías.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          {(Object.keys(POSES) as NombrePose[]).map((k) => (
            <div key={k} style={{ border: '1px solid var(--borde)', borderRadius: 10, padding: 10, width: 250, background: 'var(--bg-elev)', textAlign: 'center' }}>
              <b style={{ fontSize: 12 }}>{POSES[k].nombre}</b>
              <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                <CuerpoJugador seed={7} camiseta={club.camisetaTitular} escudo={club.escudo} nombre={club.nombre} dorsal={10} alto={300} pose={k} angulos={ang(k, anim.t)} />
                <CuerpoJugador seed={41} camiseta={club.camisetaTitular} escudo={club.escudo} nombre={club.nombre} dorsal={7} alto={300} pose={k} angulos={ang(k, anim.t)} />
              </div>
            </div>
          ))}
        </div>
        <button type="button" style={{ marginTop: 12 }} disabled={anim.t !== null} onClick={anim.play}>▶ Reproducir</button>
      </section>
      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Personalizado (G)</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '8px 24px' }}>
          {CAMPOS.map((c) => (
            <label key={c.clave} style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 12, color: 'var(--suave)' }}>
              <span>{c.etiqueta}: <b style={{ color: 'var(--texto)' }}>{mio[c.clave]}</b></span>
              <input type="range" min={c.min} max={c.max} step={c.paso} value={mio[c.clave]} onChange={(e) => setMio({ ...mio, [c.clave]: Number(e.target.value) })} />
            </label>
          ))}
        </div>
      </section>
    </main>
  );
}
