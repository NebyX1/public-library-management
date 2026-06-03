import type { ReactNode } from 'react';
import { EmptyState } from '../ui/EmptyState';

export interface DataColumn<T> {
  key: string;
  header: string;
  render: (item: T) => ReactNode;
}

interface DataTableProps<T> {
  items: T[];
  columns: DataColumn<T>[];
  getRowKey: (item: T) => string | number;
  emptyTitle?: string;
}

export function DataTable<T>({ items, columns, getRowKey, emptyTitle = 'No hay registros para mostrar' }: DataTableProps<T>) {
  if (items.length === 0) {
    return <EmptyState title={emptyTitle} description="Probá ajustar los filtros o crear un nuevo registro." />;
  }

  return (
    <div className="data-table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => <th key={column.key}>{column.header}</th>)}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={getRowKey(item)}>
              {columns.map((column) => <td key={column.key}>{column.render(item)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
