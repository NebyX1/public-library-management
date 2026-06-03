import type { ReactNode } from 'react';
import { libraryAccents } from '../../styles/theme';

type Accent = keyof typeof libraryAccents;

interface EventCardProps {
  title: string;
  date?: string;
  time?: string;
  description?: string;
  location?: string;
  audience?: string;
  status?: 'proximo' | 'finalizado' | string;
  accent?: Accent | string;
  cta?: ReactNode;
}

const accentVar = (accent?: Accent | string) => {
  if (!accent) return libraryAccents.magenta;
  if (accent in libraryAccents) {
    return libraryAccents[accent as Accent];
  }
  return accent;
};

const audienceLabel: Record<string, string> = {
  ninos: 'Niños',
  jovenes: 'Jóvenes',
  adultos: 'Adultos',
  adultos_mayores: 'Adultos mayores',
  todos: 'Público general',
};

export function EventCard({
  title,
  date,
  time,
  description,
  location,
  audience,
  status,
  accent = 'magenta',
  cta,
}: EventCardProps) {
  const color = accentVar(accent);
  return (
    <article
      className="event-card"
      style={{ ['--card-accent' as string]: color }}
    >
      <span className="event-card__date">
        {[date, time ? `${time} h` : null].filter(Boolean).join(' · ')}
      </span>
      <h3 className="event-card__title">{title}</h3>
      {description ? <p className="event-card__desc">{description}</p> : null}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          alignItems: 'center',
        }}
      >
        {status ? (
          <span
            className={`badge ${
              status === 'proximo' ? 'badge--magenta' : 'badge--warning'
            }`}
          >
            {status === 'proximo' ? 'Próxima' : 'Finalizada'}
          </span>
        ) : null}
        {audience ? (
          <span className="badge badge--soft">{audienceLabel[audience] ?? audience}</span>
        ) : null}
        {location ? (
          <span className="badge badge--soft">{location}</span>
        ) : null}
      </div>
      {cta ? <div style={{ marginTop: 4 }}>{cta}</div> : null}
    </article>
  );
}
