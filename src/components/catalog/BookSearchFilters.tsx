import { Button, Field, Input, Select } from '@fluentui/react-components';
import { SearchRegular } from '@fluentui/react-icons';
import type { Category, Location } from '../../types';

interface BookSearchFiltersProps {
  query: string;
  category: string;
  availability: string;
  order: string;
  categories: Category[];
  locations: Location[];
  onQueryChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onAvailabilityChange: (value: string) => void;
  onOrderChange: (value: string) => void;
  onReset: () => void;
}

export function BookSearchFilters(props: BookSearchFiltersProps) {
  return (
    <aside className="filters-panel" aria-label="Filtros del catálogo">
      <span className="filters-panel__title">Filtros</span>
      <Field label="Buscar">
        <Input
          contentBefore={<SearchRegular />}
          value={props.query}
          onChange={(_, data) => props.onQueryChange(data.value)}
          placeholder="Título, autor, ISBN"
        />
      </Field>
      <Field label="Categoría">
        <Select value={props.category} onChange={(_, data) => props.onCategoryChange(data.value)}>
          <option value="">Todas</option>
          {props.categories.map((category) => (
            <option key={category.id} value={category.slug}>{category.name}</option>
          ))}
        </Select>
      </Field>
      <Field label="Disponibilidad">
        <Select value={props.availability} onChange={(_, data) => props.onAvailabilityChange(data.value)}>
          <option value="">Todos</option>
          <option value="available">Disponibles</option>
          <option value="unavailable">No disponibles</option>
        </Select>
      </Field>
      <Field label="Ordenar por">
        <Select value={props.order} onChange={(_, data) => props.onOrderChange(data.value)}>
          <option value="title">Título</option>
          <option value="author">Autor</option>
          <option value="year">Año</option>
          <option value="newest">Novedades</option>
        </Select>
      </Field>
      <Button
        appearance="subtle"
        onClick={props.onReset}
        style={{ borderRadius: 0, border: '1px solid var(--bk-hairline-strong)' }}
      >
        Limpiar filtros
      </Button>
    </aside>
  );
}
