import { useEffect } from 'react';
import type { ConfigClub } from '../club';
import { Escudo } from './Escudo';

interface Props {
  club: ConfigClub;
  seccion: string;
}

export function BarraSuperior({ club, seccion }: Props) {
  useEffect(() => {
    document.documentElement.style.setProperty('--club', club.colorInterfaz);
  }, [club.colorInterfaz]);

  return (
    <header className="topbar">
      <div className="topbar-titulo">
        <Escudo escudo={club.escudo} nombre={club.nombre} tamano={30} />
        <span className="topbar-equipo">{club.nombre}</span>
        <span className="topbar-sep">/</span>
        <span>{seccion}</span>
      </div>
    </header>
  );
}
