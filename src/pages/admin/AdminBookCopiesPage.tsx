import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Button, Field, Input, Select, Textarea } from '@fluentui/react-components';
import { AddRegular, DeleteRegular, EditRegular } from '@fluentui/react-icons';
import { DataTable } from '../../components/admin/DataTable';
import { AvailabilityBadge } from '../../components/ui/AvailabilityBadge';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { queryClient } from '../../api/queryClient';
import { bookCopyService, bookService, locationService } from '../../services/adminService';
import type { BookCopy } from '../../types';

interface CopyForm {
  book_id: string;
  internal_id: string;
  inventory_code: string;
  barcode: string;
  location_id: string;
  physical_state: string;
  availability_status: string;
  room: string;
  sector: string;
  shelf: string;
  notes: string;
}

const defaults: CopyForm = { book_id: '', internal_id: '', inventory_code: '', barcode: '', location_id: '', physical_state: 'bueno', availability_status: 'disponible', room: '', sector: '', shelf: '', notes: '' };

export function AdminBookCopiesPage() {
  const [editing, setEditing] = useState<BookCopy | null>(null);
  const copiesQuery = useQuery({ queryKey: ['admin-copies'], queryFn: () => bookCopyService.list({ per_page: 100 }) });
  const booksQuery = useQuery({ queryKey: ['admin-books-select'], queryFn: () => bookService.list({ per_page: 100 }) });
  const locationsQuery = useQuery({ queryKey: ['admin-locations-select'], queryFn: locationService.list });
  const { register, handleSubmit, reset } = useForm<CopyForm>({ defaultValues: defaults });

  useEffect(() => {
    if (editing) {
      reset({
        book_id: String(editing.book_id),
        internal_id: editing.internal_id,
        inventory_code: editing.inventory_code,
        barcode: editing.barcode ?? '',
        location_id: editing.location_id ? String(editing.location_id) : '',
        physical_state: editing.physical_state,
        availability_status: editing.availability_status,
        room: editing.room ?? '',
        sector: editing.sector ?? '',
        shelf: editing.shelf ?? '',
        notes: editing.notes ?? '',
      });
    } else reset(defaults);
  }, [editing, reset]);

  const saveMutation = useMutation({
    mutationFn: (values: CopyForm) => {
      const payload = { ...values, book_id: Number(values.book_id), location_id: values.location_id ? Number(values.location_id) : null };
      return editing ? bookCopyService.update(editing.id, payload) : bookCopyService.create(payload);
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-copies'] }); setEditing(null); reset(defaults); },
  });
  const deleteMutation = useMutation({ mutationFn: bookCopyService.remove, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-copies'] }) });

  return (
    <>
      <header className="admin-page-header">
        <div>
          <span className="section-heading__kicker" style={{ color: 'var(--accent-cyan)' }}>
            Inventario
          </span>
          <h1 style={{ marginTop: 4 }}>Ejemplares físicos</h1>
          <p>Copias concretas, inventario, ubicación, estado físico y disponibilidad.</p>
        </div>
      </header>
      <form className="form-card form-grid" onSubmit={handleSubmit((values) => saveMutation.mutate(values))}>
        <div className="full"><h2>{editing ? 'Editar ejemplar' : 'Crear ejemplar'}</h2></div>
        <Field label="Libro"><Select {...register('book_id')}><option value="">Seleccionar libro</option>{booksQuery.data?.items.map((book) => <option key={book.id} value={book.id}>{book.title}</option>)}</Select></Field>
        <Field label="Ubicación"><Select {...register('location_id')}><option value="">Sin ubicación</option>{locationsQuery.data?.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}</Select></Field>
        <Field label="ID interno"><Input {...register('internal_id')} /></Field>
        <Field label="Inventario"><Input {...register('inventory_code')} /></Field>
        <Field label="Código de barras / QR"><Input {...register('barcode')} /></Field>
        <Field label="Estado físico"><Select {...register('physical_state')}><option value="nuevo">Nuevo</option><option value="bueno">Bueno</option><option value="regular">Regular</option><option value="deteriorado">Deteriorado</option><option value="reparacion">Reparación</option></Select></Field>
        <Field label="Disponibilidad"><Select {...register('availability_status')}><option value="disponible">Disponible</option><option value="prestado">Prestado</option><option value="reservado">Reservado</option><option value="consulta_sala">Consulta en sala</option><option value="reparacion">Reparación</option><option value="perdido">Perdido</option><option value="baja">Baja</option></Select></Field>
        <Field label="Sala"><Input {...register('room')} /></Field>
        <Field label="Sector"><Input {...register('sector')} /></Field>
        <Field label="Estantería"><Input {...register('shelf')} /></Field>
        <Field className="full" label="Observaciones"><Textarea rows={3} {...register('notes')} /></Field>
        <div className="full" style={{ display: 'flex', gap: 8 }}><Button appearance="primary" type="submit" icon={<AddRegular />}>{editing ? 'Guardar cambios' : 'Crear ejemplar'}</Button>{editing ? <Button type="button" onClick={() => setEditing(null)}>Cancelar</Button> : null}</div>
      </form>
      <section className="card" style={{ marginTop: 24, border: '1px solid var(--bk-hairline)', background: 'var(--bk-surface)' }}>
        <h2 style={{ fontSize: 22, marginBottom: 12 }}>Inventario</h2>
        {copiesQuery.isLoading ? <LoadingState /> : copiesQuery.isError ? <ErrorState onRetry={() => copiesQuery.refetch()} /> : <DataTable items={copiesQuery.data?.items ?? []} getRowKey={(copy) => copy.id} columns={[
          { key: 'code', header: 'Código', render: (copy) => <><strong>{copy.inventory_code}</strong><p style={{ color: 'var(--bk-text-3)', fontSize: 12, marginTop: 4 }}>{copy.internal_id}</p></> },
          { key: 'book', header: 'Libro', render: (copy) => copy.book?.title ?? '-' },
          { key: 'location', header: 'Ubicación', render: (copy) => copy.location?.name ?? '-' },
          { key: 'status', header: 'Estado', render: (copy) => <AvailabilityBadge status={copy.availability_status} /> },
          { key: 'actions', header: 'Acciones', render: (copy) => <div className="table-actions"><Button size="small" icon={<EditRegular />} onClick={() => setEditing(copy)}>Editar</Button><Button size="small" icon={<DeleteRegular />} onClick={() => { if (window.confirm('¿Dar de baja este ejemplar?')) deleteMutation.mutate(copy.id); }}>Baja</Button></div> },
        ]} />}
      </section>
    </>
  );
}