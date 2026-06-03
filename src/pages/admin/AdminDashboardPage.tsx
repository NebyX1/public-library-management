import { useQuery } from '@tanstack/react-query';
import {
  BookRegular,
  BoxMultipleRegular,
  CheckmarkCircleRegular,
  ArrowSwapRegular,
  BookmarkRegular,
  WarningRegular,
  CalendarLtrRegular,
  PeopleRegular,
} from '@fluentui/react-icons';
import { dashboardService } from '../../services/adminService';
import { AdminStatsCard } from '../../components/ui/AdminStatsCard';
import { DataTable } from '../../components/admin/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { LoadingState } from '../../components/ui/LoadingState';
import { ErrorState } from '../../components/ui/ErrorState';
import { formatShortDate } from '../../lib/format';

const metricAccent: Record<string, { accent: 'lime' | 'cyan' | 'magenta' | 'orange' | 'yellow'; icon: React.ReactNode }> = {
  total_books: { accent: 'lime', icon: <BookRegular /> },
  total_copies: { accent: 'cyan', icon: <BoxMultipleRegular /> },
  available_copies: { accent: 'lime', icon: <CheckmarkCircleRegular /> },
  loaned_copies: { accent: 'orange', icon: <ArrowSwapRegular /> },
  pending_reservations: { accent: 'magenta', icon: <BookmarkRegular /> },
  overdue_loans: { accent: 'orange', icon: <WarningRegular /> },
  upcoming_events: { accent: 'magenta', icon: <CalendarLtrRegular /> },
  readers: { accent: 'cyan', icon: <PeopleRegular /> },
};

const metricLabel: Record<string, string> = {
  total_books: 'Libros en catálogo',
  total_copies: 'Ejemplares físicos',
  available_copies: 'Disponibles',
  loaned_copies: 'En préstamo',
  pending_reservations: 'Reservas pendientes',
  overdue_loans: 'Préstamos vencidos',
  upcoming_events: 'Actividades próximas',
  readers: 'Lectores registrados',
};

export function AdminDashboardPage() {
  const summaryQuery = useQuery({ queryKey: ['admin-dashboard'], queryFn: dashboardService.summary });

  if (summaryQuery.isLoading) return <LoadingState label="Cargando dashboard" />;
  if (summaryQuery.isError || !summaryQuery.data) {
    return <ErrorState onRetry={() => summaryQuery.refetch()} />;
  }

  const { metrics, latest_loans, pending_reservations, inventory_alerts } = summaryQuery.data;
  const metricKeys = Object.keys(metricAccent);

  return (
    <>
      <header className="admin-page-header">
        <div>
          <span
            className="section-heading__kicker"
            style={{ color: 'var(--accent-lime)' }}
          >
            Resumen general
          </span>
          <h1 style={{ marginTop: 8 }}>Dashboard de gestión</h1>
          <p>Estado general del catálogo, préstamos, reservas e inventario.</p>
        </div>
      </header>

      <div className="grid grid--4" style={{ marginBottom: 32 }}>
        {metricKeys.map((key) => {
          const value = (metrics as Record<string, number>)[key];
          const def = metricAccent[key];
          return (
            <AdminStatsCard
              key={key}
              label={metricLabel[key] ?? key}
              value={value}
              accent={def.accent}
              icon={def.icon}
            />
          );
        })}
      </div>

      <div className="detail-layout">
        <section className="card" style={{ border: '1px solid var(--bk-hairline)', background: 'var(--bk-surface)' }}>
          <h2
            className="text-display"
            style={{ fontSize: 22, marginBottom: 12, color: 'var(--bk-text)' }}
          >
            Últimos préstamos
          </h2>
          <DataTable
            items={latest_loans}
            getRowKey={(loan) => loan.id}
            columns={[
              { key: 'book', header: 'Libro', render: (loan) => loan.book_copy?.book?.title ?? '—' },
              { key: 'reader', header: 'Lector', render: (loan) => loan.reader?.full_name ?? '—' },
              { key: 'due', header: 'Vence', render: (loan) => formatShortDate(loan.due_at) },
              { key: 'status', header: 'Estado', render: (loan) => <StatusBadge status={loan.status} /> },
            ]}
          />
        </section>
        <section className="card" style={{ border: '1px solid var(--bk-hairline)', background: 'var(--bk-surface)' }}>
          <h2
            className="text-display"
            style={{ fontSize: 22, marginBottom: 12, color: 'var(--bk-text)' }}
          >
            Reservas pendientes
          </h2>
          <DataTable
            items={pending_reservations}
            getRowKey={(reservation) => reservation.id}
            columns={[
              { key: 'book', header: 'Libro', render: (reservation) => reservation.book?.title ?? reservation.book_copy?.book?.title ?? '—' },
              { key: 'reader', header: 'Lector', render: (reservation) => reservation.reader?.full_name ?? '—' },
              { key: 'priority', header: 'Prioridad', render: (reservation) => `#${reservation.priority}` },
              { key: 'status', header: 'Estado', render: (reservation) => <StatusBadge status={reservation.status} /> },
            ]}
          />
        </section>
      </div>

      <section className="card" style={{ marginTop: 24, border: '1px solid var(--bk-hairline)', background: 'var(--bk-surface)' }}>
        <h2
          className="text-display"
          style={{ fontSize: 22, marginBottom: 12, color: 'var(--bk-text)' }}
        >
          Alertas de inventario
        </h2>
        <DataTable
          items={inventory_alerts}
          getRowKey={(copy) => copy.id}
          columns={[
            { key: 'code', header: 'Inventario', render: (copy) => copy.inventory_code },
            { key: 'book', header: 'Libro', render: (copy) => copy.book?.title ?? '—' },
            { key: 'location', header: 'Ubicación', render: (copy) => copy.location?.name ?? '—' },
            { key: 'status', header: 'Estado', render: (copy) => <StatusBadge status={copy.availability_status} /> },
          ]}
        />
      </section>
    </>
  );
}
