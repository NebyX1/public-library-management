import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@fluentui/react-components';
import { catalogService } from '../../services/catalogService';
import { LoadingState } from '../../components/ui/LoadingState';
import { ErrorState } from '../../components/ui/ErrorState';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { LibraryMap } from '../../components/maps/LibraryMap';
import { BookGrid } from '../../components/catalog/BookGrid';
import type { Location } from '../../types';
import { accentCycle, libraryAccents } from '../../styles/theme';

export function BookDetailPage() {
  const id = Number(useParams().id);
  const detailQuery = useQuery({
    queryKey: ['book-detail', id],
    queryFn: () => catalogService.book(id),
    enabled: Number.isFinite(id),
  });

  if (detailQuery.isLoading) return <LoadingState label="Cargando detalle del libro" />;
  if (detailQuery.isError || !detailQuery.data) {
    return <ErrorState title="No encontramos este libro" />;
  }

  const { book, related_books } = detailQuery.data;
  const locations = Array.from(
    new Map(
      (book.copies ?? [])
        .map((copy) => copy.location)
        .filter(Boolean)
        .map((location) => [(location as Location).id, location as Location])
    ).values()
  );
  const accent = accentCycle[book.id % accentCycle.length];

  return (
    <section className="section">
      <div className="container">
        <div className="detail-layout">
          <div
            className="detail-cover"
            style={{
              ['--cover-accent' as string]: accent,
              ['--cover-accent-soft' as string]: `${accent}33`,
            }}
          >
            <span
              className="detail-cover__meta"
              style={{ color: accent }}
            >
              {book.category_name ?? 'Catálogo'}
            </span>
            <h1 className="detail-cover__title">{book.title}</h1>
          </div>

          <div className="detail-content">
            <div className="badge-row">
              <StatusBadge status={book.is_available ? 'disponible' : 'no_disponible'} />
              {book.category_name ? (
                <span className="badge badge--soft">{book.category_name}</span>
              ) : null}
              {book.year ? (
                <span className="badge badge--soft">Año {book.year}</span>
              ) : null}
            </div>

            <h1>{book.title}</h1>
            <p className="detail-content__meta">
              <strong>{book.author || 'Autor no registrado'}</strong>
              {book.publisher_name ? ` · ${book.publisher_name}` : ''}
              {book.year ? ` · ${book.year}` : ''}
            </p>

            <p className="detail-content__desc">
              {book.description ?? 'Este libro forma parte del catálogo público de la biblioteca.'}
            </p>

            <div className="detail-actions">
              <Button
                as="a"
                href={`/prestamos?book=${book.id}`}
                appearance="primary"
                style={{
                  borderRadius: 0,
                  background: libraryAccents.lime,
                  color: libraryAccents.ink,
                  border: `1px solid ${libraryAccents.lime}`,
                }}
              >
                Solicitar préstamo
              </Button>
              <Button
                as="a"
                href={`/prestamos?book=${book.id}&reserve=true`}
                appearance="subtle"
                style={{ borderRadius: 0, border: '1px solid var(--bk-hairline-strong)' }}
              >
                Reservar
              </Button>
              <Button
                as="a"
                href="/catalogo"
                appearance="subtle"
                style={{ borderRadius: 0, border: '1px solid var(--bk-hairline-strong)' }}
              >
                ← Volver al catálogo
              </Button>
            </div>

            <section className="detail-bibliographic">
              <h2>Datos bibliográficos</h2>
              <dl>
                <dt>ISBN</dt>
                <dd>{book.isbn ?? 'No registrado'}</dd>
                <dt>Editorial</dt>
                <dd>{book.publisher_name ?? 'No registrada'}</dd>
                <dt>Idioma</dt>
                <dd>{book.language ?? 'Español'}</dd>
                <dt>Ejemplares</dt>
                <dd>{book.available_copies} disponibles de {book.total_copies}</dd>
              </dl>
            </section>
          </div>
        </div>

        <div style={{ marginTop: 64 }}>
          <SectionHeader
            kicker="Ejemplares"
            accent="orange"
            title="Disponibilidad por ejemplar"
            description="Consultá dónde está disponible cada copia física del libro."
          />
          <div className="copy-list">
            {(book.copies ?? []).map((copy) => (
              <div className="copy-item" key={copy.id}>
                <div>
                  <div className="copy-item__code">{copy.inventory_code}</div>
                  <div className="copy-item__meta">
                    {copy.location?.name ?? 'Ubicación a confirmar'}
                    {copy.room ? ` · ${copy.room}` : ''}
                    {copy.shelf ? ` · ${copy.shelf}` : ''}
                  </div>
                </div>
                <StatusBadge status={copy.availability_status} />
              </div>
            ))}
            {(book.copies ?? []).length === 0 ? (
              <div className="copy-item" style={{ color: 'var(--bk-text-3)' }}>
                <em>No hay ejemplares registrados para este libro.</em>
              </div>
            ) : null}
          </div>
        </div>

        {locations.length > 0 ? (
          <div style={{ marginTop: 40 }}>
            <LibraryMap locations={locations} />
          </div>
        ) : null}

        {related_books.length > 0 ? (
          <div style={{ marginTop: 72 }}>
            <SectionHeader
              kicker="También te puede interesar"
              accent="cyan"
              title="Libros relacionados"
            />
            <BookGrid books={related_books} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
