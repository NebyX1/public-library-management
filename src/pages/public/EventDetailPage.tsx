import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AvailabilityBadge } from '../../components/ui/AvailabilityBadge';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { formatDate, formatTime } from '../../lib/format';
import { catalogService } from '../../services/catalogService';

export function EventDetailPage() {
  const id = Number(useParams().id);
  const eventQuery = useQuery({ queryKey: ['event', id], queryFn: () => catalogService.event(id), enabled: Number.isFinite(id) });
  if (eventQuery.isLoading) return <LoadingState />;
  if (eventQuery.isError || !eventQuery.data) return <ErrorState title="Actividad no encontrada" />;
  const event = eventQuery.data;
  return (
    <section className="section">
      <div className="container panel-card">
        <AvailabilityBadge status={event.status ?? 'proximo'} />
        <h1 style={{ marginTop: 16, color: '#173f36' }}>{event.title}</h1>
        <p style={{ color: '#66706c', margin: '8px 0 20px' }}>{formatDate(event.date)} {event.time ? `· ${formatTime(event.time)} h` : ''} · {event.location?.name ?? 'Casa de la Cultura'}</p>
        <p>{event.description}</p>
        <p style={{ marginTop: 16 }}><strong>Cupos:</strong> {event.capacity ?? 'Sin cupo definido'} · <strong>Inscripción:</strong> {event.requires_registration ? 'Requiere inscripción' : 'No requiere inscripción previa'}</p>
      </div>
    </section>
  );
}