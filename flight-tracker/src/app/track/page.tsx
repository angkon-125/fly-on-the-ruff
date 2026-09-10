'use client';

import { useEffect, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { FlightData } from '@/types/flight';
import { Loader2 } from 'lucide-react';

const CesiumFlightMap = dynamic(() => import('@/components/CesiumFlightMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-zinc-50">
      <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
    </div>
  ),
});

export default function TrackPage() {
  const [flights, setFlights] = useState<FlightData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFlights = useCallback(async () => {
    try {
      const response = await fetch('/api/flight/all');
      if (!response.ok) throw new Error('Failed to fetch flights');
      const data = await response.json();
      setFlights(data.data || []);
      setError(null);
    } catch (err) {
      console.error('Error:', err);
      setError('Failed to load live flights. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const performFetch = async () => {
      if (!isMounted) return;
      await fetchFlights();
    };

    performFetch();
    const interval = setInterval(fetchFlights, 15000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [fetchFlights]);

  if (loading && flights.length === 0) {
    return (
      <div className="flex h-[calc(100vh-64px)] w-full flex-col items-center justify-center bg-zinc-50">
        <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
        <p className="mt-4 text-zinc-600 font-medium">Loading live flight data...</p>
      </div>
    );
  }

  return (
    <div className="relative h-[calc(100vh-64px)] w-full">
      {error && (
        <div className="absolute top-4 left-1/2 z-[1000] -translate-x-1/2 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 shadow-lg border border-red-100">
          {error}
        </div>
      )}
      
      <div className="absolute top-4 right-4 z-[1000] rounded-lg bg-white/90 p-3 shadow-lg backdrop-blur-sm border border-zinc-200 dark:bg-zinc-900/90 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="flex h-3 w-3 rounded-full bg-green-500 animate-pulse" />
          <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            {flights.length} Flights Live
          </span>
        </div>
      </div>

      <CesiumFlightMap flights={flights} centerOnFlight={false} />
    </div>
  );
}
