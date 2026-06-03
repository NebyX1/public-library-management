import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@fluentui/react-components';
import { BookSearchFilters } from '../../components/catalog/BookSearchFilters';
import { BookGrid } from '../../components/catalog/BookGrid';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { catalogService } from '../../services/catalogService';

export function PublicCatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [category, setCategory] = useState(searchParams.get('category') ?? '');
  const [availability, setAvailability] = useState(searchParams.get('availability') ?? '');
  const [order, setOrder] = useState(searchParams.get('order') ?? 'title');
  const [page, setPage] = useState(Number(searchParams.get('page') ?? 1));
  const debouncedQuery = useDebouncedValue(query);

  useEffect(() => {
    const next: Record<string, string> = {};
    if (debouncedQuery) next.q = debouncedQuery;
    if (category) next.category = category;
    if (availability) next.availability = availability;
    if (order !== 'title') next.order = order;
    if (page > 1) next.page = String(page);
    setSearchParams(next, { replace: true });
  }, [debouncedQuery, category, availability, order, page, setSearchParams]);

  const booksQuery = useQuery({
    queryKey: ['catalog', debouncedQuery, category, availability, order, page],
    queryFn: () => catalogService.books({ q: debouncedQuery, category, availability: availability as 'available' | 'unavailable' | undefined, order, page, per_page: 12 }),
  });
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: catalogService.categories });
  const locationsQuery = useQuery({ queryKey: ['locations'], queryFn: catalogService.locations });

  const reset = () => { setQuery(''); setCategory(''); setAvailability(''); setOrder('title'); setPage(1); };

  return (
    <section className="section">
      <div className="container">
        <SectionHeader
          kicker="Catálogo público"
          accent="lime"
          as="h1"
          title="Explorá el catálogo de la biblioteca"
          description="Buscá por título, autor, ISBN, categoría o palabra clave. Filtrá por disponibilidad y ordená los resultados para encontrar rápido lo que necesitás."
        />

        <div className="catalog-layout">
          <BookSearchFilters
            query={query}
            category={category}
            availability={availability}
            order={order}
            categories={categoriesQuery.data ?? []}
            locations={locationsQuery.data ?? []}
            onQueryChange={(value) => { setQuery(value); setPage(1); }}
            onCategoryChange={(value) => { setCategory(value); setPage(1); }}
            onAvailabilityChange={(value) => { setAvailability(value); setPage(1); }}
            onOrderChange={(value) => { setOrder(value); setPage(1); }}
            onReset={reset}
          />
          <div>
            {booksQuery.isLoading ? (
              <LoadingState label="Buscando libros" />
            ) : booksQuery.isError ? (
              <ErrorState onRetry={() => booksQuery.refetch()} />
            ) : (
              <BookGrid books={booksQuery.data?.items ?? []} />
            )}

            {booksQuery.data && booksQuery.data.pages > 1 ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  marginTop: 32,
                  fontFamily: 'var(--bk-font-mono)',
                  fontSize: 11,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: 'var(--bk-text-3)',
                }}
              >
                <Button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  style={{ borderRadius: 0, border: '1px solid var(--bk-hairline-strong)' }}
                >
                  ← Anterior
                </Button>
                <span>Página {page} de {booksQuery.data.pages}</span>
                <Button
                  disabled={page >= booksQuery.data.pages}
                  onClick={() => setPage(page + 1)}
                  style={{ borderRadius: 0, border: '1px solid var(--bk-hairline-strong)' }}
                >
                  Siguiente →
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
