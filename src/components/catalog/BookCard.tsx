import { Link } from 'react-router-dom';
import { Button } from '@fluentui/react-components';
import type { Book } from '../../types';
import { StatusBadge } from '../ui/StatusBadge';
import { libraryAccents, accentCycle } from '../../styles/theme';

interface BookCardProps {
  book: Book;
}

const accentFor = (seed: number) => accentCycle[seed % accentCycle.length];

export function BookCard({ book }: BookCardProps) {
  const accent = accentFor(book.id);
  const c1 = `${accent}1a`;
  return (
    <article
      className="book-card"
      style={{
        ['--card-accent' as string]: accent,
        ['--cover-accent' as string]: accent,
        ['--cover-accent-soft' as string]: c1,
      }}
    >
      <Link
        to={`/catalogo/${book.id}`}
        className="book-card__cover"
        aria-label={`Ver detalle de ${book.title}`}
        style={{ ['--cover-meta' as string]: accent }}
      >
        <span className="book-card__cover-meta">
          {book.category_name ?? book.genre ?? 'Catálogo'}
        </span>
        <span className="book-card__cover-title">{book.title}</span>
      </Link>
      <div className="book-card__body">
        <h3 className="book-card__title">
          <Link to={`/catalogo/${book.id}`}>{book.title}</Link>
        </h3>
        <p className="book-card__meta">
          {book.author || 'Autor no registrado'}
          {book.year ? ` · ${book.year}` : ''}
        </p>
        <div className="badge-row">
          <StatusBadge status={book.is_available ? 'disponible' : 'no_disponible'} />
          <span
            style={{
              fontFamily: 'var(--bk-font-mono)',
              fontSize: 11,
              letterSpacing: '0.08em',
              color: 'var(--bk-text-3)',
            }}
          >
            {book.available_copies} / {book.total_copies} disponibles
          </span>
        </div>
        <div className="book-card__actions">
          <Button
            as="a"
            href={`/catalogo/${book.id}`}
            appearance="subtle"
            size="small"
            style={{ borderRadius: 0, border: '1px solid var(--bk-hairline-strong)' }}
          >
            Ver detalle
          </Button>
          {book.is_available ? (
            <Button
              as="a"
              href={`/prestamos?book=${book.id}`}
              appearance="primary"
              size="small"
              style={{
                borderRadius: 0,
                background: libraryAccents.lime,
                color: libraryAccents.ink,
                border: `1px solid ${libraryAccents.lime}`,
              }}
            >
              Solicitar préstamo
            </Button>
          ) : (
            <Button
              as="a"
              href={`/prestamos?book=${book.id}&reserve=true`}
              size="small"
              style={{ borderRadius: 0, border: '1px solid var(--bk-hairline-strong)' }}
            >
              Reservar
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
