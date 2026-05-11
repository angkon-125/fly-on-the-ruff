'use client';

import { FlightData } from '@/types/flight';
import { X, Plane, Navigation, Gauge, Mountain, Globe, Clock, Tag } from 'lucide-react';

interface AircraftInfoPopupProps {
  flight: FlightData;
  onClose: () => void;
}

export default function AircraftInfoPopup({ flight, onClose }: AircraftInfoPopupProps) {
  const formatAltitude = (alt: number | null) => {
    if (alt === null || alt === undefined) return 'Unavailable';
    return `${Math.round(alt).toLocaleString()} ft`;
  };

  const formatSpeed = (speed: number | null) => {
    if (speed === null || speed === undefined) return 'Unavailable';
    return `${Math.round(speed * 1.944)} kts`;
  };

  const formatHeading = (heading: number | null) => {
    if (heading === null || heading === undefined) return 'Unavailable';
    const normalized = ((heading % 360) + 360) % 360;
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(normalized / 22.5) % 16;
    return `${Math.round(normalized)}° ${directions[index]}`;
  };

  const formatCoordinate = (coord: number | null) => {
    if (coord === null || coord === undefined) return 'Unavailable';
    return coord.toFixed(5);
  };

  return (
    <div className="absolute top-4 left-4 z-50 w-80 max-w-[90vw]">
      <div className="glass-card p-5 animate-fade-in">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg">
              <Plane className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                {flight.callsign || flight.icao24.toUpperCase()}
              </h3>
              <p className="text-xs text-gray-400 font-mono">{flight.icao24.toUpperCase()}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close popup"
            className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Aircraft Model */}
        <div className="mb-4 p-3 rounded-lg bg-white/5 border border-white/10">
          <div className="flex items-center gap-2 text-sky-400 mb-1">
            <Tag className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">Aircraft Model</span>
          </div>
          <p className="text-white font-medium">
            {flight.aircraftModel || 'Aircraft model unavailable'}
          </p>
        </div>

        {/* Flight Details Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="p-3 rounded-lg bg-white/5">
            <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-1">
              <Navigation className="h-3.5 w-3.5" />
              <span>Position</span>
            </div>
            <p className="text-sm text-white font-mono">
              {formatCoordinate(flight.latitude)}, {formatCoordinate(flight.longitude)}
            </p>
          </div>

          <div className="p-3 rounded-lg bg-white/5">
            <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-1">
              <Mountain className="h-3.5 w-3.5" />
              <span>Altitude</span>
            </div>
            <p className="text-sm text-white font-medium">{formatAltitude(flight.baroAltitude)}</p>
          </div>

          <div className="p-3 rounded-lg bg-white/5">
            <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-1">
              <Gauge className="h-3.5 w-3.5" />
              <span>Speed</span>
            </div>
            <p className="text-sm text-white font-medium">{formatSpeed(flight.velocity)}</p>
          </div>

          <div className="p-3 rounded-lg bg-white/5">
            <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-1">
              <Navigation className="h-3.5 w-3.5" style={{ transform: `rotate(${flight.trueTrack || 0}deg)` }} />
              <span>Heading</span>
            </div>
            <p className="text-sm text-white font-medium">{formatHeading(flight.trueTrack)}</p>
          </div>
        </div>

        {/* Additional Info */}
        <div className="space-y-2 border-t border-white/10 pt-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-gray-400 text-xs">
              <Globe className="h-3.5 w-3.5" />
              <span>Origin Country</span>
            </div>
            <span className="text-sm text-white">{flight.originCountry || 'Unavailable'}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-gray-400 text-xs">
              <Clock className="h-3.5 w-3.5" />
              <span>Last Contact</span>
            </div>
            <span className="text-sm text-white">
              {new Date(flight.lastContact * 1000).toLocaleTimeString()}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-gray-400 text-xs">
              <Tag className="h-3.5 w-3.5" />
              <span>Data Source</span>
            </div>
            <span className="text-sm text-sky-400">{flight.dataSource || 'OpenSky Network'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
