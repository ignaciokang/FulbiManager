import { NOMBRES_STATS, type Jugador, type NombreStat } from './tipos';

// Un badge suma (o resta) puntos a stats del jugador. Cada jugador puede tener varios, pero cada uno una sola vez.
// El bonus se suma a la stat base: un jugador de 95 con "Eléctrico" (+10) rinde como 105 (tope 120).
// Los modificadores sobre stats que el jugador no tiene (ej. remate en un arquero) se ignoran.
export interface Badge {
  id: string;
  nombre: string;
  descripcion: string;
  mods: Partial<Record<NombreStat, number>>;
  flag?: 'piernaCambiada' | 'ambasBandas'; // efectos que no son de stats (ver factorPierna en engine/espacial/evaluar.ts)
}

export const TOPE_STAT = 120;

export const BADGES: Badge[] = [
  { id: 'tresDedos', nombre: 'Especialista en tiro 3 dedos', descripcion: 'Pega de afuera con comba y precisión.', mods: { tiroLargo: 8, tecnica: 6 } },
  { id: 'firuletero', nombre: 'Firuletero', descripcion: 'Gambetea hasta a su sombra.', mods: { agilidad: 7, gambeta: 7 } },
  { id: 'optimistaGol', nombre: 'Optimista del gol', descripcion: 'Lo intenta de cabeza y de donde sea.', mods: { cabezazo: 7, remate: 7 } },
  { id: 'electrico', nombre: 'Eléctrico', descripcion: 'Una moto.', mods: { velocidad: 12 } },
  { id: 'pulmon', nombre: 'Pulmón', descripcion: 'No se cansa nunca.', mods: { resistencia: 14 } },
  { id: 'muralla', nombre: 'Muralla', descripcion: 'Por acá no se pasa.', mods: { marcaje: 8, barrida: 7 } },
  { id: 'cerebro', nombre: 'Cerebro', descripcion: 'Ve el pase antes que nadie.', mods: { paseCorto: 7, paseLargo: 7, inteligencia: 6 } },
  { id: 'garraCharrua', nombre: 'Garra charrúa', descripcion: 'Pelea todas, aunque sean perdidas.', mods: { garra: 10, fuerza: 5 } },
  { id: 'relojSuizo', nombre: 'Reloj suizo', descripcion: 'Siempre está donde tiene que estar.', mods: { posicionamiento: 8, anticipacion: 4 } },
  { id: 'iman', nombre: 'Imán', descripcion: 'La pelota se le pega al pie.', mods: { control: 10, tecnica: 4 } },
  { id: 'torre', nombre: 'Torre', descripcion: 'Gana todo lo que cae del cielo.', mods: { salto: 8, cabezazo: 6, fuerza: 4 } },
  { id: 'killer', nombre: 'Killer', descripcion: 'Aparece cuando el partido quema.', mods: { remate: 7, aura: 10 } },
  { id: 'toro', nombre: 'Toro', descripcion: 'Potencia pura.', mods: { fuerza: 10, garra: 5, agilidad: -4 } },
  { id: 'piernaCambiada', nombre: 'Pierna cambiada', descripcion: 'Rinde mejor por la banda contraria a su pierna hábil (zurdo por derecha, diestro por izquierda).', mods: {}, flag: 'piernaCambiada' },
  { id: 'ambasBandas', nombre: 'Ambas bandas', descripcion: 'Rinde igual por cualquier banda, sea cual sea su pierna hábil.', mods: {}, flag: 'ambasBandas' },
  // Arqueros
  { id: 'gato', nombre: 'Gato', descripcion: 'Reflejos y estirada de otro planeta.', mods: { reflejos: 8, atajada: 7 } },
  { id: 'atajaPenales', nombre: 'Atajapenales', descripcion: 'Los penales le tienen miedo.', mods: { atajapenales: 14 } },
  { id: 'duenoArea', nombre: 'Dueño del área', descripcion: 'Sale, corta y ordena.', mods: { corteCentros: 8, comando: 8 } },
];

export const buscarBadge = (id: string): Badge | undefined => BADGES.find((b) => b.id === id);

// Bonus total de un jugador por stat (solo las que realmente tiene).
export function bonusBadges(j: Pick<Jugador, NombreStat> & { badges?: string[] }): Partial<Record<NombreStat, number>> {
  const out: Partial<Record<NombreStat, number>> = {};
  for (const id of new Set(j.badges ?? [])) {
    const b = buscarBadge(id);
    if (!b) continue;
    for (const [s, v] of Object.entries(b.mods) as [NombreStat, number][]) {
      if (j[s] > 0) out[s] = (out[s] ?? 0) + v;
    }
  }
  return out;
}

// Copia del jugador con las stats efectivas (base + badges). Sin badges devuelve el mismo objeto.
export function aplicarBadges<T extends Pick<Jugador, NombreStat> & { badges?: string[] }>(j: T): T {
  if (!j.badges || j.badges.length === 0) return j;
  const bonus = bonusBadges(j);
  const c = { ...j };
  for (const s of NOMBRES_STATS) if (bonus[s]) c[s] = Math.min(TOPE_STAT, Math.max(1, j[s] + (bonus[s] as number))) as T[NombreStat];
  return c;
}
