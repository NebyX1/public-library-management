import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../../services/adminService';
import { StatsCard } from '../../components/admin/StatsCard';
import { DataTable } from '../../components/admin/DataTable';
import { AvailabilityBadge } from '../../components/ui/AvailabilityBadge';
import { LoadingState } from '../../components/ui/LoadingState';
import { ErrorState } from '../../components/ui/ErrorState';
import { formatShortDate } from '../../lib/format';

export function AdminDashboardPage() {
  const summaryQuery = useQuery({ queryKey: ['admin-dashboard'], queryFn: dashboardService.summary });

  if (summaryQuery.isLoading) return <LoadingState label="Cargando dashboard" />;
  if (summaryQuery.isError || !summaryQuery.data) return <ErrorState onRetry={() => summaryQuery.refetch()} />;

  const { metrics, latest_loans, pending_reservations, inventory_alerts } = summaryQuery.data;
  return (
    <>
      <div className="admin-page-header"><div><h1>Dashboard</h1><p>Estado general del catálogo, préstamos, reservas e inventario.</p></div></div>
      <div className="stats-grid">
        <StatsCard label="Libros" value={metrics.total_books} />
        <StatsCard label="Ejemplares" value={metrics.total_copies} />
        <StatsCard label="Disponibles" value={metrics.available_copies} />
        <StatsCard label="Prestados" value={metrics.loaned_copies} />
        <StatsCard label="Reservas pendientes" value={metrics.pending_reservations} />
        <StatsCard label="Préstamos vencidos" value={metrics.overdue_loans} />
        <StatsCard label="Actividades próximas" value={metrics.upcoming_events} />
        <StatsCard label="Lectores" value={metrics.readers} />
      </div>
      <div className="detail-layout" style={{ marginTop: 24 }}>
        <section className="panel-card">
          <h2 style={{ marginBottom: 12 }}>Últimos préstamos</h2>
          <DataTable items={latest_loans} getRowKey={(loan) => loan.id} columns={[
            { key: 'book', header: 'Libro', render: (loan) => loan.book_copy?.book?.title ?? '-' },
            { key: 'reader', header: 'Lector', render: (loan) => loan.reader?.full_name ?? '-' },
            { key: 'due', header: 'Vence', render: (loan) => formatShortDate(loan.due_at) },
            { key: 'status', header: 'Estado', render: (loan) => <AvailabilityBadge status={loan.status} /> },
          ]} />
        </section>
        <section className="panel-card">
          <h2 style={{ marginBottom: 12 }}>Reservas pendientes</h2>
          <DataTable items={pending_reservations} getRowKey={(reservation) => reservation.id} columns={[
            { key: 'book', header: 'Libro', render: (reservation) => reservation.book?.title ?? reservation.book_copy?.book?.title ?? '-' },
            { key: 'reader', header: 'Lector', render: (reservation) => reservation.reader?.full_name ?? '-' },
            { key: 'priority', header: 'Prioridad', render: (reservation) => reservation.priority },
            { key: 'status', header: 'Estado', render: (reservation) => <AvailabilityBadge status={reservation.status} /> },
          ]} />
        </section>
      </div>
      <section className="panel-card" style={{ marginTop: 24 }}>
        <h2 style={{ marginBottom: 12 }}>Alertas de inventario</h2>
        <DataTable items={inventory_alerts} getRowKey={(copy) => copy.id} columns={[
          { key: 'code', header: 'Inventario', render: (copy) => copy.inventory_code },
          { key: 'book', header: 'Libro', render: (copy) => copy.book?.title ?? '-' },
          { key: 'location', header: 'Ubicación', render: (copy) => copy.location?.name ?? '-' },
          { key: 'status', header: 'Estado', render: (copy) => <AvailabilityBadge status={copy.availability_status} /> },
        ]} />
      </section>
    </>
  );
}