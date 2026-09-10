'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import FlightInfoCard from '@/components/FlightInfoCard';
import LoadingState from '@/components/LoadingState';
import ErrorState from '@/components/ErrorState';
import FlightSearchForm from '@/components/FlightSearchForm';
import { FlightData } from '@/types/flight';

const CesiumFlightMap = dynamic(() => import('@/components/CesiumFlightMap'), {
  ssr: false,
});

const REFRESH_INTERVAL = 15000;

export default function TrackPage() {
  const params = useParams();
  const flightQuery = decodeURIComponent(params.flight as string);

  const [flight, setFlight] = useState<FlightData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const fetchFlight = useCallback(async () => {
    try {
      const response = await fetch(`/api/flight/search?q=${encodeURIComponent(flightQuery)}`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Flight not found');
        setFlight(null);
      } else {
        setFlight(data.data);
        setLastUpdated(new Date());
        setError(null);
      }
    } catch (err) {
      setError('Failed to fetch flight data');
      setFlight(null);
    } finally {
      setLoading(false);
    }
  }, [flightQuery]);

  useEffect(() => {
    fetchFlight();
    const interval = setInterval(fetchFlight, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchFlight]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <FlightSearchForm initialQuery={flightQuery} />
        </div>
        <LoadingState />
      </div>
    );
  }

  if (error || !flight) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <FlightSearchForm initialQuery={flightQuery} />
        </div>
        <ErrorState
          message={error || `No flight found matching "${flightQuery}"`}
          onRetry={fetchFlight}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search Form */}
      <div className="mb-6">
        <FlightSearchForm initialQuery={flightQuery} />
      </div>

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <span className="bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent">
              Tracking
            </span>
            <span className="text-gray-400">{flight.callsign || flight.icao24}</span>
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-400 bg-white/5 border border-white/10 px-4 py-2 rounded-lg">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Auto-refresh 15s
          </div>
          <button
            onClick={fetchFlight}
            className="px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors text-sm font-medium"
          >
            Refresh Now
          </button>
        </div>
      </div>

      {/* Aircraft Model Badge */}
      {flight.aircraftModel && (
        <div className="mb-4 inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-sky-500/20 to-blue-600/20 border border-sky-500/30 rounded-lg">
          <span className="text-sky-400 font-semibold text-sm">{flight.aircraftModel}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* 3D Cesium Globe Map */}
        <div className="lg:col-span-2">
          <CesiumFlightMap flight={flight} />
        </div>

        {/* Flight Info */}
        <div className="lg:col-span-1 space-y-4">
          <FlightInfoCard flight={flight} lastUpdated={lastUpdated} />

          {/* Additional Details */}
          <div className="glass-card p-5">
            <h3 className="font-semibold text-white mb-3">Additional Details</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">ICAO 24-bit</span>
                <span className="text-white font-mono">{flight.icao24.toUpperCase()}</span>
              </div>
              {flight.squawk && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Squawk</span>
                  <span className="text-white font-mono">{flight.squawk}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-400">Position Source</span>
                <span className="text-white">
                  {flight.positionSource === 0 ? 'ADS-B' :
                   flight.positionSource === 1 ? 'ASTERIX' :
                   flight.positionSource === 2 ? 'MLAT' : 'Unknown'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">On Ground</span>
                <span className={flight.onGround ? 'text-amber-400' : 'text-green-400'}>
                  {flight.onGround ? 'Yes' : 'No'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Data Source</span>
                <span className="text-sky-400">{flight.dataSource || 'OpenSky Network'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
