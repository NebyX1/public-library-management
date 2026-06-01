import { Link } from 'react-router-dom';
import { Button } from '@fluentui/react-components';
import type { CulturalEvent } from '../../types';
import { formatDate, formatTime } from '../../lib/format';
import { AvailabilityBadge } from '../ui/AvailabilityBadge';

export function EventCard({ event }: { event: CulturalEvent }) {
  return (
    <article className="event-card">
      <div className="event-card__body">
        <div className="badge-row"><AvailabilityBadge status={event.status ?? 'proximo'} /></div>
        <h3 style={{ marginTop: 12 }}><Link to={`/actividades/${event.id}`}>{event.title}</Link></h3>
        <p className="event-card__meta">{formatDate(event.date)} {event.time ? `· ${formatTime(event.time)} h` : ''}</p>
        <p>{event.description}</p>
        <Button as="a" href={`/actividades/${event.id}`} appearance="secondary" size="small" style={{ marginTop: 14 }}>Ver actividad</Button>
      </div>
    </article>
  );
}