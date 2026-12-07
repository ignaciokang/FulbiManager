import { MapaConocimiento } from './MapaConocimiento';
import { conocimientoEn, factorPuesto } from '../../engine/conocimiento';
import type { Jugador } from '../../engine/tipos';
import { FLECHAS } from '../../engine/roles';
import { buscarPuestoVal, nombreDe, puestosPermitidos } from '../../engine/valoracion';
import type { PuestoVal, RolMezcla } from '../../engine/valoracion';
import type { AjusteSlot, Slot } from '../formaciones';
import { PanelBarras } from './PanelBarras';

interface Props {
  slot: Slot;
  ajuste: AjusteSlot;
  onCambiar: (nuevo: AjusteSlot) => void;
  jugador?: Jugador;
  puesto: string; // ej. 'MED-I'
  puestoAuto: PuestoVal; // puesto automático según fila y lado (ej. Lateral)
  roles: RolMezcla[]; // rol(es) efectivos con su porcentaje
  onPracticar: () => void;
}


export function EditorPuesto({ slot, ajuste, onCambiar, jugador, puesto, puestoAuto, roles, onPracticar }: Props) {
  if (slot.posicion === 'POR') {
    return (
      <div>
        <p className="ayuda">El arquero no tiene roles ni movimientos, pero sí instrucciones propias.</p>
        <PanelBarras
          key={`${slot.x}-${slot.y}-arquero`}
          rolId="arquero"
          datos={(jugador ?? {}) as unknown as Record<string, number>}
          barras={ajuste.barras ?? {}}
          onCambio={(b) => {
            const sig = { ...ajuste };
            if (Object.keys(b).length === 0) delete sig.barras;
            else sig.barras = b;
            onCambiar(sig);
          }}
        />
      </div>
    );
  }
  const conocimiento = jugador ? conocimientoEn(jugador, puesto) : null;

  const lado = (puesto.split('-')[1]?.[0] ?? 'C') as 'I' | 'C' | 'D';
  const permitidos = puestosPermitidos(slot.posicion, lado);
  // si hay un rol guardado que ya no está disponible acá, se sigue mostrando hasta que se cambie
  const guardado = roles[0] && !permitidos.some((p) => p.id === roles[0].id) ? buscarPuestoVal(roles[0].id) : null;
  if (guardado) permitidos.push(guardado);
  const rol1 = roles[0].id; // el rol efectivo (si el guardado ya no existe, cae al del casillero)
  const rolPrincipal = roles.reduce((a, r) => (r.pct > a.pct ? r : a), roles[0]).id;

  const cambiarRol1 = (valor: string) => {
    const nuevo = valor === '' ? null : valor;
    onCambiar({ ...ajuste, rol1: nuevo });
  };
  const opcionesRol = permitidos.map((p) => (
    <option key={p.id} value={p.id}>
      {nombreDe(p, lado)}
    </option>
  ));
  const cambiarFlecha = (i: number, valor: string) => {
    const flechas = [...ajuste.flechas];
    flechas[i] = valor === '' ? null : valor;
    if (flechas[i] !== null && flechas[1 - i] === flechas[i]) flechas[1 - i] = null; // no se pueden repetir
    onCambiar({ ...ajuste, flechas });
  };

  return (
    <div className="editor-puesto">
      <div className="editor-puesto-titulo">Instrucciones del puesto ({slot.posicion})</div>
      <div className="controles">
        <label>
          Rol
          <select value={rol1} onChange={(e) => cambiarRol1(e.target.value)}>
            {opcionesRol}
          </select>
        </label>
      </div>
      {jugador && conocimiento !== null && (
        <div className="conocimiento">
          <div className="conocimiento-titulo">
            Conocimiento de {jugador.nombre} en este puesto: <b>{Math.round(conocimiento)}%</b> · rinde al{' '}
            <b>{Math.round(factorPuesto({ ...jugador, puesto }) * 100)}%</b>
          </div>
          <MapaConocimiento jugador={jugador} puesto={puesto} />
          <button type="button" onClick={onPracticar}>
            Practicar este puesto (+10)
          </button>
        </div>
      )}
      <div className="controles">
        {[0, 1].map((i) => (
          <label key={`flecha${i}`}>
            Movimiento {i + 1}
            <select value={ajuste.flechas[i] ?? ''} onChange={(e) => cambiarFlecha(i, e.target.value)}>
              <option value="">Ninguno</option>
              {FLECHAS.filter((f) => f.id !== ajuste.flechas[1 - i]).map((f) => (
                <option key={f.id} value={f.id}>
                  {f.simbolo} {f.etiqueta}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <PanelBarras
        key={`${slot.x}-${slot.y}-${rolPrincipal}`}
        rolId={rolPrincipal}
        datos={(jugador ?? {}) as unknown as Record<string, number>}
        barras={ajuste.barras ?? {}}
        onCambio={(b) => {
          const sig = { ...ajuste };
          if (Object.keys(b).length === 0) delete sig.barras;
          else sig.barras = b;
          onCambiar(sig);
        }}
      />
    </div>
  );
}
