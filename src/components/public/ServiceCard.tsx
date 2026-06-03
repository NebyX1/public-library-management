import { libraryAccents } from '../../styles/theme';

interface ServiceCardProps {
  title: string;
  text: string;
  index?: string;
  accent?: 'lime' | 'cyan' | 'magenta' | 'orange' | 'yellow';
}

export function ServiceCard({ title, text, index, accent = 'cyan' }: ServiceCardProps) {
  return (
    <article
      className="service-card"
      style={{ ['--card-accent' as string]: libraryAccents[accent] }}
    >
      <span className="service-card__icon">{index ?? '·'}</span>
      <h3 className="service-card__title">{title}</h3>
      <p className="service-card__text">{text}</p>
    </article>
  );
}
