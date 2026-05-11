'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { FlightData } from '@/types/flight';
import Aircraft3DModel from './Aircraft3DModel';
import AircraftInfoPopup from './AircraftInfoPopup';

interface ThreeDFlightMapProps {
  flight: FlightData;
  onFlightUpdate?: (flight: FlightData) => void;
}

export default function ThreeDFlightMap({ flight, onFlightUpdate }: ThreeDFlightMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);
  const [popupFlight, setPopupFlight] = useState<FlightData | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const prevPosition = useRef<{ lng: number; lat: number } | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;
    if (!mapboxToken) {
      console.warn('Mapbox token not set. 3D map will not render properly.');
    }

    mapboxgl.accessToken = mapboxToken;

    const newMap = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [flight.longitude || 0, flight.latitude || 0],
      zoom: 7,
      pitch: 60,
      bearing: 0,
      antialias: true,
    });

    newMap.on('load', () => {
      // Add 3D terrain
      newMap.addSource('mapbox-dem', {
        type: 'raster-dem',
        url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
        tileSize: 512,
        maxzoom: 14,
      });
      newMap.setTerrain({ source: 'mapbox-dem', exaggeration: 1.5 });

      // Add 3D buildings
      const layers = newMap.getStyle().layers;
      const labelLayerId = layers?.find(
        (layer) => layer.type === 'symbol' && layer.layout?.['text-field']
      )?.id;

      if (labelLayerId) {
        newMap.addLayer({
          id: '3d-buildings',
          source: 'composite',
          'source-layer': 'building',
          filter: ['==', 'extrude', 'true'],
          type: 'fill-extrusion',
          minzoom: 14,
          paint: {
            'fill-extrusion-color': '#1e293b',
            'fill-extrusion-height': ['get', 'height'],
            'fill-extrusion-base': ['get', 'min_height'],
            'fill-extrusion-opacity': 0.6,
          },
        }, labelLayerId);
      }

      setMapLoaded(true);
    });

    map.current = newMap;

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      newMap.remove();
      map.current = null;
    };
  }, [mapboxToken]);

  // Animate aircraft position smoothly
  const animateMarker = useCallback((startLng: number, startLat: number, endLng: number, endLat: number, duration: number = 2000) => {
    const startTime = performance.now();

    const step = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);

      const currentLng = startLng + (endLng - startLng) * eased;
      const currentLat = startLat + (endLat - startLat) * eased;

      if (markerRef.current) {
        markerRef.current.setLngLat([currentLng, currentLat]);
      }

      if (map.current && progress < 1) {
        map.current.setCenter([currentLng, currentLat]);
      }

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(step);
      }
    };

    animationFrameRef.current = requestAnimationFrame(step);
  }, []);

  // Update marker when flight data changes
  useEffect(() => {
    if (!map.current || !mapLoaded || !flight.latitude || !flight.longitude) return;

    const lng = flight.longitude;
    const lat = flight.latitude;

    if (markerRef.current) {
      // Smooth animation from previous position
      if (prevPosition.current) {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        animateMarker(
          prevPosition.current.lng,
          prevPosition.current.lat,
          lng,
          lat,
          1500
        );
      } else {
        markerRef.current.setLngLat([lng, lat]);
      }
    } else {
      // Create marker element
      const el = document.createElement('div');
      el.className = 'aircraft-3d-marker-container';

      // Create root for React component
      const root = document.createElement('div');
      el.appendChild(root);

      markerRef.current = new mapboxgl.Marker({
        element: el,
        anchor: 'center',
        rotationAlignment: 'map',
      })
        .setLngLat([lng, lat])
        .addTo(map.current);

      // Add click handler
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        setPopupFlight(flight);
      });
    }

    prevPosition.current = { lng, lat };

    // Update bearing to follow aircraft heading
    if (flight.trueTrack !== null && flight.trueTrack !== undefined) {
      map.current.rotateTo(flight.trueTrack, { duration: 1500 });
    }
  }, [flight, mapLoaded, animateMarker]);

  // Update marker content when flight changes
  useEffect(() => {
    if (!markerRef.current) return;

    const el = markerRef.current.getElement();
    const container = el.querySelector('.aircraft-3d-marker-container');
    if (container) {
      // Clear and re-render the 3D model
      container.innerHTML = '';
      const modelDiv = document.createElement('div');
      // We can't easily render React inside a DOM element created by Mapbox
      // So we use the CSS-based 3D model approach
      modelDiv.innerHTML = `
        <div class="aircraft-3d-wrapper" style="transform: rotate(${flight.trueTrack || 0}deg)">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="planeGrad" x1="20" y1="2" x2="20" y2="38" gradientUnits="userSpaceOnUse">
                <stop stop-color="#38bdf8"/>
                <stop offset="1" stop-color="#0284c7"/>
              </linearGradient>
              <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2" result="blur"/>
                <feMerge>
                  <feMergeNode in="blur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            <path d="M20 2L22 14H18L20 2Z" fill="url(#planeGrad)" filter="url(#glow)"/>
            <path d="M20 14L32 20H28L20 16V24L12 20H8L20 14Z" fill="url(#planeGrad)" filter="url(#glow)"/>
            <path d="M19 24H21L22 38H18L19 24Z" fill="url(#planeGrad)" filter="url(#glow)"/>
            <circle cx="20" cy="20" r="3" fill="#0ea5e9" opacity="0.8"/>
          </svg>
        </div>
      `;
      container.appendChild(modelDiv);
    }
  }, [flight]);

  return (
    <div className="relative w-full h-[600px] rounded-xl overflow-hidden border border-gray-700 shadow-2xl">
      <div ref={mapContainer} className="w-full h-full" />

      {/* Popup overlay */}
      {popupFlight && (
        <AircraftInfoPopup
          flight={popupFlight}
          onClose={() => setPopupFlight(null)}
        />
      )}

      {/* Map attribution overlay */}
      <div className="absolute bottom-2 left-2 text-[10px] text-gray-400 bg-black/50 px-2 py-1 rounded">
        Map: Mapbox | Data: OpenStreetMap contributors
      </div>

      {/* Altitude indicator */}
      {flight.baroAltitude !== null && (
        <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm border border-gray-700 rounded-lg px-3 py-2 text-xs text-white">
          <div className="font-semibold text-sky-400">Altitude</div>
          <div>{Math.round(flight.baroAltitude).toLocaleString()} ft</div>
        </div>
      )}
    </div>
  );
}
