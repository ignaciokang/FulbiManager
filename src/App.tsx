import { useMemo, useState } from 'react';
import { simularPartido } from '../engine/simulador';
import { generarEquipo, generarPlantel } from '../engine/equiposDemo';
import type { Equipo, Estilo, Formacion, Jugador } from '../engine/tipos';
import { Cancha } from './componentes/Cancha';
import { ListaPlantel } from './componentes/ListaPlantel';
import { PanelResultados } from './componentes/PanelResultados';
import { Sidebar } from './componentes/Sidebar';
import type { Seccion } from './componentes/Sidebar';
import { PantallaClub } from './componentes/PantallaClub';
import { cargarClub, guardarClub } from './club';
import type { ConfigClub } from './club';
import { BarraSuperior } from './componentes/BarraSuperior';
import type { ResumenMuchos, UltimoPartido } from './componentes/PanelResultados';
import { ESTILOS, FORMACIONES, slotsDeFormacion } from './formaciones';
import { autoAlinear } from './utilidades';

const promedio = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export default function App() {
  // Navegación y club
  const [seccion, setSeccion] = useState<Seccion>('tacticas');
  const [club, setClub] = useState<ConfigClub>(() => cargarClub());

  // Mi equipo
  const [nivelMio, setNivelMio] = useState(60);
  const [semillaPlantel, setSemillaPlantel] = useState(1234);
  const [plantel, setPlantel] = useState<Jugador[]>(() => generarPlantel('Mi equipo', 60, 1234));
  const [formacion, setFormacion] = useState<Formacion>('4-4-2');
  const [estilo, setEstilo] = useState<Estilo>('equilibrado');
  const [alineacion, setAlineacion] = useState<(string | null)[]>(() =>
    autoAlinear(plantel, slotsDeFormacion('4-4-2')),
  );
  const [formas, setFormas] = useState<Record<string, number>>({});
  const [seleccionado, setSeleccionado] = useState<number | null>(null);

  // Rival
  const [nivelRival, setNivelRival] = useState(60);
  const [formacionRival, setFormacionRival] = useState<Formacion>('4-4-2');
  const [estiloRival, setEstiloRival] = useState<Estilo>('equilibrado');
  const [semillaRival, setSemillaRival] = useState(999);

  // Simulación
  const [partidosN, setPartidosN] = useState(1000);
  const [ultimo, setUltimo] = useState<UltimoPartido | null>(null);
  const [muchos, setMuchos] = useState<ResumenMuchos | null>(null);

  const slots = useMemo(() => slotsDeFormacion(formacion), [formacion]);
  const mapa = useMemo(
    () => Object.fromEntries(plantel.map((j) => [j.id, j])) as Record<string, Jugador>,
    [plantel],
  );
  const titulares = useMemo(() => {
    const t: Record<string, number> = {};
    alineacion.forEach((id, i) => {
      if (id) t[id] = i;
    });
    return t;
  }, [alineacion]);

  function actualizarClub(nuevo: ConfigClub) {
    setClub(nuevo);
    guardarClub(nuevo);
  }

  function cambiarFormacion(f: Formacion) {
    setFormacion(f);
    setAlineacion(autoAlinear(plantel, slotsDeFormacion(f)));
    setSeleccionado(null);
  }

  function alinearAutomatico() {
    setAlineacion(autoAlinear(plantel, slots));
    setSeleccionado(null);
  }

  function regenerarPlantel() {
    const nuevaSemilla = semillaPlantel + 1;
    const nuevo = generarPlantel('Mi equipo', nivelMio, nuevaSemilla);
    setSemillaPlantel(nuevaSemilla);
    setPlantel(nuevo);
    setAlineacion(autoAlinear(nuevo, slots));
    setFormas({});
    setSeleccionado(null);
  }

  function seleccionarSlot(i: number) {
    setSeleccionado((prev) => (prev === i ? null : i));
  }

  function elegirJugador(id: string) {
    if (seleccionado === null) return;
    const actual = alineacion[seleccionado];
    const nueva = [...alineacion];
    const indiceOtro = nueva.indexOf(id);
    if (indiceOtro !== -1) nueva[indiceOtro] = actual; // intercambio si ya era titular
    nueva[seleccionado] = id;
    setAlineacion(nueva);
    setSeleccionado(null);
  }

  function cambiarForma(id: string, valor: number) {
    setFormas((prev) => ({ ...prev, [id]: valor }));
  }

  function armarMiEquipo(): Equipo | null {
    if (alineacion.some((id) => id === null)) return null;
    const jugadores = alineacion.map((id, i) => {
      const base = mapa[id as string];
      // El jugador rinde según el puesto que ocupa, con sus propias stats.
      return { ...base, posicion: slots[i].posicion, forma: formas[base.id] ?? 100 };
    });
    return { nombre: 'Mi equipo', jugadores, formacion, estilo };
  }

  function armarRival(): Equipo {
    return generarEquipo('Rival', nivelRival, formacionRival, estiloRival, semillaRival);
  }

  function simularUno() {
    const mio = armarMiEquipo();
    if (!mio) return;
    const semilla = Math.floor(Math.random() * 1_000_000_000);
    const resultado = simularPartido(mio, armarRival(), semilla);
    setUltimo({ resultado, formaFinalMia: promedio(Object.values(resultado.formaFinalLocal)) });
  }

  function simularMuchos() {
    const mio = armarMiEquipo();
    if (!mio) return;
    const rival = armarRival();
    const n = Math.min(10000, Math.max(10, partidosN));
    let v = 0,
      e = 0,
      d = 0,
      gf = 0,
      gc = 0,
      rem = 0,
      pos = 0,
      forma = 0;
    for (let i = 0; i < n; i++) {
      const r = simularPartido(mio, rival, i + 1);
      if (r.golesLocal > r.golesVisitante) v++;
      else if (r.golesLocal < r.golesVisitante) d++;
      else e++;
      gf += r.golesLocal;
      gc += r.golesVisitante;
      rem += r.rematesLocal + r.rematesVisitante;
      pos += r.posesionLocal;
      forma += promedio(Object.values(r.formaFinalLocal));
    }
    setMuchos({
      partidos: n,
      victorias: (v / n) * 100,
      empates: (e / n) * 100,
      derrotas: (d / n) * 100,
      golesFavor: gf / n,
      golesContra: gc / n,
      remates: rem / n,
      posesion: pos / n,
      formaFinal: forma / n,
    });
  }

  const posicionSeleccionada = seleccionado !== null ? slots[seleccionado].posicion : null;

  return (
    <div className="app">
      <Sidebar seccion={seccion} onCambiar={setSeccion} />
      <div className="contenido">
        <BarraSuperior club={club} seccion={seccion === 'club' ? 'Club' : 'Tácticas'} />
        {seccion === 'club' ? (
          <PantallaClub club={club} onCambiar={actualizarClub} />
        ) : (
        <main className="grilla">
        <section className="panel">
          <h2>Mi equipo</h2>
          <div className="controles">
            <label>
              Formación
              <select value={formacion} onChange={(e) => cambiarFormacion(e.target.value as Formacion)}>
                {FORMACIONES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Estilo
              <select value={estilo} onChange={(e) => setEstilo(e.target.value as Estilo)}>
                {ESTILOS.map((s) => (
                  <option key={s.valor} value={s.valor}>
                    {s.etiqueta}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" onClick={alinearAutomatico}>
              Alinear automático
            </button>
          </div>
          <Cancha
            slots={slots}
            alineacion={alineacion}
            jugadores={mapa}
            formas={formas}
            seleccionado={seleccionado}
            onSeleccionar={seleccionarSlot}
          />
          <p className="ayuda">
            {posicionSeleccionada
              ? `Elegí un jugador de la lista para el puesto ${posicionSeleccionada}.`
              : 'Tocá una ficha de la cancha y después un jugador de la lista para cambiarlo. Naranja = fuera de su posición natural.'}
          </p>
          <div className="controles">
            <label>
              Nivel del plantel
              <input
                type="number"
                min={30}
                max={90}
                value={nivelMio}
                onChange={(e) => setNivelMio(Number(e.target.value))}
              />
            </label>
            <button type="button" onClick={regenerarPlantel}>
              Regenerar plantel
            </button>
          </div>
        </section>

        <section className="panel">
          <h2>Rival y simulación</h2>
          <div className="controles">
            <label>
              Nivel rival
              <input
                type="number"
                min={30}
                max={90}
                value={nivelRival}
                onChange={(e) => setNivelRival(Number(e.target.value))}
              />
            </label>
            <label>
              Formación rival
              <select value={formacionRival} onChange={(e) => setFormacionRival(e.target.value as Formacion)}>
                {FORMACIONES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Estilo rival
              <select value={estiloRival} onChange={(e) => setEstiloRival(e.target.value as Estilo)}>
                {ESTILOS.map((s) => (
                  <option key={s.valor} value={s.valor}>
                    {s.etiqueta}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" onClick={() => setSemillaRival((s) => s + 1)}>
              Rival nuevo
            </button>
          </div>
          <div className="controles">
            <button type="button" className="boton-principal" onClick={simularUno}>
              Simular 1 partido
            </button>
            <label>
              Cantidad
              <input
                type="number"
                min={10}
                max={10000}
                value={partidosN}
                onChange={(e) => setPartidosN(Number(e.target.value))}
              />
            </label>
            <button type="button" onClick={simularMuchos}>
              Simular varios
            </button>
          </div>
          <PanelResultados ultimo={ultimo} muchos={muchos} />
        </section>

        <section className="panel panel-ancho">
          <h2>Plantel</h2>
          <ListaPlantel
            plantel={plantel}
            titulares={titulares}
            formas={formas}
            haySeleccion={seleccionado !== null}
            onElegir={elegirJugador}
            onCambiarForma={cambiarForma}
          />
        </section>
        </main>
        )}
      </div>
    </div>
  );
}
