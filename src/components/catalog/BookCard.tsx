import { Link } from 'react-router-dom';
import { Button } from '@fluentui/react-components';
import type { Book } from '../../types';
import { AvailabilityBadge } from '../ui/AvailabilityBadge';

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  return (
    <article className="book-card">
      <Link to={`/catalogo/${book.id}`} className="book-card__cover" aria-label={`Ver detalle de ${book.title}`}>
        <strong>{book.title}</strong>
      </Link>
      <div className="book-card__body">
        <h3><Link to={`/catalogo/${book.id}`}>{book.title}</Link></h3>
        <p className="book-card__meta">{book.author || 'Autor no registrado'} · {book.category_name ?? book.genre ?? 'Sin categoría'}</p>
        <div className="badge-row">
          <AvailabilityBadge status={book.is_available ? 'disponible' : 'no_disponible'} />
          <span>{book.available_copies} de {book.total_copies} ejemplares</span>
        </div>
        <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button as="a" href={`/catalogo/${book.id}`} appearance="secondary" size="small">Ver detalle</Button>
          {book.is_available ? <Button as="a" href={`/prestamos?book=${book.id}`} appearance="primary" size="small">Solicitar préstamo</Button> : <Button as="a" href={`/prestamos?book=${book.id}&reserve=true`} size="small">Reservar</Button>}
        </div>
      </div>
    </article>
  );
}