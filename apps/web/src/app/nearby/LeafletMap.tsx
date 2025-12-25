'use client';

import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet';
import L from 'leaflet';

type LatLng = { lat: number; lon: number };

export type MapMarker = {
  id: string;
  position: LatLng;
  label?: string;
  kind?: 'self' | 'issue' | 'group';
};

export default function LeafletMap({
  center,
  markers,
  zoom = 14,
  height = 320,
}: {
  center: LatLng;
  markers: MapMarker[];
  zoom?: number;
  height?: number;
}) {
  useEffect(() => {
    // Fix default marker icons in bundlers
    const iconRetinaUrl = new URL('leaflet/dist/images/marker-icon-2x.png', import.meta.url).toString();
    const iconUrl = new URL('leaflet/dist/images/marker-icon.png', import.meta.url).toString();
    const shadowUrl = new URL('leaflet/dist/images/marker-shadow.png', import.meta.url).toString();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (L.Icon.Default as any).mergeOptions({
      iconRetinaUrl,
      iconUrl,
      shadowUrl,
    });
  }, []);

  const size = useMemo(() => ({ height, width: '100%' as const }), [height]);

  return (
    <div style={{ width: '100%', height, borderRadius: 12, overflow: 'hidden' }}>
      <MapContainer
        center={[center.lat, center.lon]}
        zoom={zoom}
        scrollWheelZoom
        style={size}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {markers.map((m) => {
          if (m.kind === 'self') {
            return (
              <CircleMarker
                key={m.id}
                center={[m.position.lat, m.position.lon]}
                radius={8}
                pathOptions={{ color: '#2563eb', fillColor: '#2563eb', fillOpacity: 0.65 }}
              >
                {m.label && <Popup>{m.label}</Popup>}
              </CircleMarker>
            );
          }

          return (
            <Marker key={m.id} position={[m.position.lat, m.position.lon]}>
              {m.label && <Popup>{m.label}</Popup>}
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
