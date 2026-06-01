import type { Location } from '../../types';

export function LocationCard({ location }: { location: Location }) {
  return (
    <article className="location-card" id={`ubicacion-${location.id}`}>
      <h3>{location.name}</h3>
      <p>{location.description ?? 'Espacio de atención y consulta de la biblioteca pública.'}</p>
      <p><strong>Dirección:</strong> {location.address ?? 'A confirmar'}</p>
      <p><strong>Horario:</strong> {location.hours ?? 'A confirmar'}</p>
      <p><strong>Ejemplares disponibles:</strong> {location.available_copies_count ?? 0}</p>
    </article>
  );
}