import { Suspense, lazy, useMemo, useState } from 'react';
import { generarPlantel } from '../engine/equiposDemo';
import type { Equipo, Estilo, Formacion, Jugador } from '../engine/tipos';
import { Cancha } from './componentes/Cancha';
import { mejoresPuestos, nombreMezcla, puestoValDe, rolesEfectivos, valoracionMezcla } from '../engine/valoracion';
import type { RolMezcla } from '../engine/valoracion';
import { conocimientoEn, ladoDeCol, puestoId, sumarExperiencia } from '../engine/conocimiento';
import { ListaPlantel } from './componentes/ListaPlantel';
import { SliderCasilleros } from './componentes/SliderCasilleros';
import { Sidebar } from './componentes/Sidebar';
import type { Seccion } from './componentes/Sidebar';
import { PantallaClub } from './componentes/PantallaClub';
import { PantallaEstadio } from './componentes/PantallaEstadio';
import { cargarEstadio, guardarEstadio, type ConfigEstadio } from './estadio';
import { cargarClub, guardarClub } from './club';
import type { ConfigClub } from './club';
import { BarraSuperior } from './componentes/BarraSuperior';
import {
  FILA_ARQUERO,
  FORMACIONES,
  ajustesVacios,
  celdasDeFormacion,
  etiquetaDeCeldas,
  mismaCelda,
  presetDeCeldas,
  slotDeCelda,
  slotsDeCeldas,
} from './formaciones';
import type { AjusteSlot, Celda } from './formaciones';
import { EditorPuesto } from './componentes/EditorPuesto';
import { instruccionesDe, type Instrucciones } from '../engine/espacial/estilos';
import { AnalisisTactica } from './componentes/AnalisisTactica';
import { barrasAExtra } from '../engine/espacial/barras';
import type { EntradaEquipo } from '../engine/espacial/mundo';
import type { ClavePateador } from '../engine/espacial/tipos';
import { PantallaCuerpos } from './componentes/PantallaCuerpos';
import { PantallaPlantilla } from './componentes/PantallaPlantilla';
import { PantallaEditarJugador } from './componentes/PantallaEditarJugador';
import { PantallaParada, PantallaCapitanes, PARADA_VACIA, PATEADORES, ordenCabeceadores, type Capitanes, type PelotaParadaGuardada } from './componentes/PantallaParada';
import { DetalleJugador } from './componentes/DetalleJugador';
import { autoAlinear } from './utilidades';
import { PantallaEntrenamiento } from './componentes/PantallaEntrenamiento';
import { PantallaBadges } from './componentes/PantallaBadges';
import { crearEstado as crearEstadoEntrenamiento, statsRedondeadas, type EstadoEntrenamiento } from '../engine/entrenamiento';

const PantallaCaras = lazy(() => import('./componentes/PantallaCaras'));
const PantallaMotor = lazy(() => import('./componentes/PantallaMotor'));

type Postura = 'estandar' | 'ofensiva' | 'defensiva';
const POSTURAS: { id: Postura; nombre: string }[] = [
  { id: 'estandar', nombre: 'Estándar' },
  { id: 'ofensiva', nombre: 'Ofensiva' },
  { id: 'defensiva', nombre: 'Defensiva' },
];
interface TacticaGuardada {
  celdas: Celda[];
  alineacion: (string | null)[];
  ajustes: AjusteSlot[];
  estilo: Estilo;
  ajusteEquipo: Partial<Instrucciones>;
  parada?: PelotaParadaGuardada; // pateadores y cabeceadores
}

