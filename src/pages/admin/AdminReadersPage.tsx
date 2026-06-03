import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { Button, Field, Input, Textarea } from '@fluentui/react-components';
import { AddRegular, DeleteRegular, EditRegular } from '@fluentui/react-icons';
import { DataTable } from '../../components/admin/DataTable';
import { AvailabilityBadge } from '../../components/ui/AvailabilityBadge';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { queryClient } from '../../api/queryClient';
import { readerSchema } from '../../schemas/librarySchemas';
import { readerService } from '../../services/adminService';
import type { Reader } from '../../types';

type ReaderForm = z.infer<typeof readerSchema>;
const defaults: ReaderForm = { first_name: '', last_name: '', document: '', email: '', phone: '', address: '', locality: '', notes: '' };

export function AdminReadersPage() {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Reader | null>(null);
  const readersQuery = useQuery({ queryKey: ['admin-readers', search], queryFn: () => readerService.list({ search, per_page: 50 }) });
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ReaderForm>({ resolver: zodResolver(readerSchema), defaultValues: defaults });

  useEffect(() => {
    if (editing) reset({ first_name: editing.first_name, last_name: editing.last_name, document: editing.document, email: editing.email, phone: editing.phone ?? '', address: editing.address ?? '', locality: editing.locality ?? '', notes: editing.notes ?? '' });
    else reset(defaults);
  }, [editing, reset]);

  const saveMutation = useMutation({ mutationFn: (values: ReaderForm) => editing ? readerService.update(editing.id, values) : readerService.create(values), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-readers'] }); setEditing(null); reset(defaults); } });
  const deleteMutation = useMutation({ mutationFn: readerService.remove, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-readers'] }) });

  return (
    <>
      <header className="admin-page-header">
        <div>
          <span className="section-heading__kicker" style={{ color: 'var(--accent-cyan)' }}>
            Personas
          </span>
          <h1 style={{ marginTop: 4 }}>Lectores</h1>
          <p>Registro de personas habilitadas para solicitar préstamos y reservas.</p>
        </div>
      </header>
      <form className="form-card form-grid" onSubmit={handleSubmit((values) => saveMutation.mutate(values))}>
        <div className="full"><h2>{editing ? 'Editar lector' : 'Alta de lector'}</h2></div>
        <Field label="Nombre" validationMessage={errors.first_name?.message} validationState={errors.first_name ? 'error' : 'none'}><Input {...register('first_name')} /></Field>
        <Field label="Apellido" validationMessage={errors.last_name?.message} validationState={errors.last_name ? 'error' : 'none'}><Input {...register('last_name')} /></Field>
        <Field label="Documento" validationMessage={errors.document?.message} validationState={errors.document ? 'error' : 'none'}><Input {...register('document')} /></Field>
        <Field label="Email" validationMessage={errors.email?.message} validationState={errors.email ? 'error' : 'none'}><Input type="email" {...register('email')} /></Field>
        <Field label="Teléfono"><Input {...register('phone')} /></Field>
        <Field label="Localidad"><Input {...register('locality')} /></Field>
        <Field className="full" label="Dirección"><Input {...register('address')} /></Field>
        <Field className="full" label="Observaciones administrativas"><Textarea rows={3} {...register('notes')} /></Field>
        <div className="full" style={{ display: 'flex', gap: 8 }}><Button appearance="primary" type="submit" icon={<AddRegular />}>{editing ? 'Guardar cambios' : 'Crear lector'}</Button>{editing ? <Button type="button" onClick={() => setEditing(null)}>Cancelar</Button> : null}</div>
      </form>
      <section className="card" style={{ marginTop: 24, border: '1px solid var(--bk-hairline)', background: 'var(--bk-surface)' }}>
        <header className="admin-page-header">
          <h2 style={{ fontSize: 22 }}>Lectores registrados</h2>
          <Input placeholder="Buscar lector" value={search} onChange={(_, data) => setSearch(data.value)} />
        </header>
        {readersQuery.isLoading ? <LoadingState /> : readersQuery.isError ? <ErrorState onRetry={() => readersQuery.refetch()} /> : <DataTable items={readersQuery.data?.items ?? []} getRowKey={(reader) => reader.id} columns={[
          { key: 'name', header: 'Lector', render: (reader) => <><strong>{reader.full_name}</strong><p style={{ color: 'var(--bk-text-3)', fontSize: 12, marginTop: 4 }}>{reader.document}</p></> },
          { key: 'email', header: 'Email', render: (reader) => reader.email },
          { key: 'locality', header: 'Localidad', render: (reader) => reader.locality ?? '-' },
          { key: 'status', header: 'Estado', render: (reader) => <AvailabilityBadge status={reader.status} /> },
          { key: 'actions', header: 'Acciones', render: (reader) => <div className="table-actions"><Button size="small" icon={<EditRegular />} onClick={() => setEditing(reader)}>Editar</Button><Button size="small" icon={<DeleteRegular />} onClick={() => { if (window.confirm('¿Bloquear este lector?')) deleteMutation.mutate(reader.id); }}>Bloquear</Button></div> },
        ]} />}
      </section>
    </>
  );
}