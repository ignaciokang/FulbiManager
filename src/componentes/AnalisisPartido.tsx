import { useEffect, useMemo, useRef, useState } from 'react';
import { CALOR_X, CALOR_Y, LARGO, ANCHO, type Mundo } from '../../engine/espacial/tipos';

interface Props {
  m: Mundo; // partido completo ya jugado
  colorLocal: string;
  colorVisita: string;
}

type Vista = 'calor' | 'pases' | 'remates' | 'jugadores' | 'territorio';
const VISTAS: { id: Vista; nombre: string }[] = [
  { id: 'calor', nombre: 'Mapa de calor' },
  { id: 'pases', nombre: 'Red de pases' },
  { id: 'remates', nombre: 'Remates y xG' },
  { id: 'jugadores', nombre: 'Jugadores' },
  { id: 'territorio', nombre: 'Territorio' },
];

const M = 12; // margen del canvas

function dibujarCampo(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.fillStyle = '#2f7d3c';
  ctx.fillRect(0, 0, W, H);
  const esc = (W - M * 2) / LARGO;
  const px = (x: number) => M + x * esc;
  const py = (y: number) => M + y * esc;
  ctx.strokeStyle = 'rgba(255,255,255,.75)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(px(0), py(0), LARGO * esc, ANCHO * esc);
  ctx.beginPath();
  ctx.moveTo(px(LARGO / 2), py(0));
  ctx.lineTo(px(LARGO / 2), py(ANCHO));
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(px(LARGO / 2), py(ANCHO / 2), 9.15 * esc, 0, Math.PI * 2);
  ctx.stroke();
  for (const lado of [0, 1]) {
    const x0 = lado === 0 ? 0 : LARGO - 16.5;
    ctx.strokeRect(px(x0), py(ANCHO / 2 - 20.16), 16.5 * esc, 40.32 * esc);
    const x1 = lado === 0 ? 0 : LARGO - 5.5;
    ctx.strokeRect(px(x1), py(ANCHO / 2 - 9.16), 5.5 * esc, 18.32 * esc);
  }
}

const colorCalor = (v: number) => {
  // 0..1 → amarillo claro a rojo, con transparencia creciente
  const r = 255;
  const g = Math.round(235 - 200 * v);
  return `rgba(${r},${g},40,${0.12 + 0.7 * v})`;
};

