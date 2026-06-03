import type { ReactNode } from 'react';
import { libraryAccents } from '../../styles/theme';

type Accent = keyof typeof libraryAccents;

interface AdminFormCardProps {
  title?: string;
  children: ReactNode;
  accent?: Accent | string;
  asForm?: boolean;
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
  actions?: ReactNode;
  formColumns?: 1 | 2;
}

const accentVar = (accent?: Accent | string) => {
  if (!accent) return libraryAccents.lime;
  if (accent in libraryAccents) {
    return libraryAccents[accent as Accent];
  }
  return accent;
};

export function AdminFormCard({
  title,
  children,
  accent = 'lime',
  asForm = true,
  onSubmit,
  actions,
  formColumns = 2,
}: AdminFormCardProps) {
  const inner = (
    <>
      {title ? <h2 style={{ margin: 0 }}>{title}</h2> : null}
      <div className={formColumns === 2 ? 'form-grid' : undefined}>{children}</div>
      {actions ? <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{actions}</div> : null}
    </>
  );
  return (
    <section
      className="form-card"
      style={{ position: 'relative' }}
    >
      {asForm ? (
        <form
          onSubmit={onSubmit}
          style={{ display: 'grid', gap: 16 }}
        >
          {inner}
        </form>
      ) : (
        inner
      )}
      <span
        aria-hidden
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 8,
          height: 8,
          background: accentVar(accent),
        }}
      />
    </section>
  );
}
