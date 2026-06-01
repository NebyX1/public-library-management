import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Field, Select } from '@fluentui/react-components';
import { EventCard } from '../../components/public/EventCard';
import { LoadingState } from '../../components/ui/LoadingState';
import { catalogService } from '../../services/catalogService';

export function EventsPage() {
  const [audience, setAudience] = useState('');
  const [type, setType] = useState('');
  const eventsQuery = useQuery({ queryKey: ['events', audience, type], queryFn: () => catalogService.events({ audience, type, per_page: 24 }) });
  return (
    <section className="section">
      <div className="container">
        <div className="page-title" style={{ marginBottom: 24 }}><h1>Actividades culturales</h1><p>Talleres, lecturas, presentaciones, charlas, clubes de lectura y exposiciones.</p></div>
        <div className="form-card form-grid" style={{ marginBottom: 24 }}>
          <Field label="Público"><Select value={audience} onChange={(_, data) => setAudience(data.value)}><option value="">Todos</option><option value="ninos">Niños</option><option value="jovenes">Jóvenes</option><option value="adultos">Adultos</option><option value="adultos_mayores">Adultos mayores</option></Select></Field>
          <Field label="Tipo"><Select value={type} onChange={(_, data) => setType(data.value)}><option value="">Todos</option><option value="taller">Taller</option><option value="lectura">Lectura</option><option value="presentacion">Presentación</option><option value="charla">Charla</option><option value="club_lectura">Club de lectura</option><option value="exposicion">Exposición</option></Select></Field>
        </div>
        {eventsQuery.isLoading ? <LoadingState /> : <div className="event-grid">{(eventsQuery.data?.items ?? []).map((event) => <EventCard key={event.id} event={event} />)}</div>}
      </div>
    </section>
  );
}