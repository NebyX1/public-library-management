import type { ReactNode } from 'react';
import { libraryAccents } from '../../styles/theme';

type Accent = keyof typeof libraryAccents;

interface AdminPageHeaderProps {
  kicker?: string;
  title: string;
  description?: ReactNode;
  accent?: Accent | string;
  action?: ReactNode;
}

const accentVar = (accent?: Accent | string) => {
  if (!accent) return libraryAccents.lime;
  if (accent in libraryAccents) {
    return libraryAccents[accent as Accent];
  }
  return accent;
};

export function AdminPageHeader({
  kicker,
  title,
  description,
  accent = 'lime',
  action,
}: AdminPageHeaderProps) {
  const color = accentVar(accent);
  return (
    <header className="admin-page-header">
      <div>
        {kicker ? (
          <span
            className="section-heading__kicker"
            style={{ color }}
          >
            {kicker}
          </span>
        ) : null}
        <h1 style={{ marginTop: 4 }}>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {action ? <div>{action}</div> : null}
    </header>
  );
}
