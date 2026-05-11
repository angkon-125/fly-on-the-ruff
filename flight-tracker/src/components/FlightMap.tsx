'use client';

import { useEffect, useState, useCallback } from 'react';
import { FlightData } from '@/types/flight';
import 'leaflet/dist/leaflet.css';

interface FlightMapProps {
  flight?: FlightData | null;
  flights?: FlightData[];
  centerOnFlight?: boolean;
  height?: string;
}

export default function FlightMap({
  flight,
  flights = [],
  centerOnFlight = true,
  height = 'h-[500px]',
}: FlightMapProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [mapComponents, setMapComponents] = useState<any>(null);
  const [L, setL] = useState<any>(null);

  useEffect(() => {
    setIsMounted(true);

    // Dynamically import Leaflet + react-leaflet to avoid SSR issues
    Promise.all([
      import('leaflet'),
      import('react-leaflet'),
    ]).then(([leaflet, reactLeaflet]) => {
      setL(leaflet);
      setMapComponents(reactLeaflet);
    });
  }, []);

  if (!isMounted || !L || !mapComponents) {
    return (
      <div className={`${height} w-full rounded-xl bg-surface-2 shimmer flex items-center justify-center`}>
        <span className="text-text-muted text-sm">Loading map...</span>
      </div>
    );
  }

  const { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } = mapComponents;

  // Build the list of flights to render
  const allFlights = flight ? [flight, ...flights] : flights;

  // Determine center
  const center: [number, number] =
    centerOnFlight && flight?.latitude && flight?.longitude
      ? [flight.latitude, flight.longitude]
      : [25, 45];

  const zoom = centerOnFlight && flight ? 7 : 3;

  // Plane icon creator
  const createPlaneIcon = (rotation: number = 0, isMain: boolean = false) => {
    const color = isMain ? '#38bdf8' : '#818cf8';
    const size = isMain ? 32 : 20;
    return L.divIcon({
      html: `<div style="transform: rotate(${rotation}deg); color: ${color}; filter: drop-shadow(0 0 ${isMain ? '8px' : '4px'} ${color}80);">
        <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}" stroke="none">
          <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
        </svg>
      </div>`,
      className: 'custom-plane-icon',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    });
  };

  // Map recenter component
  function RecenterMap({ position, zoomLevel }: { position: [number, number]; zoomLevel: number }) {
    const map = useMap();
    useEffect(() => {
      if (position[0] && position[1]) {
        map.flyTo(position, zoomLevel, { duration: 1.5 });
      }
    }, [position[0], position[1]]);
    return null;
  }

  return (
    <div className={`${height} w-full rounded-xl overflow-hidden border border-surface-3/50 relative`}>
      <MapContainer
        center={center}
        zoom={zoom}
        className="h-full w-full"
        scrollWheelZoom={true}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {centerOnFlight && flight?.latitude && flight?.longitude && (
          <RecenterMap position={[flight.latitude, flight.longitude]} zoomLevel={zoom} />
        )}

        {allFlights.map((f, idx) => {
          if (!f.latitude || !f.longitude) return null;
          const isMain = flight && f.icao24 === flight.icao24;
          return (
            <Marker
              key={`${f.icao24}-${idx}`}
              position={[f.latitude, f.longitude]}
              icon={createPlaneIcon(f.trueTrack || 0, !!isMain)}
            >
              <Popup>
                <div className="min-w-[180px]">
                  <p className="font-bold text-sm" style={{ color: '#38bdf8' }}>
                    {f.callsign || 'N/A'}
                  </p>
                  <div className="mt-1 space-y-0.5 text-xs" style={{ color: '#94a3b8' }}>
                    <p>ICAO24: {f.icao24}</p>
                    <p>Alt: {f.baroAltitude ? `${Math.round(f.baroAltitude * 3.281).toLocaleString()} ft` : 'N/A'}</p>
                    <p>Speed: {f.velocity ? `${Math.round(f.velocity * 1.944)} kts` : 'N/A'}</p>
                    <p>Heading: {f.trueTrack ? `${Math.round(f.trueTrack)}°` : 'N/A'}</p>
                    <p>Country: {f.originCountry}</p>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