export default function AnalisisPartido({ m, colorLocal, colorVisita }: Props) {
  const [vista, setVista] = useState<Vista>('calor');
  const [equipo, setEquipo] = useState<0 | 1>(0);
  const [jugador, setJugador] = useState<number>(-1); // -1 = todo el equipo
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cajaRef = useRef<HTMLDivElement>(null);
  const color = (e: 0 | 1) => (e === 0 ? colorLocal : colorVisita);

  const titulares = useMemo(() => m.jug.map((j, i) => ({ j, i })).filter(({ j }) => j.equipo === equipo), [m, equipo]);

  // Pases completados entre pares y posición media de cada jugador
  const red = useMemo(() => {
    const pares = new Map<string, number>();
    for (const ev of m.eventos) {
      if (ev.tipo !== 'recepcion' || ev.de === undefined || ev.equipo !== equipo) continue;
      const a = Math.min(ev.de, ev.jugador);
      const b = Math.max(ev.de, ev.jugador);
      const k = `${a}-${b}`;
      pares.set(k, (pares.get(k) ?? 0) + 1);
    }
    const pos = titulares.map(({ i }) => {
      let sx = 0, sy = 0, n = 0;
      m.calor[i].forEach((c, idx) => {
        if (!c) return;
        sx += ((idx % CALOR_X) + 0.5) * (LARGO / CALOR_X) * c;
        sy += (Math.floor(idx / CALOR_X) + 0.5) * (ANCHO / CALOR_Y) * c;
        n += c;
      });
      return { i, x: n ? sx / n : LARGO / 2, y: n ? sy / n : ANCHO / 2 };
    });
    return { pares, pos };
  }, [m, equipo, titulares]);

  useEffect(() => {
    if (vista === 'jugadores' || vista === 'territorio') return;
    const canvas = canvasRef.current;
    const caja = cajaRef.current;
    if (!canvas || !caja) return;
    const W = Math.min(caja.clientWidth, 760);
    const H = Math.round(((W - M * 2) * ANCHO) / LARGO + M * 2);
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dibujarCampo(ctx, W, H);
    const esc = (W - M * 2) / LARGO;
    const px = (x: number) => M + x * esc;
    const py = (y: number) => M + y * esc;

    if (vista === 'calor') {
      const celda = new Float32Array(CALOR_X * CALOR_Y);
      for (const { i } of titulares) {
        if (jugador >= 0 && i !== jugador) continue;
        m.calor[i].forEach((c, idx) => (celda[idx] += c));
      }
      // se escala con un percentil alto para que el arquero (que casi no se mueve) no sature el mapa
      const vals = Array.from(celda).filter((v) => v > 0).sort((x, y) => x - y);
      const max = Math.max(1, vals[Math.floor(vals.length * 0.93)] ?? 1);
      const cw = (LARGO / CALOR_X) * esc;
      const ch = (ANCHO / CALOR_Y) * esc;
      for (let idx = 0; idx < celda.length; idx++) {
        if (!celda[idx]) continue;
        const v = Math.min(1, Math.pow(celda[idx] / max, 0.7));
        ctx.fillStyle = colorCalor(v);
        ctx.fillRect(px(0) + (idx % CALOR_X) * cw, py(0) + Math.floor(idx / CALOR_X) * ch, cw + 0.5, ch + 0.5);
      }
    } else if (vista === 'pases') {
      let max = 1;
      red.pares.forEach((v) => (max = Math.max(max, v)));
      const pos = new Map(red.pos.map((p) => [p.i, p]));
      red.pares.forEach((n, k) => {
        if (n < 4) return;
        const [a, b] = k.split('-').map(Number);
        const A = pos.get(a);
        const B = pos.get(b);
        if (!A || !B) return;
        ctx.strokeStyle = `rgba(255,255,255,${0.25 + 0.65 * (n / max)})`;
        ctx.lineWidth = 1 + 7 * (n / max);
        ctx.beginPath();
        ctx.moveTo(px(A.x), py(A.y));
        ctx.lineTo(px(B.x), py(B.y));
        ctx.stroke();
      });
      for (const { i, j } of titulares) {
        const p = pos.get(i);
        if (!p) continue;
        const total = j.est.pases + 1;
        const r = 8 + Math.min(8, total / 12);
        ctx.fillStyle = color(equipo);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px(p.x), py(p.y), r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(j.num), px(p.x), py(p.y));
      }
    } else if (vista === 'remates') {
      for (const ev of m.eventos) {
        if (ev.tipo !== 'remate' || ev.x === undefined || ev.y === undefined) continue;
        const gol = ev.detalle === 'gol';
        const r = 4 + Math.sqrt(ev.xg ?? 0.02) * 22;
        ctx.beginPath();
        ctx.arc(px(ev.x), py(ev.y), r, 0, Math.PI * 2);
        ctx.fillStyle = gol ? color(ev.equipo) : 'rgba(0,0,0,.18)';
        ctx.fill();
        ctx.strokeStyle = color(ev.equipo);
        ctx.lineWidth = gol ? 3 : 1.5;
        ctx.stroke();
        if (gol) {
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('⚽', px(ev.x), py(ev.y));
        }
      }
    }
  }, [m, vista, equipo, jugador, titulares, red]);

  const nombre = (e: 0 | 1) => (e === 0 ? 'Local' : 'Visita');
  const tarjetas = (i: number) => {
    const j = m.jug[i];
    return `${j.amarillas ? '🟨'.repeat(Math.min(2, j.amarillas)) : ''}${j.expulsado ? '🟥' : ''}`;
  };

  const sel = (
    <label style={{ fontSize: 13 }}>
      Equipo{' '}
      <select
        value={equipo}
        onChange={(e) => {
          setEquipo(Number(e.target.value) as 0 | 1);
          setJugador(-1);
        }}
      >
        <option value={0}>Local</option>
        <option value={1}>Visita</option>
      </select>
    </label>
  );

  return (
    <div style={{ marginTop: 18 }}>
      <h3 style={{ margin: '0 0 8px' }}>Análisis del partido</h3>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10, alignItems: 'center' }}>
        {VISTAS.map((v) => (
          <button key={v.id} type="button" onClick={() => setVista(v.id)} style={{ fontWeight: vista === v.id ? 700 : 400, outline: vista === v.id ? '2px solid #2563eb' : undefined }}>
            {v.nombre}
          </button>
        ))}
        {vista !== 'remates' && vista !== 'territorio' && sel}
        {vista === 'calor' && (
          <label style={{ fontSize: 13 }}>
            Jugador{' '}
            <select value={jugador} onChange={(e) => setJugador(Number(e.target.value))}>
              <option value={-1}>Todo el equipo</option>
              {titulares.map(({ j, i }) => (
                <option key={i} value={i}>
                  {j.num} · {j.nombre} ({j.posicion})
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {vista === 'calor' || vista === 'pases' || vista === 'remates' ? (
        <div ref={cajaRef} style={{ maxWidth: 760 }}>
          <canvas ref={canvasRef} style={{ borderRadius: 8, display: 'block' }} />
          <p style={{ fontSize: 12, opacity: 0.75, margin: '6px 0 0' }}>
            {vista === 'calor' && `${nombre(equipo)} ataca hacia ${equipo === 0 ? 'la derecha' : 'la izquierda'}. Más rojo = más tiempo en la zona.`}
            {vista === 'pases' && `Cada círculo está en la posición media del jugador; las líneas son pases completados entre dos (4 o más), más gruesas = más pases.`}
            {vista === 'remates' && `Círculo = remate (tamaño según xG); lleno con ⚽ = gol. Local ${colorLocal === colorVisita ? '' : '●'} contra Visita en sus colores. El Local ataca a la derecha.`}
          </p>
        </div>
      ) : vista === 'jugadores' ? (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', fontSize: 13, width: '100%', maxWidth: 820 }}>
            <thead>
              <tr style={{ textAlign: 'right', borderBottom: '1px solid rgba(128,128,128,.4)' }}>
                <th style={{ textAlign: 'left' }}>Jugador</th>
                <th>Km</th>
                <th>Pases</th>
                <th>%</th>
                <th>Rem.</th>
                <th>xG</th>
                <th>Goles</th>
                <th>Recup.</th>
                <th>Pérd.</th>
                <th>Faltas</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {titulares.map(({ j, i }) => (
                <tr key={i} style={{ textAlign: 'right', borderBottom: '1px solid rgba(128,128,128,.15)' }}>
                  <td style={{ textAlign: 'left', color: color(equipo), fontWeight: 600 }}>
                    {j.num} {j.nombre} <span style={{ opacity: 0.6, fontWeight: 400 }}>{j.posicion}</span>
                  </td>
                  <td>{(j.distancia / 1000).toFixed(1)}</td>
                  <td>{j.est.pasesOk}/{j.est.pases}</td>
                  <td>{j.est.pases ? Math.round((j.est.pasesOk / j.est.pases) * 100) : '-'}</td>
                  <td>{j.est.remates}</td>
                  <td>{j.est.xg.toFixed(2)}</td>
                  <td>{j.est.goles}</td>
                  <td>{j.est.recuperaciones}</td>
                  <td>{j.est.perdidas}</td>
                  <td>{j.est.faltas}</td>
                  <td style={{ textAlign: 'left' }}>{tarjetas(i)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ marginTop: 6 }}>{sel}</div>
        </div>
      ) : (
        <div style={{ maxWidth: 640, display: 'grid', gap: 14 }}>
          {([0, 1] as const).map((e) => {
            const s = m.stats[e];
            const tot = Math.max(1, s.tercios[0] + s.tercios[1] + s.tercios[2]);
            const pct = s.tercios.map((v) => Math.round((v / tot) * 100));
            const lin = s.lineaSum / Math.max(1, s.lineaN);
            return (
              <div key={e}>
                <strong style={{ color: color(e) }}>{nombre(e)}</strong>
                <span style={{ fontSize: 12, opacity: 0.8 }}> · línea defensiva media {lin.toFixed(0)} m · recuperaciones en campo rival {s.recupAltas} · pases largos {s.pasesLargos} · centros {s.centros} · fueras de juego {s.fuerasDeJuego}</span>
                <div style={{ display: 'flex', height: 22, marginTop: 4, borderRadius: 6, overflow: 'hidden', fontSize: 11, color: '#fff' }}>
                  {['Propio', 'Medio', 'Rival'].map((n, k) => (
                    <div key={n} title={`${n} tercio: ${pct[k]}% de su posesión`} style={{ width: `${pct[k]}%`, background: color(e), opacity: 0.45 + k * 0.25, textAlign: 'center', lineHeight: '22px' }}>
                      {pct[k] >= 10 ? `${n} ${pct[k]}%` : ''}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          <p style={{ fontSize: 12, opacity: 0.75, margin: 0 }}>Dónde tuvo la pelota cada equipo: más a la derecha = más cerca del arco rival.</p>
        </div>
      )}
    </div>
  );
}
