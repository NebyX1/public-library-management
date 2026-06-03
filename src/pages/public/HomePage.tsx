import { useQuery } from '@tanstack/react-query';
import { Button } from '@fluentui/react-components';
import { HeroSearch } from '../../components/public/HeroSearch';
import { QuickAccessGrid } from '../../components/public/QuickAccessGrid';
import { BookGrid } from '../../components/catalog/BookGrid';
import { EventCard } from '../../components/public/EventCard';
import { ServiceCard } from '../../components/public/ServiceCard';
import { LibraryMap } from '../../components/maps/LibraryMap';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { catalogService } from '../../services/catalogService';
import { LoadingState } from '../../components/ui/LoadingState';
import { libraryAccents } from '../../styles/theme';

const services = [
  { title: 'Consulta en sala', text: 'Espacios tranquilos para leer, estudiar y consultar materiales de referencia.', accent: 'cyan' as const },
  { title: 'Préstamo domiciliario', text: 'Solicitá libros en línea y coordiná su retiro en la Casa de la Cultura.', accent: 'lime' as const },
  { title: 'Actividades culturales', text: 'Talleres, clubes de lectura, charlas y propuestas para distintas edades.', accent: 'magenta' as const },
  { title: 'Patrimonio local', text: 'Colecciones y materiales vinculados a Minas, Lavalleja y su memoria cultural.', accent: 'orange' as const },
  { title: 'Espacio infantil', text: 'Lecturas, juegos y actividades para niñas, niños y familias.', accent: 'yellow' as const },
  { title: 'Apoyo a estudiantes', text: 'Orientación para buscar materiales, estudiar y preparar trabajos.', accent: 'cyan' as const },
];

export function HomePage() {
  const booksQuery = useQuery({ queryKey: ['home-books'], queryFn: () => catalogService.books({ per_page: 6, order: 'newest' }) });
  const eventsQuery = useQuery({ queryKey: ['home-events'], queryFn: () => catalogService.events({ per_page: 3, upcoming: true }) });
  const locationsQuery = useQuery({ queryKey: ['home-locations'], queryFn: catalogService.locations });

  return (
    <>
      <HeroSearch />

      <section className="section section--tight">
        <div className="container">
          <QuickAccessGrid />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeader
            kicker="Catálogo destacado"
            accent="lime"
            title="Libros disponibles para leer y compartir"
            description="Una selección viva del catálogo público. Explorar es empezar a leer."
            action={
              <Button
                as="a"
                href="/catalogo"
                appearance="subtle"
                style={{ borderRadius: 0, border: '1px solid var(--bk-hairline-strong)' }}
              >
                Ver catálogo completo →
              </Button>
            }
          />
          {booksQuery.isLoading ? (
            <LoadingState label="Cargando libros destacados" />
          ) : (
            <BookGrid books={booksQuery.data?.items ?? []} />
          )}
        </div>
      </section>

      <section className="section section--alt">
        <div className="container">
          <SectionHeader
            kicker="Próximas actividades"
            accent="magenta"
            title="La biblioteca como tercer espacio"
            description="Lectura, cultura, educación y encuentro ciudadano abierto a toda la comunidad."
          />
          <div className="grid grid--3">
            {(eventsQuery.data?.items ?? []).map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
          {(eventsQuery.data?.items ?? []).length === 0 && !eventsQuery.isLoading ? (
            <p
              style={{
                color: 'var(--bk-text-3)',
                fontFamily: 'var(--bk-font-mono)',
                fontSize: 12,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
              }}
            >
              No hay actividades próximas publicadas. Volvé pronto.
            </p>
          ) : null}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeader
            kicker="Servicios"
            accent="cyan"
            title="Una biblioteca, múltiples formas de participar"
            description="La biblioteca pública es un espacio de lectura, aprendizaje, encuentro y memoria local."
          />
          <div className="grid grid--3">
            {services.map((service, index) => (
              <ServiceCard
                key={service.title}
                title={service.title}
                text={service.text}
                index={`0${index + 1}`}
                accent={service.accent}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section section--alt">
        <div className="container">
          <SectionHeader
            kicker="Mapa cultural"
            accent="orange"
            title="Encontrá dónde está disponible cada ejemplar"
            description="Visualizá las sedes y los espacios de consulta para coordinar retiros y atención."
          />
          <LibraryMap locations={locationsQuery.data ?? []} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div
            className="card card--bordered"
            style={{ ['--card-accent' as string]: libraryAccents.lime }}
          >
            <span className="section-heading__kicker" style={{ color: 'var(--accent-lime)' }}>
              Manifiesto
            </span>
            <h2
              className="text-display"
              style={{
                fontSize: 'clamp(1.8rem, 3vw, 2.6rem)',
                marginTop: 12,
                marginBottom: 12,
                maxWidth: '20ch',
                lineHeight: 1.05,
              }}
            >
              Lectura, cultura y memoria de Minas.
            </h2>
            <p
              style={{
                color: 'var(--bk-text-2)',
                maxWidth: '64ch',
                fontSize: 16,
                lineHeight: 1.6,
              }}
            >
              La Casa de la Cultura de Minas reúne catálogo, actividades y servicios
              para fortalecer la lectura pública, el acceso democrático al conocimiento
              y la memoria local de Lavalleja. Una plataforma cultural de primer nivel
              para una nueva generación de lectores.
            </p>
            <div style={{ marginTop: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Button
                as="a"
                href="/servicios"
                appearance="primary"
                style={{
                  borderRadius: 0,
                  background: 'var(--accent-lime)',
                  color: 'var(--bk-text-invert)',
                  border: '1px solid var(--accent-lime)',
                }}
              >
                Conocer servicios
              </Button>
              <Button
                as="a"
                href="/contacto"
                appearance="subtle"
                style={{ borderRadius: 0, border: '1px solid var(--bk-hairline-strong)' }}
              >
                Contacto
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
