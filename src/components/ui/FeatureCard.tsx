import type { ReactNode } from 'react';
import { libraryAccents } from '../../styles/theme';

type Accent = keyof typeof libraryAccents;

interface FeatureCardProps {
  title: string;
  description?: ReactNode;
  index?: string;
  accent?: Accent | string;
  cta?: ReactNode;
  className?: string;
}

const accentVar = (accent?: Accent | string) => {
  if (!accent) return libraryAccents.lime;
  if (accent in libraryAccents) {
    return libraryAccents[accent as Accent];
  }
  return accent;
};

/**
 * Card editorial usada en grillas de servicios, accesos rápidos y
 * prestaciones. Mantiene una composición sobria con detalles
 * geométricos (líneas y cuadrado cromático superior).
 */
export function FeatureCard({
  title,
  description,
  index,
  accent = 'lime',
  cta,
  className = '',
}: FeatureCardProps) {
  const color = accentVar(accent);
  return (
    <article
      className={`feature-card ${className}`}
      style={{ ['--card-accent' as string]: color }}
    >
      {index ? <span className="service-card__icon">{index}</span> : null}
      <h3 className="feature-card__title">{title}</h3>
      {description ? <p className="feature-card__text">{description}</p> : null}
      {cta ? <div>{cta}</div> : null}
    </article>
  );
}
