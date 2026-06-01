import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@fluentui/react-components';
import { catalogService } from '../../services/catalogService';
import { LoadingState } from '../../components/ui/LoadingState';
import { ErrorState } from '../../components/ui/ErrorState';
import { AvailabilityBadge } from '../../components/ui/AvailabilityBadge';
import { LibraryMap } from '../../components/maps/LibraryMap';
import { BookGrid } from '../../components/catalog/BookGrid';
import type { Location } from '../../types';

export function BookDetailPage() {
  const id = Number(useParams().id);
  const detailQuery = useQuery({ queryKey: ['book-detail', id], queryFn: () => catalogService.book(id), enabled: Number.isFinite(id) });

  if (detailQuery.isLoading) return <LoadingState label="Cargando detalle del libro" />;
  if (detailQuery.isError || !detailQuery.data) return <ErrorState title="No encontramos este libro" />;

  const { book, related_books } = detailQuery.data;
  const locations = Array.from(new Map((book.copies ?? []).map((copy) => copy.location).filter(Boolean).map((location) => [(location as Location).id, location as Location])).values());

  return (
    <section className="section">
      <div className="container">
        <div className="detail-layout">
          <div className="detail-cover"><h1>{book.title}</h1></div>
          <div>
            <div className="badge-row"><AvailabilityBadge status={book.is_available ? 'disponible' : 'no_disponible'} /></div>
            <h1 style={{ marginTop: 14, color: '#173f36' }}>{book.title}</h1>
            <p style={{ color: '#66706c', margin: '8px 0 18px' }}>{book.author} · {book.category_name ?? 'Sin categoría'} · {book.year ?? 'Año no registrado'}</p>
            <p>{book.description ?? 'Este libro forma parte del catálogo público de la biblioteca.'}</p>
            <div className="badge-row" style={{ marginTop: 18 }}>
              <Button as="a" href={`/prestamos?book=${book.id}`} appearance="primary">Solicitar préstamo</Button>
              <Button as="a" href={`/prestamos?book=${book.id}&reserve=true`} appearance="secondary">Reservar</Button>
            </div>
            <div className="panel-card" style={{ marginTop: 24 }}>
              <h2>Datos bibliográficos</h2>
              <p><strong>ISBN:</strong> {book.isbn ?? 'No registrado'}</p>
              <p><strong>Editorial:</strong> {book.publisher_name ?? 'No registrada'}</p>
              <p><strong>Idioma:</strong> {book.language ?? 'Español'}</p>
              <p><strong>Ejemplares:</strong> {book.available_copies} disponibles de {book.total_copies}</p>
            </div>
          </div>
        </div>
        <div className="section-heading" style={{ marginTop: 42 }}><div><h2>Ejemplares y ubicación</h2><p>Consultá dónde está disponible cada copia física.</p></div></div>
        <div className="copy-list">
          {(book.copies ?? []).map((copy) => (
            <div className="copy-item" key={copy.id}>
              <div>
                <strong>{copy.inventory_code}</strong>
                <p>{copy.location?.name ?? 'Ubicación a confirmar'} · {copy.room ?? ''} {copy.shelf ?? ''}</p>
              </div>
              <AvailabilityBadge status={copy.availability_status} />
            </div>
          ))}
        </div>
        <div style={{ marginTop: 24 }}><LibraryMap locations={locations} /></div>
        {related_books.length > 0 ? <section className="section--compact"><div className="section-heading"><div><h2>Libros relacionados</h2></div></div><BookGrid books={related_books} /></section> : null}
      </div>
    </section>
  );
}