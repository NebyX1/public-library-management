import type { Location } from '../../types';
import { libraryAccents } from '../../styles/theme';

export function LocationCard({ location }: { location: Location }) {
  return (
    <article
      className="location-card"
      id={`ubicacion-${location.id}`}
      style={{ ['--card-accent' as string]: libraryAccents.orange }}
    >
      <h3>{location.name}</h3>
      {location.description ? <p>{location.description}</p> : null}
      <p>
        <strong>Dirección</strong>
        {location.address ?? 'A confirmar'}
      </p>
      <p>
        <strong>Horario</strong>
        {location.hours ?? 'A confirmar'}
      </p>
      <p>
        <strong>Ejemplares</strong>
        {location.available_copies_count ?? 0} disponibles
      </p>
    </article>
  );
}
