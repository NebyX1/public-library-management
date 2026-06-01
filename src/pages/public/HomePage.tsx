import { useQuery } from '@tanstack/react-query';
import { Button } from '@fluentui/react-components';
import { HeroSearch } from '../../components/public/HeroSearch';
import { QuickAccessGrid } from '../../components/public/QuickAccessGrid';
import { BookGrid } from '../../components/catalog/BookGrid';
import { EventCard } from '../../components/public/EventCard';
import { ServiceCard } from '../../components/public/ServiceCard';
import { LibraryMap } from '../../components/maps/LibraryMap';
import { catalogService } from '../../services/catalogService';
import { LoadingState } from '../../components/ui/LoadingState';

const services = [
  ['Consulta en sala', 'Espacios tranquilos para leer, estudiar y consultar materiales de referencia.'],
  ['Préstamo domiciliario', 'Solicitá libros en línea y coordiná su retiro en la Casa de la Cultura.'],
  ['Actividades culturales', 'Talleres, clubes de lectura, charlas y propuestas para distintas edades.'],
  ['Patrimonio local', 'Colecciones y materiales vinculados a Minas, Lavalleja y su memoria cultural.'],
  ['Espacio infantil', 'Lecturas, juegos y actividades para niñas, niños y familias.'],
  ['Apoyo a estudiantes', 'Orientación para buscar materiales, estudiar y preparar trabajos.'],
];

export function HomePage() {
  const booksQuery = useQuery({ queryKey: ['home-books'], queryFn: () => catalogService.books({ per_page: 6, order: 'newest' }) });
  const eventsQuery = useQuery({ queryKey: ['home-events'], queryFn: () => catalogService.events({ per_page: 3, upcoming: true }) });
  const locationsQuery = useQuery({ queryKey: ['home-locations'], queryFn: catalogService.locations });

  return (
    <>
      <HeroSearch />
      <section className="section section--compact"><div className="container"><QuickAccessGrid /></div></section>
      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div><h2>Catálogo destacado</h2><p>Libros disponibles para leer, consultar y compartir en comunidad.</p></div>
            <Button as="a" href="/catalogo" appearance="secondary">Ver catálogo</Button>
          </div>
          {booksQuery.isLoading ? <LoadingState label="Cargando libros destacados" /> : <BookGrid books={booksQuery.data?.items ?? []} />}
        </div>
      </section>
      <section className="section" style={{ background: '#f1eadf' }}>
        <div className="container">
          <div className="section-heading"><div><h2>Actividades culturales próximas</h2><p>La biblioteca como tercer espacio: lectura, cultura, educación y encuentro ciudadano.</p></div></div>
          <div className="event-grid">{(eventsQuery.data?.items ?? []).map((event) => <EventCard key={event.id} event={event} />)}</div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="section-heading"><div><h2>Servicios de la biblioteca</h2><p>La biblioteca pública es un espacio de lectura, aprendizaje, encuentro y memoria local.</p></div></div>
          <div className="service-grid">{services.map(([title, text]) => <ServiceCard key={title} title={title} text={text} />)}</div>
        </div>
      </section>
      <section className="section" style={{ background: '#f8f1e6' }}>
        <div className="container">
          <div className="section-heading"><div><h2>Encontrá dónde está disponible cada ejemplar</h2><p>Visualizá sedes y espacios de consulta para coordinar retiro o atención.</p></div></div>
          <LibraryMap locations={locationsQuery.data ?? []} />
        </div>
      </section>
      <section className="section">
        <div className="container panel-card">
          <h2>Lectura, cultura y memoria de Minas</h2>
          <p style={{ marginTop: 10, maxWidth: 780 }}>La Casa de la Cultura de Minas reúne catálogo, actividades y servicios para fortalecer la lectura pública, el acceso democrático al conocimiento y la memoria local de Lavalleja.</p>
          <Button as="a" href="/servicios" appearance="primary" style={{ marginTop: 18 }}>Conocer servicios</Button>
        </div>
      </section>
    </>
  );
}