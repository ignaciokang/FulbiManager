export type Seccion = 'tacticas' | 'club';

const SECCIONES: { id: Seccion | null; nombre: string }[] = [
  { id: 'tacticas', nombre: 'Tácticas' },
  { id: 'club', nombre: 'Club' },
  { id: null, nombre: 'Plantel' },
  { id: null, nombre: 'Entrenamiento' },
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
