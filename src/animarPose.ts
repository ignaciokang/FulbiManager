import { useEffect, useRef, useState } from 'react';
import { POSES, type NombrePose } from './componentes/CuerpoJugador';

// La primera vez que se ve a un jugador, hace una pose corta y vuelve a la posición normal
const vistos = new Set<string>();
const SUBE = 650, PAUSA = 600, BAJA = 650;
// 'cielo' queda definida en POSES pero reservada para otras animaciones puntuales
const ELEGIBLES: NombrePose[] = ['cruzados', 'jarra', 'saludo', 'juntas'];

// Devuelve el ref que va en el contenedor del muñeco (la animación arranca cuando se lo ve en pantalla) y los ángulos
export function usePrimeraPose(id: string) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [t, setT] = useState<number | null>(null);
  const pose = ELEGIBLES[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % ELEGIBLES.length];
  useEffect(() => {
    const el = ref.current;
    if (!el || vistos.has(id)) return;
    const obs = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setVisible(true); obs.disconnect(); } }, { threshold: 0.7 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [id]);
  useEffect(() => {
    if (!visible || vistos.has(id)) return;
    let raf = 0;
    const ini = performance.now();
    const suave = (x: number) => x * x * (3 - 2 * x);
    const paso = (ahora: number) => {
      const ms = ahora - ini;
      if (ms >= SUBE + PAUSA + BAJA) { vistos.add(id); setT(null); return; }
      setT(ms < SUBE ? suave(ms / SUBE) : ms < SUBE + PAUSA ? 1 : suave(1 - (ms - SUBE - PAUSA) / BAJA));
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [id, visible]);
  const angulos = t === null ? undefined : {
    izq: POSES[pose].izq.map((v) => v * t) as [number, number],
    der: POSES[pose].der.map((v) => v * t) as [number, number],
  };
  return { ref, angulos };
}
