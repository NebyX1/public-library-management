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
import { bookCopyService, loanService, readerService } from '../../services/adminService';

interface LoanForm { reader_id: string; book_copy_id: string; notes: string }

export function AdminLoansPage() {
  const loansQuery = useQuery({ queryKey: ['admin-loans'], queryFn: () => loanService.list({ per_page: 100 }) });
  const readersQuery = useQuery({ queryKey: ['loan-readers'], queryFn: () => readerService.list({ per_page: 100 }) });
  const copiesQuery = useQuery({ queryKey: ['loan-copies'], queryFn: () => bookCopyService.list({ per_page: 100, status: 'disponible' }) });
  const { register, handleSubmit, reset } = useForm<LoanForm>({ defaultValues: { reader_id: '', book_copy_id: '', notes: '' } });
  const refresh = () => { queryClient.invalidateQueries({ queryKey: ['admin-loans'] }); queryClient.invalidateQueries({ queryKey: ['loan-copies'] }); };
  const createMutation = useMutation({ mutationFn: (values: LoanForm) => loanService.create({ reader_id: Number(values.reader_id), book_copy_id: Number(values.book_copy_id), notes: values.notes }), onSuccess: () => { refresh(); reset(); } });
  const actionMutation = useMutation({ mutationFn: ({ id, action }: { id: number; action: 'approve' | 'return' | 'renew' | 'reject' }) => loanService[action === 'return' ? 'returnLoan' : action](id), onSuccess: refresh });

  return (
    <>
      <header className="admin-page-header">
        <div>
          <span className="section-heading__kicker" style={{ color: 'var(--accent-magenta)' }}>
            Circulación
          </span>
          <h1 style={{ marginTop: 4 }}>Préstamos</h1>
          <p>Solicitudes, aprobaciones, renovaciones, devoluciones y vencimientos.</p>
        </div>
      </header>
      <form className="form-card form-grid" onSubmit={handleSubmit((values) => createMutation.mutate(values))}>
        <div className="full"><h2>Crear solicitud administrativa</h2></div>
        <Field label="Lector"><Select {...register('reader_id')}><option value="">Seleccionar lector</option>{readersQuery.data?.items.map((reader) => <option key={reader.id} value={reader.id}>{reader.full_name}</option>)}</Select></Field>
        <Field label="Ejemplar disponible"><Select {...register('book_copy_id')}><option value="">Seleccionar ejemplar</option>{copiesQuery.data?.items.map((copy) => <option key={copy.id} value={copy.id}>{copy.book?.title} · {copy.inventory_code}</option>)}</Select></Field>
        <Field className="full" label="Observaciones"><Textarea rows={3} {...register('notes')} /></Field>
        <Button className="full" appearance="primary" type="submit" icon={<AddRegular />}>Crear solicitud</Button>
      </form>
      <section className="card" style={{ marginTop: 24, border: '1px solid var(--bk-hairline)', background: 'var(--bk-surface)' }}>
        <h2 style={{ fontSize: 22, marginBottom: 12 }}>Gestión de préstamos</h2>
        {loansQuery.isLoading ? <LoadingState /> : loansQuery.isError ? <ErrorState onRetry={() => loansQuery.refetch()} /> : <DataTable items={loansQuery.data?.items ?? []} getRowKey={(loan) => loan.id} columns={[
          { key: 'book', header: 'Libro', render: (loan) => <><strong>{loan.book_copy?.book?.title ?? '-'}</strong><p style={{ color: 'var(--bk-text-3)', fontSize: 12, marginTop: 4 }}>{loan.book_copy?.inventory_code}</p></> },
          { key: 'reader', header: 'Lector', render: (loan) => loan.reader?.full_name ?? '-' },
          { key: 'due', header: 'Vencimiento', render: (loan) => formatShortDate(loan.due_at) },
          { key: 'status', header: 'Estado', render: (loan) => <AvailabilityBadge status={loan.status} /> },
          { key: 'actions', header: 'Acciones', render: (loan) => <div className="table-actions"><Button size="small" onClick={() => actionMutation.mutate({ id: loan.id, action: 'approve' })}>Aprobar</Button><Button size="small" onClick={() => actionMutation.mutate({ id: loan.id, action: 'return' })}>Devolver</Button><Button size="small" onClick={() => actionMutation.mutate({ id: loan.id, action: 'renew' })}>Renovar</Button><Button size="small" onClick={() => actionMutation.mutate({ id: loan.id, action: 'reject' })}>Rechazar</Button></div> },
        ]} />}
      </section>
    </>
  );
}