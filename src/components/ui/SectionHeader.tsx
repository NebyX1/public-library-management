import type { ReactNode } from 'react';
import { libraryAccents } from '../../styles/theme';

type Accent = keyof typeof libraryAccents;

interface SectionHeaderProps {
  kicker?: string;
  title: ReactNode;
  description?: ReactNode;
  accent?: Accent | string;
  action?: ReactNode;
  align?: 'left' | 'split';
  as?: 'h1' | 'h2';
}

const accentVar = (accent?: Accent | string) => {
  if (!accent) return libraryAccents.lime;
  if (accent in libraryAccents) {
    return libraryAccents[accent as Accent];
  }
  return accent;
};

export function SectionHeader({
  kicker,
  title,
  description,
  accent,
  action,
  as: Heading = 'h2',
}: SectionHeaderProps) {
  const accentColor = accentVar(accent);
  return (
    <header className="section-heading">
      <div className="section-heading__text">
        {kicker ? (
          <span
            className="section-heading__kicker"
            style={{ color: accentColor }}
          >
            <span
              aria-hidden
              style={{
                display: 'inline-block',
                width: 24,
                height: 1,
                background: accentColor,
              }}
            />
            {kicker}
          </span>
        ) : null}
        <Heading style={{ margin: 0 }}>{title}</Heading>
        {description ? <p style={{ margin: 0 }}>{description}</p> : null}
      </div>
      {action ? <div>{action}</div> : null}
    </header>
  );
}
