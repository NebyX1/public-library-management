import type { ReactNode } from 'react';
import { libraryAccents } from '../../styles/theme';

type Accent = keyof typeof libraryAccents;

interface AdminStatsCardProps {
  label: string;
  value: number | string;
  hint?: string;
  accent?: Accent | string;
  icon?: ReactNode;
}

const accentVar = (accent?: Accent | string) => {
  if (!accent) return libraryAccents.lime;
  if (accent in libraryAccents) {
    return libraryAccents[accent as Accent];
  }
  return accent;
};

export function AdminStatsCard({
  label,
  value,
  hint,
  accent = 'lime',
  icon,
}: AdminStatsCardProps) {
  const color = accentVar(accent);
  return (
    <article
      className="stat-card"
      style={{ ['--stat-accent' as string]: color }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <span className="stat-card__label">{label}</span>
        {icon ? (
          <span
            style={{
              color,
              display: 'inline-flex',
              fontSize: 16,
            }}
            aria-hidden
          >
            {icon}
          </span>
        ) : null}
      </div>
      <span className="stat-card__value">{value}</span>
      {hint ? <span className="stat-card__hint">{hint}</span> : null}
    </article>
  );
}
