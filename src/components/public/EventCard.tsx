import { Link } from 'react-router-dom';
import { Button } from '@fluentui/react-components';
import type { CulturalEvent } from '../../types';
import { formatDate, formatTime } from '../../lib/format';
import { StatusBadge } from '../ui/StatusBadge';
import { accentCycle } from '../../styles/theme';

export function EventCard({ event }: { event: CulturalEvent }) {
  const accent = accentCycle[event.id % accentCycle.length];
  return (
    <article
      className="event-card"
      style={{ ['--card-accent' as string]: accent }}
    >
      <span className="event-card__date">
        {formatDate(event.date)}
        {event.time ? ` · ${formatTime(event.time)} h` : ''}
      </span>
      <h3 className="event-card__title">
        <Link to={`/actividades/${event.id}`}>{event.title}</Link>
      </h3>
      <p className="event-card__desc">{event.description}</p>
      <div className="badge-row">
        <StatusBadge status={event.status ?? 'proximo'} />
        {event.location?.name ? (
          <span className="badge badge--soft">{event.location.name}</span>
        ) : null}
      </div>
      <Button
        as="a"
        href={`/actividades/${event.id}`}
        appearance="subtle"
        size="small"
        style={{
          marginTop: 8,
          borderRadius: 0,
          border: '1px solid var(--bk-hairline-strong)',
          alignSelf: 'flex-start',
        }}
      >
        Ver actividad →
      </Button>
    </article>
  );
}
