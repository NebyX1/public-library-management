import { useMutation, useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Button, Field, Select, Textarea } from '@fluentui/react-components';
import { AddRegular } from '@fluentui/react-icons';
import { DataTable } from '../../components/admin/DataTable';
import { AvailabilityBadge } from '../../components/ui/AvailabilityBadge';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { formatShortDate } from '../../lib/format';
import { queryClient } from '../../api/queryClient';
import { bookService, readerService, reservationService } from '../../services/adminService';

interface ReservationForm { reader_id: string; book_id: string; notes: string }

export function AdminReservationsPage() {
  const reservationsQuery = useQuery({ queryKey: ['admin-reservations'], queryFn: () => reservationService.list({ per_page: 100 }) });
  const readersQuery = useQuery({ queryKey: ['reservation-readers'], queryFn: () => readerService.list({ per_page: 100 }) });
  const booksQuery = useQuery({ queryKey: ['reservation-books'], queryFn: () => bookService.list({ per_page: 100 }) });
  const { register, handleSubmit, reset } = useForm<ReservationForm>({ defaultValues: { reader_id: '', book_id: '', notes: '' } });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['admin-reservations'] });
  const createMutation = useMutation({ mutationFn: (values: ReservationForm) => reservationService.create({ reader_id: Number(values.reader_id), book_id: Number(values.book_id), notes: values.notes }), onSuccess: () => { refresh(); reset(); } });
  const actionMutation = useMutation({ mutationFn: ({ id, action }: { id: number; action: 'approve' | 'cancel' }) => reservationService[action](id), onSuccess: refresh });

  return (
    <>
      <header className="admin-page-header">
        <div>
          <span className="section-heading__kicker" style={{ color: 'var(--accent-yellow)' }}>
            Lista de espera
          </span>
          <h1 style={{ marginTop: 4 }}>Reservas</h1>
          <p>Solicitudes pendientes, aprobación, cancelación y cola por libro.</p>
        </div>
      </header>
      <form className="form-card form-grid" onSubmit={handleSubmit((values) => createMutation.mutate(values))}>
        <div className="full"><h2>Crear reserva</h2></div>
        <Field label="Lector"><Select {...register('reader_id')}><option value="">Seleccionar lector</option>{readersQuery.data?.items.map((reader) => <option key={reader.id} value={reader.id}>{reader.full_name}</option>)}</Select></Field>
        <Field label="Libro"><Select {...register('book_id')}><option value="">Seleccionar libro</option>{booksQuery.data?.items.map((book) => <option key={book.id} value={book.id}>{book.title}</option>)}</Select></Field>
        <Field className="full" label="Observaciones"><Textarea rows={3} {...register('notes')} /></Field>
        <Button className="full" appearance="primary" type="submit" icon={<AddRegular />}>Crear reserva</Button>
      </form>
      <section className="card" style={{ marginTop: 24, border: '1px solid var(--bk-hairline)', background: 'var(--bk-surface)' }}>
        <h2 style={{ fontSize: 22, marginBottom: 12 }}>Gestión de reservas</h2>
        {reservationsQuery.isLoading ? <LoadingState /> : reservationsQuery.isError ? <ErrorState onRetry={() => reservationsQuery.refetch()} /> : <DataTable items={reservationsQuery.data?.items ?? []} getRowKey={(reservation) => reservation.id} columns={[
          { key: 'book', header: 'Libro', render: (reservation) => reservation.book?.title ?? reservation.book_copy?.book?.title ?? '-' },
          { key: 'reader', header: 'Lector', render: (reservation) => reservation.reader?.full_name ?? '-' },
          { key: 'priority', header: 'Prioridad', render: (reservation) => `#${reservation.priority}` },
          { key: 'deadline', header: 'Retiro hasta', render: (reservation) => formatShortDate(reservation.pickup_deadline) },
          { key: 'status', header: 'Estado', render: (reservation) => <AvailabilityBadge status={reservation.status} /> },
          { key: 'actions', header: 'Acciones', render: (reservation) => <div className="table-actions"><Button size="small" onClick={() => actionMutation.mutate({ id: reservation.id, action: 'approve' })}>Aprobar</Button><Button size="small" onClick={() => actionMutation.mutate({ id: reservation.id, action: 'cancel' })}>Cancelar</Button></div> },
        ]} />}
      </section>
    </>
  );
}