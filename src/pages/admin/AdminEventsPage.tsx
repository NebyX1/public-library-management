import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Button, Field, Input, Select, Textarea } from '@fluentui/react-components';
import { AddRegular, DeleteRegular, EditRegular } from '@fluentui/react-icons';
import { DataTable } from '../../components/admin/DataTable';
import { AvailabilityBadge } from '../../components/ui/AvailabilityBadge';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { formatDate, formatTime } from '../../lib/format';
import { queryClient } from '../../api/queryClient';
import { eventService, locationService } from '../../services/adminService';
import type { CulturalEvent } from '../../types';

interface EventForm { title: string; description: string; date: string; time: string; location_id: string; audience: string; event_type: string; capacity: string; requires_registration: string; is_published: string; image_url: string }
const defaults: EventForm = { title: '', description: '', date: '', time: '', location_id: '', audience: 'todos', event_type: 'charla', capacity: '', requires_registration: 'false', is_published: 'true', image_url: '' };

export function AdminEventsPage() {
  const [editing, setEditing] = useState<CulturalEvent | null>(null);
  const eventsQuery = useQuery({ queryKey: ['admin-events'], queryFn: () => eventService.list({ per_page: 100 }) });
  const locationsQuery = useQuery({ queryKey: ['event-locations'], queryFn: locationService.list });
  const { register, handleSubmit, reset } = useForm<EventForm>({ defaultValues: defaults });

  useEffect(() => {
    if (editing) reset({ title: editing.title, description: editing.description, date: editing.date, time: editing.time ?? '', location_id: editing.location_id ? String(editing.location_id) : '', audience: editing.audience, event_type: editing.event_type, capacity: editing.capacity ? String(editing.capacity) : '', requires_registration: String(editing.requires_registration), is_published: String(editing.is_published), image_url: editing.image_url ?? '' });
    else reset(defaults);
  }, [editing, reset]);

  const saveMutation = useMutation({
    mutationFn: (values: EventForm) => {
      const payload = { ...values, location_id: values.location_id ? Number(values.location_id) : null, capacity: values.capacity ? Number(values.capacity) : null, requires_registration: values.requires_registration === 'true', is_published: values.is_published === 'true' };
      return editing ? eventService.update(editing.id, payload) : eventService.create(payload);
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-events'] }); setEditing(null); reset(defaults); },
  });
  const deleteMutation = useMutation({ mutationFn: eventService.remove, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-events'] }) });

  return (
    <>
      <header className="admin-page-header">
        <div>
          <span className="section-heading__kicker" style={{ color: 'var(--accent-magenta)' }}>
            Cultura
          </span>
          <h1 style={{ marginTop: 4 }}>Actividades culturales</h1>
          <p>Eventos publicados, cupos, inscripción, público objetivo y ubicación.</p>
        </div>
      </header>
      <form className="form-card form-grid" onSubmit={handleSubmit((values) => saveMutation.mutate(values))}>
        <div className="full"><h2>{editing ? 'Editar actividad' : 'Crear actividad'}</h2></div>
        <Field className="full" label="Título"><Input {...register('title')} /></Field>
        <Field className="full" label="Descripción"><Textarea rows={3} {...register('description')} /></Field>
        <Field label="Fecha"><Input type="date" {...register('date')} /></Field>
        <Field label="Hora"><Input type="time" {...register('time')} /></Field>
        <Field label="Ubicación"><Select {...register('location_id')}><option value="">Sin ubicación</option>{locationsQuery.data?.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}</Select></Field>
        <Field label="Público"><Select {...register('audience')}><option value="todos">Todos</option><option value="ninos">Niños</option><option value="jovenes">Jóvenes</option><option value="adultos">Adultos</option><option value="adultos_mayores">Adultos mayores</option></Select></Field>
        <Field label="Tipo"><Select {...register('event_type')}><option value="taller">Taller</option><option value="lectura">Lectura</option><option value="presentacion">Presentación</option><option value="charla">Charla</option><option value="club_lectura">Club de lectura</option><option value="exposicion">Exposición</option></Select></Field>
        <Field label="Cupos"><Input type="number" {...register('capacity')} /></Field>
        <Field label="Inscripción"><Select {...register('requires_registration')}><option value="false">No requiere</option><option value="true">Requiere inscripción</option></Select></Field>
        <Field label="Publicación"><Select {...register('is_published')}><option value="true">Publicado</option><option value="false">No publicado</option></Select></Field>
        <Field className="full" label="Imagen destacada"><Input {...register('image_url')} /></Field>
        <div className="full" style={{ display: 'flex', gap: 8 }}><Button appearance="primary" type="submit" icon={<AddRegular />}>{editing ? 'Guardar cambios' : 'Crear actividad'}</Button>{editing ? <Button type="button" onClick={() => setEditing(null)}>Cancelar</Button> : null}</div>
      </form>
      <section className="card" style={{ marginTop: 24, border: '1px solid var(--bk-hairline)', background: 'var(--bk-surface)' }}>
        <h2 style={{ fontSize: 22, marginBottom: 12 }}>Agenda cultural</h2>
        {eventsQuery.isLoading ? <LoadingState /> : eventsQuery.isError ? <ErrorState onRetry={() => eventsQuery.refetch()} /> : <DataTable items={eventsQuery.data?.items ?? []} getRowKey={(event) => event.id} columns={[
          { key: 'title', header: 'Actividad', render: (event) => <><strong>{event.title}</strong><p style={{ color: 'var(--bk-text-3)', fontSize: 12, marginTop: 4 }}>{event.location?.name ?? '-'}</p></> },
          { key: 'date', header: 'Fecha', render: (event) => `${formatDate(event.date)} ${formatTime(event.time)}` },
          { key: 'type', header: 'Tipo', render: (event) => event.event_type },
          { key: 'status', header: 'Estado', render: (event) => <AvailabilityBadge status={event.status ?? 'proximo'} /> },
          { key: 'actions', header: 'Acciones', render: (event) => <div className="table-actions"><Button size="small" icon={<EditRegular />} onClick={() => setEditing(event)}>Editar</Button><Button size="small" icon={<DeleteRegular />} onClick={() => { if (window.confirm('¿Despublicar esta actividad?')) deleteMutation.mutate(event.id); }}>Despublicar</Button></div> },
        ]} />}
      </section>
    </>
  );
}