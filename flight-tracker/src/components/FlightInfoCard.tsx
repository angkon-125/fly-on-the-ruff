'use client';

import { FlightData } from '@/types/flight';
import {
  MapPin,
  Navigation,
  Gauge,
  Mountain,
  Globe,
  Clock,
  Plane,
  Radio,
  ArrowUpDown,
} from 'lucide-react';

interface FlightInfoCardProps {
  flight: FlightData;
  lastUpdated?: Date;
}

function formatTimestamp(epoch: number): string {
  return new Date(epoch * 1000).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function formatSpeed(ms: number | null): string {
  if (ms === null) return 'Data unavailable';
  const knots = ms * 1.944;
  const kmh = ms * 3.6;
  return `${Math.round(knots)} kts (${Math.round(kmh)} km/h)`;
}

function formatAltitude(m: number | null): string {
  if (m === null) return 'Data unavailable';
  const feet = m * 3.281;
  return `${Math.round(feet).toLocaleString()} ft (${Math.round(m).toLocaleString()} m)`;
}

function formatHeading(deg: number | null): string {
  if (deg === null) return 'Data unavailable';
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(deg / 45) % 8;
  return `${Math.round(deg)}° ${dirs[idx]}`;
}

function formatVerticalRate(rate: number | null): string {
  if (rate === null) return 'Data unavailable';
  const fpm = rate * 196.85;
  if (Math.abs(fpm) < 50) return 'Level flight';
  return `${fpm > 0 ? '↑' : '↓'} ${Math.abs(Math.round(fpm)).toLocaleString()} ft/min`;
}

interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}

function InfoRow({ icon, label, value, accent }: InfoRowProps) {
  const isUnavailable = value === 'Data unavailable';
  return (
    <div className="flex items-start gap-3 py-3 border-b border-surface-3/50 last:border-b-0">
      <div className="mt-0.5 text-accent-primary/70">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-text-muted uppercase tracking-wider">{label}</p>
        <p
          className={`mt-0.5 text-sm font-semibold truncate ${
            isUnavailable
              ? 'text-text-muted italic'
              : accent
              ? 'text-accent-primary'
              : 'text-text-primary'
          }`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

export default function FlightInfoCard({ flight, lastUpdated }: FlightInfoCardProps) {
  return (
    <div className="glass-card p-5 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4 pb-4 border-b border-surface-3/50">
        {/* Aircraft Model Badge */}
        {flight.aircraftModel && (
          <div className="mb-3 px-3 py-1.5 rounded-md bg-accent-secondary/10 border border-accent-secondary/20 inline-flex items-center gap-1.5">
            <span className="text-xs font-semibold text-accent-secondary">{flight.aircraftModel}</span>
          </div>
        )}
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent-primary/10">
          <Plane className="h-5 w-5 text-accent-primary rotate-45" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-text-primary">
            {flight.callsign || 'Unknown'}
          </h3>
          <p className="text-xs text-text-muted">ICAO24: {flight.icao24}</p>
        </div>
        <div className="ml-auto">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              flight.onGround
                ? 'bg-amber-500/10 text-amber-400'
                : 'bg-emerald-500/10 text-emerald-400'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                flight.onGround ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'
              }`}
            />
            {flight.onGround ? 'On Ground' : 'In Flight'}
          </span>
        </div>
      </div>

      {/* Data Grid */}
      <div className="space-y-0">
        <InfoRow
          icon={<MapPin className="h-4 w-4" />}
          label="Position"
          value={
            flight.latitude !== null && flight.longitude !== null
              ? `${flight.latitude.toFixed(4)}°, ${flight.longitude.toFixed(4)}°`
              : 'Data unavailable'
          }
          accent
        />
        <InfoRow
          icon={<Mountain className="h-4 w-4" />}
          label="Altitude"
          value={formatAltitude(flight.baroAltitude)}
        />
        <InfoRow
          icon={<Gauge className="h-4 w-4" />}
          label="Speed"
          value={formatSpeed(flight.velocity)}
        />
        <InfoRow
          icon={<Navigation className="h-4 w-4" />}
          label="Heading"
          value={formatHeading(flight.trueTrack)}
        />
        <InfoRow
          icon={<ArrowUpDown className="h-4 w-4" />}
          label="Vertical Rate"
          value={formatVerticalRate(flight.verticalRate)}
        />
        <InfoRow
          icon={<Globe className="h-4 w-4" />}
          label="Origin Country"
          value={flight.originCountry || 'Data unavailable'}
        />
        <InfoRow
          icon={<Radio className="h-4 w-4" />}
          label="Squawk"
          value={flight.squawk || 'Data unavailable'}
        />
        <InfoRow
          icon={<Clock className="h-4 w-4" />}
          label="Last Contact"
          value={flight.lastContact ? formatTimestamp(flight.lastContact) + ' UTC' : 'Data unavailable'}
        />
        {lastUpdated && (
          <InfoRow
            icon={<Clock className="h-4 w-4" />}
            label="Last Updated"
            value={lastUpdated.toLocaleTimeString() + ' Local'}
          />
        )}
      </div>
    </div>
  );
}
