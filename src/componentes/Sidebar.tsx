export type Seccion = 'tacticas' | 'plantilla' | 'editar' | 'parada' | 'capitanes' | 'motor' | 'club' | 'estadio' | 'caras' | 'cuerpos' | 'entrenamiento' | 'badges';

const SECCIONES: { id: Seccion | null; nombre: string }[] = [
  { id: 'tacticas', nombre: 'Tácticas' },
  { id: 'plantilla', nombre: 'Plantilla' },
  { id: 'editar', nombre: 'Editar jugador' },
  { id: 'parada', nombre: 'Pelota parada' },
  { id: 'capitanes', nombre: 'Capitanía' },
  { id: 'motor', nombre: 'Partido' },
  { id: 'club', nombre: 'Club' },
  { id: 'estadio', nombre: 'Estadio' },
  { id: 'caras', nombre: 'Caras (prueba)' },
  { id: 'cuerpos', nombre: 'Cuerpos (prueba)' },
  { id: 'entrenamiento', nombre: 'Entrenamiento' },
  { id: 'badges', nombre: 'Badges' },
  { id: null, nombre: 'Mercado' },
  { id: null, nombre: 'Liga' },
];

interface Props {
  seccion: Seccion;
  onCambiar: (s: Seccion) => void;
}

export function Sidebar({ seccion, onCambiar }: Props) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">FulbiManager</div>
      <nav className="sidebar-nav">
        {SECCIONES.map((s) => {
          const id = s.id;
          const habilitada = id !== null;
          const activa = id !== null && id === seccion;
          return (
            <button
              key={s.nombre}
              type="button"
              className={`sidebar-item ${activa ? 'sidebar-item-activo' : ''}`}
              disabled={!habilitada}
              title={habilitada ? undefined : 'Próximamente'}
              onClick={() => {
                if (id !== null) onCambiar(id);
              }}
            >
              {s.nombre}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
