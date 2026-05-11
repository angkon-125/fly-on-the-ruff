'use client';

import { SearchHistoryItem } from '@/types/flight';
import { Clock, MapPin, Gauge, Navigation, Globe, Plane, ExternalLink } from 'lucide-react';
import Link from 'next/link';

interface DashboardTableProps {
  history: SearchHistoryItem[];
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function DashboardTable({ history }: DashboardTableProps) {
  if (history.length === 0) {
    return (
      <div className="glass-card p-12 text-center animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-surface-2 flex items-center justify-center mx-auto mb-4">
          <Plane className="h-8 w-8 text-text-muted rotate-45" />
        </div>
        <h3 className="text-lg font-semibold text-text-primary">No searches yet</h3>
        <p className="mt-2 text-sm text-text-muted max-w-sm mx-auto">
          Search for a flight to start building your tracking history.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-xl bg-accent-primary/10 text-accent-primary font-semibold text-sm hover:bg-accent-primary/20 transition-colors"
        >
          Search a Flight
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3 animate-fade-in-up">
      {/* Table header (desktop) */}
      <div className="hidden lg:grid lg:grid-cols-8 gap-4 px-5 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">
        <div className="col-span-2">Flight</div>
        <div>Position</div>
        <div>Altitude</div>
        <div>Speed</div>
        <div>Heading</div>
        <div>Country</div>
        <div>Searched</div>
      </div>

      {/* Rows */}
      {history.map((item, i) => (
        <Link
          key={item.id}
          href={`/track/${encodeURIComponent(item.callsign || item.flightNumber || '')}`}
          className="block glass-card p-4 lg:p-5 hover:border-accent-primary/30 transition-all duration-200 group"
          style={{ animationDelay: `${i * 50}ms` }}
        >
          {/* Mobile layout */}
          <div className="lg:hidden space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-accent-primary/10 flex items-center justify-center">
                  <Plane className="h-4 w-4 text-accent-primary rotate-45" />
                </div>
                <div>
                  <p className="font-bold text-text-primary">
                    {item.callsign || item.flightNumber || 'Unknown'}
                  </p>
                  <p className="text-xs text-text-muted">{item.originCountry || '—'}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-text-muted">
                <Clock className="h-3 w-3" />
                {timeAgo(item.searchedAt)}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-text-secondary">
                <MapPin className="h-3 w-3 text-accent-primary/60" />
                {item.lastKnownLatitude && item.lastKnownLongitude
                  ? `${item.lastKnownLatitude.toFixed(2)}°, ${item.lastKnownLongitude.toFixed(2)}°`
                  : '—'}
              </div>
              <div className="flex items-center gap-1.5 text-text-secondary">
                <Gauge className="h-3 w-3 text-accent-primary/60" />
                {item.lastKnownSpeed ? `${Math.round(item.lastKnownSpeed * 1.944)} kts` : '—'}
              </div>
            </div>
          </div>

          {/* Desktop layout */}
          <div className="hidden lg:grid lg:grid-cols-8 gap-4 items-center">
            <div className="col-span-2 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-accent-primary/10 flex items-center justify-center group-hover:bg-accent-primary/20 transition-colors">
                <Plane className="h-4 w-4 text-accent-primary rotate-45" />
              </div>
              <div>
                <p className="font-bold text-text-primary group-hover:text-accent-primary transition-colors">
                  {item.callsign || item.flightNumber || 'Unknown'}
                </p>
                {item.flightNumber && item.callsign && item.flightNumber !== item.callsign && (
                  <p className="text-xs text-text-muted">Searched: {item.flightNumber}</p>
                )}
              </div>
            </div>

            <div className="text-sm text-text-secondary">
              {item.lastKnownLatitude && item.lastKnownLongitude
                ? `${item.lastKnownLatitude.toFixed(2)}°, ${item.lastKnownLongitude.toFixed(2)}°`
                : '—'}
            </div>

            <div className="text-sm text-text-secondary">
              {item.lastKnownAltitude
                ? `${Math.round(item.lastKnownAltitude * 3.281).toLocaleString()} ft`
                : '—'}
            </div>

            <div className="text-sm text-text-secondary">
              {item.lastKnownSpeed
                ? `${Math.round(item.lastKnownSpeed * 1.944)} kts`
                : '—'}
            </div>

            <div className="text-sm text-text-secondary">
              {item.lastKnownHeading ? `${Math.round(item.lastKnownHeading)}°` : '—'}
            </div>

            <div className="text-sm text-text-secondary">
              {item.originCountry || '—'}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-text-muted">{timeAgo(item.searchedAt)}</span>
              <ExternalLink className="h-4 w-4 text-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
