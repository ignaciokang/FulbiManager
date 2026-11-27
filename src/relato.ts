import type { Mundo, EventoSim } from '../engine/espacial/tipos';

// Relato del partido (al estilo de Football Manager): se arma a partir de los eventos que ya registra el motor,
// sin costo extra durante la simulación. Es determinista: mismo partido = mismo relato.
export interface LineaRelato {
  t: number; // segundos de partido
  equipo: 0 | 1; // el equipo que tiene la pelota en esa jugada (define los colores de la línea)
  texto: string;
  tipo: 'normal' | 'gol' | 'peligro' | 'tarjeta';
  titulo?: string; // cartel que titila (solo goles)
}

const pick = <T,>(xs: T[], semilla: number): T => xs[Math.abs(Math.floor(semilla)) % xs.length];

export function generarRelato(m: Mundo, nombresEquipo: [string, string], duracion = 5400): LineaRelato[] {
  const out: LineaRelato[] = [];
  const nom = (i: number) => m.jug[i]?.nombre ?? 'un jugador';
  const arqueroRival = (eq: 0 | 1) => (eq === 0 ? 11 : 0);
  const otro = (eq: 0 | 1): 0 | 1 => (eq === 0 ? 1 : 0);
  const marcador: [number, number] = [0, 0];
  const cadena: [number, number] = [0, 0]; // pases seguidos de cada equipo
  let laterales = 0;
  let recup = 0;
  const add = (t: number, equipo: 0 | 1, texto: string, tipo: LineaRelato['tipo'] = 'normal', titulo?: string) => out.push({ t, equipo, texto, tipo, titulo });

  add(0, 0, `¡Arranca el partido! ${nombresEquipo[0]} y ${nombresEquipo[1]} salen a la cancha.`);

  m.eventos.forEach((ev: EventoSim, k: number) => {
    const s = ev.t * 10 + k;
    const eq = ev.equipo;
    const yo = nom(ev.jugador);
    switch (ev.tipo) {
      case 'recepcion': {
        cadena[eq]++;
        cadena[otro(eq)] = 0;
        if (cadena[eq] === 6 || cadena[eq] === 12 || cadena[eq] === 20)
          add(ev.t, eq, pick([`${nombresEquipo[eq]} toca y toca: ${cadena[eq]} pases seguidos.`, `Paciencia de ${nombresEquipo[eq]}, ya van ${cadena[eq]} pases sin perderla.`, `${nom(ev.jugador)} la recibe y sigue la circulación (${cadena[eq]} pases).`], s));
        break;
      }
      case 'recuperacion': {
        cadena[eq] = 0;
        cadena[otro(eq)] = 0;
        recup++;
        if (recup % 4 !== 0) break;
        if (ev.detalle === 'intercepcion') add(ev.t, eq, pick([`${yo} corta el pase y recupera.`, `Se la quita ${yo} con una buena anticipación.`, `${yo} adivina el pase y la recupera.`], s));
        else if (ev.detalle === 'libre') add(ev.t, eq, pick([`${yo} se queda con la pelota suelta.`, `Rebote y la gana ${yo}.`], s));
        break;
      }
      case 'remate': {
        cadena[eq] = 0;
        if (ev.detalle === 'gol') break; // el gol tiene su propia línea
        const peligrosa = (ev.xg ?? 0) >= 0.25;
        const gk = nom(arqueroRival(eq));
        if (ev.detalle === 'atajada')
          add(ev.t, eq, `${pick([`${yo} remata y ${gk} la ataja`, `Tiro de ${yo}, respuesta de ${gk}`, `${gk} le niega el gol a ${yo}`], s)}${peligrosa ? ' ¡Qué ocasión!' : '.'}`, peligrosa ? 'peligro' : 'normal');
        else if (ev.detalle === 'bloqueado') add(ev.t, eq, `${pick([`El remate de ${yo} es bloqueado.`, `${yo} patea y un defensor se tira a tapar.`], s)}`);
        else add(ev.t, eq, `${pick([`${yo} la tira afuera.`, `Remate de ${yo} que se va desviado.`, `${yo} no encuentra el arco.`], s)}${peligrosa ? ' ¡Se perdió una ocasión clara!' : ''}`, peligrosa ? 'peligro' : 'normal');
        break;
      }
      case 'gol': {
        cadena[0] = cadena[1] = 0;
        marcador[eq]++;
        // asistencia: quien le dio el último pase al goleador poco antes del remate
        let asist = -1;
        for (let j = k - 1; j >= 0 && ev.t - m.eventos[j].t < 8; j--) {
          const e2 = m.eventos[j];
          if (e2.tipo === 'recepcion' && e2.jugador === ev.jugador && e2.de !== undefined) {
            asist = e2.de;
            break;
          }
        }
        const res = `${nombresEquipo[0]} ${marcador[0]} - ${marcador[1]} ${nombresEquipo[1]}`;
        const como = asist >= 0 && asist !== ev.jugador ? ` Asistencia de ${nom(asist)}.` : '';
        add(ev.t, eq, `${pick([`¡GOOOOL de ${nombresEquipo[eq]}! ${yo} define y la manda adentro.`, `¡GOOOOL! ${yo} la clava en el arco y se vuelve loco ${nombresEquipo[eq]}.`, `¡GOL, GOL, GOL de ${nombresEquipo[eq]}! ${yo} no perdona.`], s)}${como} ${res}.`, 'gol', `¡GOOOOL! ${yo} · ${nombresEquipo[eq]}`);
        break;
      }
      case 'corner':
        cadena[0] = cadena[1] = 0;
        add(ev.t, eq, `${pick([`Córner para ${nombresEquipo[eq]}.`, `Se va al córner: lo ejecuta ${yo}.`], s)}`);
        break;
      case 'tiroLibre':
        cadena[0] = cadena[1] = 0;
        add(ev.t, eq, pick([`Tiro libre para ${nombresEquipo[eq]}, se prepara ${yo}.`, `Pelota quieta: ${yo} va a patear el tiro libre.`], s));
        break;
      case 'penal':
        add(ev.t, eq, `¡PENAL para ${nombresEquipo[eq]}! ${yo} toma la pelota.`, 'peligro');
        break;
      case 'lateral':
        laterales++;
        if (laterales % 3 === 0) add(ev.t, eq, `Lateral para ${nombresEquipo[eq]}.`);
        break;
      case 'falta':
        cadena[0] = cadena[1] = 0;
        // la línea toma el color del equipo que recibe la falta (el que tenía la pelota)
        add(ev.t, otro(eq), pick([`Falta de ${yo}.`, `${yo} llega tarde y es falta.`, `El árbitro pita falta de ${yo}.`], s));
        break;
      case 'amarilla':
        add(ev.t, otro(eq), `Tarjeta amarilla para ${yo}.`, 'tarjeta');
        break;
      case 'roja':
        add(ev.t, otro(eq), `¡Expulsado ${yo}! ${ev.detalle === 'directa' ? 'Roja directa.' : 'Se va por doble amarilla.'}`, 'tarjeta');
        break;
      case 'fueraDeJuego':
        add(ev.t, otro(eq), `${yo} estaba en posición adelantada: fuera de juego.`);
        break;
      default:
        break;
    }
  });

  add(duracion, marcador[0] >= marcador[1] ? 0 : 1, `¡Final del partido! ${nombresEquipo[0]} ${marcador[0]} - ${marcador[1]} ${nombresEquipo[1]}.`, 'normal');
  return out;
}
