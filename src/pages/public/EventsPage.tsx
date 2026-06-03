import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Field, Select } from '@fluentui/react-components';
import { EventCard } from '../../components/public/EventCard';
import { LoadingState } from '../../components/ui/LoadingState';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { catalogService } from '../../services/catalogService';

export function EventsPage() {
  const [audience, setAudience] = useState('');
  const [type, setType] = useState('');
  const eventsQuery = useQuery({
    queryKey: ['events', audience, type],
    queryFn: () => catalogService.events({ audience, type, per_page: 24 }),
  });

  return (
    <section className="section">
      <div className="container">
        <SectionHeader
          kicker="Agenda cultural"
          accent="magenta"
          as="h1"
          title="Actividades que construyen comunidad"
          description="Talleres, lecturas, presentaciones, charlas, clubes de lectura y exposiciones. Conocé, participá y proponé."
        />

        <div
          className="form-card"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 16,
            marginBottom: 32,
          }}
        >
          <Field label="Público">
            <Select value={audience} onChange={(_, data) => setAudience(data.value)}>
              <option value="">Todos</option>
              <option value="ninos">Niños</option>
              <option value="jovenes">Jóvenes</option>
              <option value="adultos">Adultos</option>
              <option value="adultos_mayores">Adultos mayores</option>
            </Select>
          </Field>
          <Field label="Tipo">
            <Select value={type} onChange={(_, data) => setType(data.value)}>
              <option value="">Todos</option>
              <option value="taller">Taller</option>
              <option value="lectura">Lectura</option>
              <option value="presentacion">Presentación</option>
              <option value="charla">Charla</option>
              <option value="club_lectura">Club de lectura</option>
              <option value="exposicion">Exposición</option>
            </Select>
          </Field>
        </div>

        {eventsQuery.isLoading ? (
          <LoadingState />
        ) : (
          <div className="grid grid--3">
            {(eventsQuery.data?.items ?? []).map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
