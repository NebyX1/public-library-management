import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { Button, Field, Input, Select, Textarea } from '@fluentui/react-components';
import { AddRegular, DeleteRegular, EditRegular } from '@fluentui/react-icons';
import { DataTable } from '../../components/admin/DataTable';
import { LibraryMap } from '../../components/maps/LibraryMap';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { queryClient } from '../../api/queryClient';
import { locationService } from '../../services/adminService';
import type { Location } from '../../types';

interface LocationForm {
  name: string;
  type: string;
  address: string;
  city: string;
  department: string;
  latitude: string;
  longitude: string;
  hours: string;
  phone: string;
  email: string;
  description: string;
}

const defaults: LocationForm = { name: '', type: 'sede', address: '', city: 'Minas', department: 'Lavalleja', latitude: '', longitude: '', hours: '', phone: '', email: '', description: '' };

export function AdminLocationsPage() {
  const [editing, setEditing] = useState<Location | null>(null);
  const locationsQuery = useQuery({ queryKey: ['admin-locations'], queryFn: locationService.list });
  const { register, handleSubmit, reset, setValue, control } = useForm<LocationForm>({ defaultValues: defaults });
  const latitude = useWatch({ control, name: 'latitude' });
  const longitude = useWatch({ control, name: 'longitude' });

  useEffect(() => {
    if (editing) {
      reset({
        name: editing.name,
        type: editing.type,
        address: editing.address ?? '',
        city: editing.city ?? 'Minas',
        department: editing.department ?? 'Lavalleja',
        latitude: editing.latitude != null ? String(editing.latitude) : '',
        longitude: editing.longitude != null ? String(editing.longitude) : '',
        hours: editing.hours ?? '',
        phone: editing.phone ?? '',
        email: editing.email ?? '',
        description: editing.description ?? '',
      });
    } else reset(defaults);
  }, [editing, reset]);

  const saveMutation = useMutation({
    mutationFn: (values: LocationForm) => {
      const payload = { ...values, latitude: values.latitude ? Number(values.latitude) : null, longitude: values.longitude ? Number(values.longitude) : null };
      return editing ? locationService.update(editing.id, payload) : locationService.create(payload);
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-locations'] }); setEditing(null); reset(defaults); },
  });
  const deleteMutation = useMutation({ mutationFn: locationService.remove, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-locations'] }) });

  const preview = latitude && longitude ? [{ id: 0, name: 'Coordenada seleccionada', type: 'sede' as const, latitude: Number(latitude), longitude: Number(longitude), is_active: true }] : (locationsQuery.data ?? []);

  return (
    <>
      <header className="admin-page-header">
        <div>
          <span className="section-heading__kicker" style={{ color: 'var(--accent-orange)' }}>
            Red territorial
          </span>
          <h1 style={{ marginTop: 4 }}>Ubicaciones</h1>
          <p>Sedes, salas, sectores, estanterías y puntos geográficos para mapa público.</p>
        </div>
      </header>
      <form className="form-card form-grid" onSubmit={handleSubmit((values) => saveMutation.mutate(values))}>
        <div className="full"><h2>{editing ? 'Editar ubicación' : 'Crear ubicación'}</h2></div>
        <Field label="Nombre"><Input {...register('name')} /></Field>
        <Field label="Tipo"><Select {...register('type')}><option value="sede">Sede</option><option value="sala">Sala</option><option value="deposito">Depósito</option><option value="estanteria">Estantería</option><option value="sector">Sector</option><option value="biblioteca_movil">Biblioteca móvil</option><option value="archivo">Archivo</option></Select></Field>
        <Field className="full" label="Dirección"><Input {...register('address')} /></Field>
        <Field label="Ciudad"><Input {...register('city')} /></Field>
        <Field label="Departamento"><Input {...register('department')} /></Field>
        <Field label="Latitud"><Input {...register('latitude')} /></Field>
        <Field label="Longitud"><Input {...register('longitude')} /></Field>
        <Field label="Horarios"><Input {...register('hours')} /></Field>
        <Field label="Teléfono"><Input {...register('phone')} /></Field>
        <Field label="Email"><Input {...register('email')} /></Field>
        <Field className="full" label="Descripción"><Textarea rows={3} {...register('description')} /></Field>
        <div className="full"><LibraryMap locations={preview} selectable onSelectCoordinates={({ latitude: lat, longitude: lng }) => { setValue('latitude', lat.toFixed(7)); setValue('longitude', lng.toFixed(7)); }} height={300} /></div>
        <div className="full" style={{ display: 'flex', gap: 8 }}><Button appearance="primary" type="submit" icon={<AddRegular />}>{editing ? 'Guardar cambios' : 'Crear ubicación'}</Button>{editing ? <Button type="button" onClick={() => setEditing(null)}>Cancelar</Button> : null}</div>
      </form>
      <section className="card" style={{ marginTop: 24, border: '1px solid var(--bk-hairline)', background: 'var(--bk-surface)' }}>
        <h2 style={{ fontSize: 22, marginBottom: 12 }}>Ubicaciones registradas</h2>
        {locationsQuery.isLoading ? <LoadingState /> : locationsQuery.isError ? <ErrorState onRetry={() => locationsQuery.refetch()} /> : <DataTable items={locationsQuery.data ?? []} getRowKey={(location) => location.id} columns={[
          { key: 'name', header: 'Nombre', render: (location) => <><strong>{location.name}</strong><p style={{ color: 'var(--bk-text-3)', fontSize: 12, marginTop: 4 }}>{location.type}</p></> },
          { key: 'address', header: 'Dirección', render: (location) => location.address ?? '-' },
          { key: 'coords', header: 'Coordenadas', render: (location) => location.latitude != null ? `${location.latitude}, ${location.longitude}` : '-' },
          { key: 'copies', header: 'Disponibles', render: (location) => location.available_copies_count ?? 0 },
          { key: 'actions', header: 'Acciones', render: (location) => <div className="table-actions"><Button size="small" icon={<EditRegular />} onClick={() => setEditing(location)}>Editar</Button><Button size="small" icon={<DeleteRegular />} onClick={() => { if (window.confirm('¿Desactivar esta ubicación?')) deleteMutation.mutate(location.id); }}>Desactivar</Button></div> },
        ]} />}
      </section>
    </>
  );
}