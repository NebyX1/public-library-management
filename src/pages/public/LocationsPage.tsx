import { useQuery } from '@tanstack/react-query';
import { LibraryMap } from '../../components/maps/LibraryMap';
import { LocationCard } from '../../components/public/LocationCard';
import { LoadingState } from '../../components/ui/LoadingState';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { catalogService } from '../../services/catalogService';

export function LocationsPage() {
  const locationsQuery = useQuery({ queryKey: ['public-locations'], queryFn: catalogService.locations });

  return (
    <section className="section">
      <div className="container">
        <SectionHeader
          kicker="Mapa de la red"
          accent="orange"
          as="h1"
          title="Ubicaciones y puntos de disponibilidad"
          description="Encontrá la Casa de la Cultura, las salas, los sectores y los puntos de disponibilidad de ejemplares en Minas y Lavalleja."
        />

        {locationsQuery.isLoading ? (
          <LoadingState />
        ) : (
          <>
            <LibraryMap locations={locationsQuery.data ?? []} />
            <div className="grid grid--3" style={{ marginTop: 40 }}>
              {(locationsQuery.data ?? []).map((location) => (
                <LocationCard key={location.id} location={location} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
