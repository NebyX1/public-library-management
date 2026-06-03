import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { formatDate, formatTime } from '../../lib/format';
import { catalogService } from '../../services/catalogService';
import { accentCycle } from '../../styles/theme';

export function EventDetailPage() {
  const id = Number(useParams().id);
  const eventQuery = useQuery({
    queryKey: ['event', id],
    queryFn: () => catalogService.event(id),
    enabled: Number.isFinite(id),
  });
  if (eventQuery.isLoading) return <LoadingState />;
  if (eventQuery.isError || !eventQuery.data) return <ErrorState title="Actividad no encontrada" />;
  const event = eventQuery.data;
  const accent = accentCycle[event.id % accentCycle.length];

  return (
    <section className="section">
      <div className="container">
        <SectionHeader
          kicker="Detalle de actividad"
          accent="magenta"
          as="h1"
          title={event.title}
          description={`${formatDate(event.date)}${event.time ? ` · ${formatTime(event.time)} h` : ''}${event.location?.name ? ` · ${event.location.name}` : ''}`}
        />

        <article
          className="card card--bordered"
          style={{ ['--card-accent' as string]: accent, marginTop: 32 }}
        >
          <div className="badge-row" style={{ marginBottom: 20 }}>
            <StatusBadge status={event.status ?? 'proximo'} />
            {event.location?.name ? (
              <span className="badge badge--soft">{event.location.name}</span>
            ) : null}
            {event.audience ? (
              <span className="badge badge--soft">Público: {event.audience}</span>
            ) : null}
          </div>
          <p
            style={{
              color: 'var(--bk-text-2)',
              fontSize: 16,
              lineHeight: 1.7,
              maxWidth: '64ch',
            }}
          >
            {event.description}
          </p>

          <dl
            style={{
              marginTop: 24,
              display: 'grid',
              gridTemplateColumns: '160px 1fr',
              gap: 10,
              fontSize: 14,
            }}
          >
            <dt
              style={{
                color: 'var(--bk-text-3)',
                fontFamily: 'var(--bk-font-mono)',
                fontSize: 11,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
              }}
            >
              Cupos
            </dt>
            <dd style={{ color: 'var(--bk-text)' }}>{event.capacity ?? 'Sin cupo definido'}</dd>
            <dt
              style={{
                color: 'var(--bk-text-3)',
                fontFamily: 'var(--bk-font-mono)',
                fontSize: 11,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
              }}
            >
              Inscripción
            </dt>
            <dd style={{ color: 'var(--bk-text)' }}>
              {event.requires_registration ? 'Requiere inscripción previa' : 'No requiere inscripción previa'}
            </dd>
          </dl>
        </article>
      </div>
    </section>
  );
}