export default function App() {
  // Navegación y club
  const [seccion, setSeccion] = useState<Seccion>('tacticas');
  const [club, setClub] = useState<ConfigClub>(() => cargarClub());
  const [estadio, setEstadio] = useState<ConfigEstadio>(() => cargarEstadio());
  const actualizarEstadio = (e: ConfigEstadio) => {
    setEstadio(e);
    guardarEstadio(e);
  };

  // Mi equipo
  const [nivelMio, setNivelMio] = useState(60);
  const [semillaPlantel, setSemillaPlantel] = useState(1234);
  const [plantel, setPlantel] = useState<Jugador[]>(() => generarPlantel('Mi equipo', 60, 1234));
  // Cada postura es una táctica completa e independiente: formación, alineación, roles/barras de cada jugador, estilo y barras de equipo.
  // La estándar siempre existe; la ofensiva y la defensiva se arman a pedido (null = todavía no creadas).
  const [entrenamiento, setEntrenamiento] = useState<EstadoEntrenamiento>(() => crearEstadoEntrenamiento(generarPlantel('Mi equipo', 60, 1234)));
  const [tacticas, setTacticas] = useState<Record<Postura, TacticaGuardada | null>>(() => {
    const celdas0 = celdasDeFormacion('4-4-2');
    return {
      estandar: { celdas: celdas0, alineacion: autoAlinear(plantel, slotsDeCeldas(celdas0)), ajustes: ajustesVacios(), estilo: 'equilibrado', ajusteEquipo: {} },
      ofensiva: null,
      defensiva: null,
    };
  });
  const [postura, setPostura] = useState<Postura>('estandar');
  const [capitanes, setCapitanes] = useState<Capitanes>({ capitan: null, sub: null });
  const tactica = tacticas[postura] ?? (tacticas.estandar as TacticaGuardada);
  const { celdas, alineacion, ajustes, estilo, ajusteEquipo } = tactica;
  function actualizar(parche: (t: TacticaGuardada) => Partial<TacticaGuardada>) {
    setTacticas((prev) => {
      const t = prev[postura];
      return t ? { ...prev, [postura]: { ...t, ...parche(t) } } : prev;
    });
  }
  const setCeldas = (v: Celda[] | ((p: Celda[]) => Celda[])) => actualizar((t) => ({ celdas: typeof v === 'function' ? v(t.celdas) : v }));
  const setAlineacion = (v: (string | null)[]) => actualizar(() => ({ alineacion: v }));
  const setAjustes = (v: AjusteSlot[] | ((p: AjusteSlot[]) => AjusteSlot[])) => actualizar((t) => ({ ajustes: typeof v === 'function' ? v(t.ajustes) : v }));
  const setAjusteEquipo = (v: Partial<Instrucciones>) => actualizar(() => ({ ajusteEquipo: v }));
  const [formas, setFormas] = useState<Record<string, number>>({});
  const [seleccionado, setSeleccionado] = useState<number | null>(null);
  // Panel derecho: grilla (nada seleccionado) o detalle del jugador (casillero o suplente elegido)
  const [vistaId, setVistaId] = useState<string | null>(null); // suplente que se está viendo
  const [modoPanel, setModoPanel] = useState<'normal' | 'cambiar' | 'comparar'>('normal');
  const [comparadoId, setComparadoId] = useState<string | null>(null);

  const slots = useMemo(() => slotsDeCeldas(celdas), [celdas]);
  const presetActual = useMemo(() => presetDeCeldas(celdas), [celdas]);
  const formacion = presetActual ?? etiquetaDeCeldas(celdas);
  // Puesto de cada casillero: zona + lado (ej. 'MED-I'); en el medio central también cuenta la fila (MCD / MC / MCO); el arquero es 'POR'
  const puestos = useMemo(
    () => slots.map((s, i) => (i === 0 ? 'POR' : puestoId(s.posicion, ladoDeCol(celdas[i].col), celdas[i].fila))),
    [slots, celdas],
  );
  const mapa = useMemo(
    () => Object.fromEntries(plantel.map((j) => [j.id, j])) as Record<string, Jugador>,
    [plantel],
  );
  const familiaridad = useMemo(
    () => alineacion.map((id, i) => (id && mapa[id] ? conocimientoEn(mapa[id], puestos[i]) : null)),
    [alineacion, mapa, puestos],
  );
  // Puesto automático de cada casillero (según zona y lado) y rol(es) efectivos con su porcentaje
  const puestosAuto = useMemo(
    () => slots.map((s, i) => puestoValDe(s.posicion, ladoDeCol(celdas[i].col))),
    [slots, celdas],
  );
  const rolesSlot = useMemo(
    () => slots.map((_, i) => rolesEfectivos(ajustes[i], puestosAuto[i].id)),
    [slots, ajustes, puestosAuto],
  );
  const valoraciones = useMemo(
    () =>
      alineacion.map((id, i) =>
        id && mapa[id]
          ? { valor: valoracionMezcla(mapa[id], rolesSlot[i]), nombre: nombreMezcla(rolesSlot[i], ladoDeCol(celdas[i].col)) }
          : null,
      ),
    [alineacion, mapa, rolesSlot, celdas],
  );
  const valorEnPuesto = useMemo(() => {
    const r: Record<string, { valor: number; nombre: string }> = {};
    alineacion.forEach((id, i) => {
      const v = valoraciones[i];
      if (id && v) r[id] = v;
    });
    return r;
  }, [alineacion, valoraciones]);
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
    const nuevas = celdasDeFormacion(f);
    actualizar(() => ({ celdas: nuevas, alineacion: autoAlinear(plantel, slotsDeCeldas(nuevas)), ajustes: ajustesVacios() }));
    cerrarDetalle();
  }

  function alinearAutomatico() {
    setAlineacion(autoAlinear(plantel, slots));
    cerrarDetalle();
  }

  function regenerarPlantel() {
    const nuevaSemilla = semillaPlantel + 1;
    const nuevo = generarPlantel('Mi equipo', nivelMio, nuevaSemilla);
    setSemillaPlantel(nuevaSemilla);
    setPlantel(nuevo);
    setEntrenamiento(crearEstadoEntrenamiento(nuevo, nuevaSemilla));
    setTacticas((prev) => {
      const r = { ...prev };
      for (const k of ['estandar', 'ofensiva', 'defensiva'] as const) {
        const t = prev[k];
        if (t) r[k] = { ...t, alineacion: autoAlinear(nuevo, slotsDeCeldas(t.celdas)) };
      }
      return r;
    });
    setFormas({});
    cerrarDetalle();
  }

  // Mueve una ficha a un casillero; si ya hay otra ahí, se intercambian.
  function moverSlot(i: number, destino: Celda) {
    if (i === 0 || destino.fila === FILA_ARQUERO) return; // el arquero no se mueve
    const base = celdas;
    const otro = base.findIndex((c) => mismaCelda(c, destino));
    if (otro === i) return;
    if (otro === 0) return;
    const mover = (prev: Celda[]) =>
      prev.map((c, k) => {
        if (k === i) return destino;
        if (k === otro) return prev[i];
        return c;
      });
    setCeldas(mover);
  }

  function practicarPuesto(i: number) {
    const id = alineacion[i];
    if (!id) return;
    setPlantel((prev) => prev.map((j) => (j.id === id ? { ...j, conocimiento: sumarExperiencia(j, puestos[i], 10) } : j)));
  }

  function limpiarVista() {
    setVistaId(null);
    setModoPanel('normal');
    setComparadoId(null);
  }

  function seleccionarSlot(i: number) {
    setSeleccionado((prev) => (prev === i ? null : i));
    limpiarVista();
  }

  function cerrarDetalle() {
    setSeleccionado(null);
    limpiarVista();
  }

  // Click en una fila de la grilla: depende de lo que se esté haciendo en el panel
  function clickFila(id: string) {
    if (modoPanel === 'cambiar') {
      elegirJugador(id);
      return;
    }
    // modo comparar (botón "Comparar"): el jugador tocado se compara con el abierto
    if (modoPanel === 'comparar') {
      if (sujetoId && id !== sujetoId) {
        setComparadoId(id);
        setModoPanel('normal');
      }
      return;
    }
    // si no, tocar a otro de la lista cambia la vista a ese jugador
    setComparadoId(null);
    const slot = titulares[id];
    if (slot !== undefined) {
      setSeleccionado(slot);
      setVistaId(null);
    } else {
      setSeleccionado(null);
      setVistaId(id);
    }
  }

  function elegirJugador(id: string) {
    if (seleccionado === null) return;
    const actual = alineacion[seleccionado];
    const nueva = [...alineacion];
    const indiceOtro = nueva.indexOf(id);
    if (indiceOtro !== -1) nueva[indiceOtro] = actual; // intercambio si ya era titular
    nueva[seleccionado] = id;
    setAlineacion(nueva);
    setModoPanel('normal');
  }

  // Después de pasar día(s): se guardan en el plantel las stats (redondeadas), la edad y la forma de cada jugador
  function aplicarEntrenamiento(nuevo: EstadoEntrenamiento) {
    setEntrenamiento(nuevo);
    setPlantel((prev) =>
      prev.map((j) => {
        const e = nuevo.jugadores[j.id];
        return e ? ({ ...j, ...statsRedondeadas(e), edad: e.edad } as Jugador) : j;
      }),
    );
    setFormas((prev) => ({ ...prev, ...Object.fromEntries(Object.values(nuevo.jugadores).map((e) => [e.id, Math.round(e.forma)])) }));
  }

  function cambiarForma(id: string, valor: number) {
    setFormas((prev) => ({ ...prev, [id]: valor }));
  }

  // La táctica de una postura tal como la lee el motor espacial (null si falta algún titular)
  function entradaDe(t: TacticaGuardada, nombre: string): EntradaEquipo | null {
    if (t.alineacion.some((id) => id === null)) return null;
    const sl = slotsDeCeldas(t.celdas);
    const jugadores = t.alineacion.map((id, i) => {
      const base = mapa[id as string];
      const puesto = i === 0 ? 'POR' : puestoId(sl[i].posicion, ladoDeCol(t.celdas[i].col), t.celdas[i].fila);
      const roles = i === 0 ? [] : rolesEfectivos(t.ajustes[i], puestoValDe(sl[i].posicion, ladoDeCol(t.celdas[i].col)).id);
      // El jugador rinde según el puesto que ocupa, con sus propias stats.
      return {
        ...base,
        posicionNatural: base.posicion,
        puesto,
        posicion: sl[i].posicion,
        forma: formas[base.id] ?? 100,
        roles,
        flechas: [...new Set(t.ajustes[i].flechas.filter((f): f is string => f !== null))], // 0, 1 o 2 distintas
      };
    });
    // Pelota parada: de ids de jugador a casilleros (1-10; el 0 es el arquero)
    const casillero = (id: string | undefined) => {
      const k = id ? t.alineacion.indexOf(id) : -1;
      return k > 0 ? k : undefined;
    };
    const pateadores: Partial<Record<ClavePateador, number>> = {};
    for (const { clave } of PATEADORES) {
      const k = casillero(t.parada?.pateadores[clave]);
      if (k !== undefined) pateadores[clave] = k;
    }
    const campoJ = t.alineacion.slice(1).map((id) => mapa[id as string]);
    const cabeceadores = ordenCabeceadores(t.parada?.cabeceadores ?? [], campoJ).map((j) => t.alineacion.indexOf(j.id));
    const etiqueta = presetDeCeldas(t.celdas) ?? etiquetaDeCeldas(t.celdas);
    return {
      equipo: { nombre, jugadores, formacion: etiqueta, estilo: t.estilo },
      slots: sl,
      instrucciones: t.ajusteEquipo,
      individuales: t.ajustes.map((x) => (x.barras ? barrasAExtra(x.barras) : undefined)),
      pelotaParada: { pateadores, cabeceadores },
    };
  }

  // Los equipos de cada postura armada y completa, para el motor
  const misEquiposMotor = useMemo(
    () =>
      POSTURAS.flatMap(({ id, nombre }) => {
        const t = tacticas[id];
        const e = t ? entradaDe(t, `Mi equipo (${nombre.toLowerCase()})`) : null;
        return e ? [{ id, nombre, equipo: e }] : [];
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tacticas, mapa, formas],
  );
  // La de la postura que se está editando (para el análisis de jugadores)
  const miEquipoMotor = misEquiposMotor.find((e) => e.id === postura)?.equipo ?? null;

  const colorCamiseta = club.camisetaTitular.colorPrincipal;
  // Jugador que se está mirando: el del casillero elegido o un suplente
  const sujetoId = seleccionado !== null ? alineacion[seleccionado] : vistaId;
  const sujeto = sujetoId ? mapa[sujetoId] : undefined;
  const comparado = comparadoId ? mapa[comparadoId] : undefined;
  // Rol con el que se valora al jugador: el del casillero; un suplente se muestra en su mejor puesto
  const rolesSujeto: RolMezcla[] = sujeto
    ? seleccionado !== null
      ? rolesSlot[seleccionado]
      : [{ id: mejoresPuestos(sujeto)[0].puesto.id, pct: 100 }]
    : [];
  const nombreRolSujeto = seleccionado !== null ? (valoraciones[seleccionado]?.nombre ?? '') : nombreMezcla(rolesSujeto);

  return (
    <div className="app">
      <Sidebar seccion={seccion} onCambiar={setSeccion} />
      <div className="contenido">
        <BarraSuperior club={club} seccion={seccion === 'club' ? 'Club' : seccion === 'estadio' ? 'Estadio' : seccion === 'plantilla' ? 'Plantilla' : seccion === 'editar' ? 'Editar jugador' : seccion === 'parada' ? 'Pelota parada' : seccion === 'capitanes' ? 'Capitanía' : seccion === 'caras' ? 'Caras (prueba)' : seccion === 'cuerpos' ? 'Cuerpos (prueba)' : seccion === 'entrenamiento' ? 'Entrenamiento' : seccion === 'badges' ? 'Badges' : seccion === 'motor' ? 'Partido' : 'Tácticas'} />
        {seccion === 'club' ? (
          <PantallaClub club={club} onCambiar={actualizarClub} />
        ) : seccion === 'estadio' ? (
          <PantallaEstadio club={club} estadio={estadio} onCambiar={actualizarEstadio} />
        ) : seccion === 'plantilla' ? (
          <PantallaPlantilla plantel={plantel} colorCamiseta={colorCamiseta} camiseta={club.camisetaTitular} camisetaArquero={club.camisetaArqueroTitular} escudo={club.escudo} formas={formas} titularesIds={alineacion.filter((id): id is string => id !== null)} />
        ) : seccion === 'editar' ? (
          <PantallaEditarJugador
            plantel={plantel}
            camiseta={club.camisetaTitular}
            camisetaArquero={club.camisetaArqueroTitular}
            escudo={club.escudo}
            colorCamiseta={colorCamiseta}
            onCambiar={(id, parcial) => setPlantel((prev) => prev.map((x) => (x.id === id ? { ...x, ...parcial } : x)))}
          />
        ) : seccion === 'parada' ? (
          alineacion.every((id) => id !== null) ? (
            <PantallaParada
              campo={alineacion.slice(1).map((id) => mapa[id as string])}
              valor={tactica.parada ?? PARADA_VACIA()}
              onCambio={(v) => actualizar(() => ({ parada: v }))}
              nombreTactica={POSTURAS.find((p) => p.id === postura)?.nombre ?? ''}
            />
          ) : (
            <p className="ayuda" style={{ padding: '16px 24px' }}>Completá la alineación en Tácticas para elegir pateadores y cabeceadores.</p>
          )
        ) : seccion === 'capitanes' ? (
          <PantallaCapitanes plantel={plantel} valor={capitanes} onCambio={setCapitanes} />
        ) : seccion === 'entrenamiento' ? (
          <PantallaEntrenamiento
            plantel={plantel}
            estado={entrenamiento}
            onEstado={setEntrenamiento}
            onPasar={aplicarEntrenamiento}
            onReiniciar={() => {
              setEntrenamiento(crearEstadoEntrenamiento(plantel, semillaPlantel + 7));
              setFormas({});
            }}
          />
        ) : seccion === 'badges' ? (
          <PantallaBadges />
        ) : seccion === 'cuerpos' ? (
          <PantallaCuerpos club={club} />
        ) : seccion === 'caras' ? (
          <Suspense fallback={<p className="ayuda" style={{ padding: '16px 24px' }}>Cargando...</p>}>
            <PantallaCaras club={club} />
          </Suspense>
        ) : seccion === 'motor' ? (
          <Suspense fallback={<p className="ayuda" style={{ padding: '16px 24px' }}>Cargando...</p>}>
            <PantallaMotor club={club} misEquipos={misEquiposMotor} />
          </Suspense>
        ) : (
        <main className="grilla">
        <section className="panel">
          <h2>Mi equipo</h2>
          <div className="controles">
            <label>
              Formación
              <select
                value={presetActual ?? 'personalizada'}
                onChange={(e) => {
                  if (e.target.value !== 'personalizada') cambiarFormacion(e.target.value as Formacion);
                }}
              >
                {presetActual === null && (
                  <option value="personalizada">{`Personalizada (${formacion})`}</option>
                )}
                {FORMACIONES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" onClick={alinearAutomatico}>
              Alinear automático
            </button>
            <button type="button" disabled={misEquiposMotor.length === 0} onClick={() => setSeccion('motor')} title="Abre el motor espacial con tu equipo como local">
              ▶ Ver partido en el motor
            </button>
          </div>
          <div className="sliders-equipo">
            {(
              [
                ['linea', 'Defensa', 'Baja', 'Alta'],
                ['presion', 'Presión', 'Pasiva', 'Asfixiante'],
                ['ataque', 'Ataque', 'Posesión', 'Directo'],
                ['compacidad', 'Distancias', 'Abiertos', 'Compactos'],
                ['transicion', 'Transición', 'Rearmado', 'Contraataque rápido'],
              ] as const
            ).map(([k, nombre, izq, der]) => {
              const ins = instruccionesDe(estilo, ajusteEquipo);
              return (
                <SliderCasilleros
                  key={k}
                  nombre={nombre}
                  izq={izq}
                  der={der}
                  valor={ins[k]}
                  min={k === 'transicion' ? 0 : -1}
                  neutro={k === 'transicion' ? 0.3 : 0}
                  ayuda={k === 'compacidad' ? 'Qué tan junto juega el equipo: compactos arma un bloque cerrado, con poca distancia entre líneas y entre jugadores; abiertos se estira y deja más espacios entre sí.' : undefined}
                  onCambio={(v) => setAjusteEquipo({ ...ajusteEquipo, [k]: v })}
                />
              );
            })}
          </div>
          <div className="controles" style={{ alignItems: 'center' }}>
            <strong>Táctica:</strong>
            {POSTURAS.map(({ id, nombre }) => {
              const creada = tacticas[id] !== null;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={postura === id}
                  style={postura === id ? { fontWeight: 700, outline: '2px solid #2563eb' } : creada ? undefined : { opacity: 0.6, borderStyle: 'dashed' }}
                  onClick={() => {
                    if (!creada) {
                      // nace como copia de la estándar, para ajustarla desde ahí
                      const base = tacticas.estandar as TacticaGuardada;
                      setTacticas((prev) => ({ ...prev, [id]: { ...base, celdas: base.celdas.map((c) => ({ ...c })), alineacion: [...base.alineacion], ajustes: base.ajustes.map((a) => ({ ...a })), ajusteEquipo: { ...base.ajusteEquipo } } }));
                    }
                    setPostura(id);
                    cerrarDetalle();
                  }}
                  title={creada ? undefined : 'Crear a partir de la estándar'}
                >
                  {nombre}
                  {creada ? '' : ' +'}
                </button>
              );
            })}
            {postura !== 'estandar' && (
              <button
                type="button"
                onClick={() => {
                  setTacticas((prev) => ({ ...prev, [postura]: null }));
                  setPostura('estandar');
                  cerrarDetalle();
                }}
                title="Borra esta postura; se vuelve a la estándar"
              >
                Quitar esta postura
              </button>
            )}
          </div>
          {postura !== 'estandar' && (
            <p className="ayuda">
              Estás armando la postura <strong>{POSTURAS.find((x) => x.id === postura)?.nombre.toLowerCase()}</strong>. Es una táctica
              completa e independiente (formación, jugadores, roles, barras y sliders de equipo): empieza como copia de la estándar. Más adelante
              podrás programar cuándo pasar de una a otra (por ejemplo, si vas perdiendo a los 70 minutos).
            </p>
          )}
          <Cancha
            slots={slots}
            celdas={celdas}
            alineacion={alineacion}
            jugadores={mapa}
            formas={formas}
            ajustes={ajustes}
            familiaridad={familiaridad}
            valoraciones={valoraciones}
            roles={rolesSlot}
            colorCamiseta={colorCamiseta}
            seleccionado={seleccionado}
            onSeleccionar={seleccionarSlot}
            onMover={moverSlot}
          />
          <AnalisisTactica celdas={celdas} ins={instruccionesDe(estilo, ajusteEquipo)} jugadores={miEquipoMotor?.equipo.jugadores ?? null} />
          <p className="ayuda">
            Tocá una ficha para ver al jugador (podés cambiarlo o compararlo desde ahí), tocar un casillero vacío para moverla
            o arrastrarla. Naranja = fuera de su posición natural.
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
          {sujeto ? (
            <div className="panel-dual">
              <div className="subpanel">
                <h2>Detalle del jugador</h2>
                <DetalleJugador
                  jugador={sujeto}
                  onBadges={(ids) => setPlantel((prev) => prev.map((j) => (j.id === sujeto.id ? { ...j, badges: ids } : j)))}
                  colorCamiseta={colorCamiseta}
                  forma={formas[sujeto.id] ?? 100}
                  valor={valoracionMezcla(sujeto, rolesSujeto)}
                  nombreRol={nombreRolSujeto}
                  roles={rolesSujeto}
                  acciones={
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setComparadoId(null);
                          setModoPanel('comparar');
                        }}
                      >
                        Comparar
                      </button>
                      {seleccionado !== null && (
                        <button
                          type="button"
                          onClick={() => {
                            setComparadoId(null);
                            setModoPanel('cambiar');
                          }}
                        >
                          Cambiar jugador
                        </button>
                      )}
                      <button type="button" onClick={cerrarDetalle}>
                        Cerrar
                      </button>
                    </>
                  }
                >
                  {seleccionado !== null && (
                    <EditorPuesto
                      slot={slots[seleccionado]}
                      ajuste={ajustes[seleccionado]}
                      jugador={sujeto}
                      puesto={puestos[seleccionado]}
                      puestoAuto={puestosAuto[seleccionado]}
                      roles={rolesSlot[seleccionado]}
                      onPracticar={() => practicarPuesto(seleccionado)}
                      onCambiar={(nuevo) => setAjustes((prev) => prev.map((x, i) => (i === seleccionado ? nuevo : x)))}
                    />
                  )}
                </DetalleJugador>
              </div>
              <div className="subpanel subpanel-derecho">
                {comparado && modoPanel === 'normal' ? (
                  <>
                    <h2>Comparando con {sujeto.nombre}</h2>
                    <DetalleJugador
                      jugador={comparado}
                      colorCamiseta={colorCamiseta}
                      forma={formas[comparado.id] ?? 100}
                      valor={valoracionMezcla(comparado, rolesSujeto)}
                      nombreRol={nombreRolSujeto}
                      roles={rolesSujeto}
                      acciones={
                        <button type="button" onClick={() => setComparadoId(null)}>
                          ← Volver al plantel
                        </button>
                      }
                    />
                  </>
                ) : (
                  <>
                    <h2>Plantel</h2>
                    <div className="aviso-modo">
                      {modoPanel === 'cambiar'
                        ? `Elegí quién reemplaza a ${sujeto.nombre}.`
                        : modoPanel === 'comparar'
                          ? `Tocá a otro jugador para compararlo con ${sujeto.nombre}.`
                          : 'Tocá a un jugador para ver su detalle.'}
                      {modoPanel !== 'normal' && (
                        <button type="button" onClick={() => setModoPanel('normal')}>
                          Cancelar
                        </button>
                      )}
                    </div>
                    <ListaPlantel
                      plantel={plantel}
                      titulares={titulares}
                      formas={formas}
                      colorCamiseta={colorCamiseta}
                      valorEnPuesto={valorEnPuesto}
                      haySeleccion
                      compacta
                      sujetoId={sujeto.id}
                      onElegir={clickFila}
                      onCambiarForma={cambiarForma}
                    />
                  </>
                )}
              </div>
            </div>
          ) : (
            <>
              <h2>Plantel</h2>
              <ListaPlantel
                plantel={plantel}
                titulares={titulares}
                formas={formas}
                colorCamiseta={colorCamiseta}
                valorEnPuesto={valorEnPuesto}
                haySeleccion={false}
                onElegir={clickFila}
                onCambiarForma={cambiarForma}
              />
            </>
          )}
        </section>
        </main>
        )}
      </div>
    </div>
  );
}
