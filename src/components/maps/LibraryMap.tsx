import { useMemo } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer, useMapEvents } from 'react-leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { Button, Text } from '@fluentui/react-components';
import { appConfig } from '../../lib/config';
import type { Location } from '../../types';

type Coordinates = { latitude: number; longitude: number };

delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function CoordinatePicker({ onPick }: { onPick?: (coordinates: Coordinates) => void }) {
  useMapEvents({
    click(event) {
      onPick?.({ latitude: event.latlng.lat, longitude: event.latlng.lng });
    },
  });
  return null;
}

interface LibraryMapProps {
  locations: Location[];
  height?: number;
  selectable?: boolean;
  onSelectCoordinates?: (coordinates: Coordinates) => void;
}

export function LibraryMap({ locations, height = 380, selectable = false, onSelectCoordinates }: LibraryMapProps) {
  const markerLocations = locations.filter((location) => location.latitude != null && location.longitude != null);
  const center = useMemo<[number, number]>(() => {
    const first = markerLocations[0];
    return first?.latitude != null && first?.longitude != null
      ? [first.latitude, first.longitude]
      : [appConfig.defaultMapLat, appConfig.defaultMapLng];
  }, [markerLocations]);

  return (
    <div className="library-map" style={{ minHeight: height }} aria-label="Mapa de ubicaciones de la biblioteca">
      <MapContainer center={center} zoom={appConfig.defaultMapZoom} scrollWheelZoom={false} style={{ minHeight: height }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {selectable ? <CoordinatePicker onPick={onSelectCoordinates} /> : null}
        {markerLocations.map((location) => (
          <Marker key={location.id} position={[location.latitude as number, location.longitude as number]}>
            <Popup>
              <div style={{ display: 'grid', gap: 6, minWidth: 210 }}>
                <Text weight="semibold">{location.name}</Text>
                {location.address ? <Text size={200}>{location.address}</Text> : null}
                {location.hours ? <Text size={200}>{location.hours}</Text> : null}
                <Text size={200}>{location.available_copies_count ?? 0} ejemplares disponibles</Text>
                <Button as="a" href={`/ubicaciones#ubicacion-${location.id}`} size="small" appearance="primary">Ver detalle</Button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}