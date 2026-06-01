import { useQuery } from '@tanstack/react-query';
import { LibraryMap } from '../../components/maps/LibraryMap';
import { LocationCard } from '../../components/public/LocationCard';
import { LoadingState } from '../../components/ui/LoadingState';
import { catalogService } from '../../services/catalogService';

export function LocationsPage() {
  const locationsQuery = useQuery({ queryKey: ['public-locations'], queryFn: catalogService.locations });
  return (
    <section className="section">
      <div className="container">
        <div className="page-title" style={{ marginBottom: 24 }}><h1>Ubicaciones</h1><p>Encontrá la Casa de la Cultura, salas, sectores y puntos de disponibilidad de ejemplares.</p></div>
        {locationsQuery.isLoading ? <LoadingState /> : <><LibraryMap locations={locationsQuery.data ?? []} /><div className="event-grid" style={{ marginTop: 24 }}>{(locationsQuery.data ?? []).map((location) => <LocationCard key={location.id} location={location} />)}</div></>}
      </div>
    </section>
  );
}