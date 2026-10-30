import { useState } from 'react';
import {
  CLUB_POR_DEFECTO,
  FORMAS_ESCUDO,
  PATRONES_CAMISETA,
  PATRONES_ESCUDO,
  SIMBOLOS_ESCUDO,
} from '../club';
import type { ConfigCamiseta, ConfigClub, ConfigEscudo } from '../club';
import { Camiseta } from './Camiseta';
import { Escudo } from './Escudo';

interface PropsSelector<T extends string> {
  etiqueta: string;
  valor: T;
  opciones: { valor: T; etiqueta: string }[];
  onChange: (v: T) => void;
}

function Selector<T extends string>({ etiqueta, valor, opciones, onChange }: PropsSelector<T>) {
  return (
    <label>
      {etiqueta}
      <select value={valor} onChange={(e) => onChange(e.target.value as T)}>
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.etiqueta}
          </option>
        ))}
      </select>
    </label>
  );
}

function CampoColor({
  etiqueta,
  valor,
  onChange,
}: {
  etiqueta: string;
  valor: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="campo-color">
      {etiqueta}
      <input type="color" value={valor} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

interface Props {
  club: ConfigClub;
  onCambiar: (club: ConfigClub) => void;
}

export function PantallaClub({ club, onCambiar }: Props) {
  const [kit, setKit] = useState<'titular' | 'alternativa'>('titular');

  const camiseta = kit === 'titular' ? club.camisetaTitular : club.camisetaAlternativa;

  function actualizarEscudo(parcial: Partial<ConfigEscudo>) {
    onCambiar({ ...club, escudo: { ...club.escudo, ...parcial } });
  }

  function actualizarCamiseta(parcial: Partial<ConfigCamiseta>) {
    const nueva = { ...camiseta, ...parcial };
    if (kit === 'titular') onCambiar({ ...club, camisetaTitular: nueva });
    else onCambiar({ ...club, camisetaAlternativa: nueva });
  }

  return (
    <main className="club-grid">
      <section className="panel">
        <h2>Identidad</h2>
        <div className="controles">
          <label>
            Nombre del club
            <input
              type="text"
              value={club.nombre}
              maxLength={24}
              onChange={(e) => onCambiar({ ...club, nombre: e.target.value })}
            />
          </label>
          <label>
            Abreviatura
            <input
              type="text"
              value={club.abreviatura}
              maxLength={3}
              onChange={(e) => onCambiar({ ...club, abreviatura: e.target.value.toUpperCase() })}
            />
          </label>
          <CampoColor
            etiqueta="Color de la interfaz"
            valor={club.colorInterfaz}
            onChange={(v) => onCambiar({ ...club, colorInterfaz: v })}
          />
        </div>
        <div className="club-vista-previa">
          <Escudo escudo={club.escudo} nombre={club.nombre} tamano={120} />
          <Camiseta camiseta={club.camisetaTitular} escudo={club.escudo} nombre={club.nombre} tamano={140} />
          <Camiseta camiseta={club.camisetaAlternativa} escudo={club.escudo} nombre={club.nombre} tamano={140} />
        </div>
        <button type="button" onClick={() => onCambiar(CLUB_POR_DEFECTO)}>
          Restablecer diseño
        </button>
      </section>

      <section className="panel">
        <h2>Escudo</h2>
        <div className="club-vista-grande">
          <Escudo escudo={club.escudo} nombre={club.nombre} tamano={200} />
        </div>
        <div className="controles">
          <Selector
            etiqueta="Forma"
            valor={club.escudo.forma}
            opciones={FORMAS_ESCUDO}
            onChange={(v) => actualizarEscudo({ forma: v })}
          />
          <Selector
            etiqueta="Patrón"
            valor={club.escudo.patron}
            opciones={PATRONES_ESCUDO}
            onChange={(v) => actualizarEscudo({ patron: v })}
          />
          <Selector
            etiqueta="Símbolo"
            valor={club.escudo.simbolo}
            opciones={SIMBOLOS_ESCUDO}
            onChange={(v) => actualizarEscudo({ simbolo: v })}
          />
        </div>
        <div className="controles">
          <CampoColor
            etiqueta="Principal"
            valor={club.escudo.colorPrincipal}
            onChange={(v) => actualizarEscudo({ colorPrincipal: v })}
          />
          <CampoColor
            etiqueta="Secundario"
            valor={club.escudo.colorSecundario}
            onChange={(v) => actualizarEscudo({ colorSecundario: v })}
          />
          <CampoColor
            etiqueta="Símbolo"
            valor={club.escudo.colorSimbolo}
            onChange={(v) => actualizarEscudo({ colorSimbolo: v })}
          />
          <CampoColor
            etiqueta="Borde"
            valor={club.escudo.colorBorde}
            onChange={(v) => actualizarEscudo({ colorBorde: v })}
          />
        </div>
      </section>

      <section className="panel">
        <h2>Camiseta</h2>
        <div className="pestanas">
          <button
            type="button"
            className={`pestana ${kit === 'titular' ? 'pestana-activa' : ''}`}
            onClick={() => setKit('titular')}
          >
            Titular
          </button>
          <button
            type="button"
            className={`pestana ${kit === 'alternativa' ? 'pestana-activa' : ''}`}
            onClick={() => setKit('alternativa')}
          >
            Alternativa
          </button>
        </div>
        <div className="club-vista-grande">
          <Camiseta camiseta={camiseta} escudo={club.escudo} nombre={club.nombre} tamano={220} />
        </div>
        <div className="controles">
          <Selector
            etiqueta="Diseño"
            valor={camiseta.patron}
            opciones={PATRONES_CAMISETA}
            onChange={(v) => actualizarCamiseta({ patron: v })}
          />
          <label className="casilla">
            <input
              type="checkbox"
              checked={camiseta.mostrarEscudo}
              onChange={(e) => actualizarCamiseta({ mostrarEscudo: e.target.checked })}
            />
            Mostrar escudo en el pecho
          </label>
        </div>
        <div className="controles">
          <CampoColor
            etiqueta="Cuerpo"
            valor={camiseta.colorPrincipal}
            onChange={(v) => actualizarCamiseta({ colorPrincipal: v })}
          />
          <CampoColor
            etiqueta="Detalles"
            valor={camiseta.colorSecundario}
            onChange={(v) => actualizarCamiseta({ colorSecundario: v })}
          />
          <CampoColor
            etiqueta="Mangas"
            valor={camiseta.colorMangas}
            onChange={(v) => actualizarCamiseta({ colorMangas: v })}
          />
          <CampoColor
            etiqueta="Cuello"
            valor={camiseta.colorCuello}
            onChange={(v) => actualizarCamiseta({ colorCuello: v })}
          />
        </div>
      </section>
    </main>
  );
}
