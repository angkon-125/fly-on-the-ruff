'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Plane, Loader2 } from 'lucide-react';

interface FlightSearchFormProps {
  compact?: boolean;
  initialQuery?: string;
}

export default function FlightSearchForm({ compact = false, initialQuery = '' }: FlightSearchFormProps) {
  const [query, setQuery] = useState(initialQuery);
  const [isSearching, setIsSearching] = useState(false);
  const router = useRouter();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    setIsSearching(true);
    router.push(`/track/${encodeURIComponent(trimmed.toUpperCase())}`);
  };

  if (compact) {
    return (
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <input
            id="flight-search-compact"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value.toUpperCase())}
            placeholder="Search flight..."
            className="w-full rounded-lg bg-surface-2 border border-surface-3 py-2 pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary/30 transition-all"
          />
        </div>
        <button
          type="submit"
          disabled={!query.trim() || isSearching}
          className="rounded-lg bg-accent-primary/20 text-accent-primary px-3 py-2 text-sm font-medium hover:bg-accent-primary/30 transition-colors disabled:opacity-50"
        >
          {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-xl mx-auto">
      <div className="relative group">
        {/* Glow effect behind input */}
        <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-accent-primary/20 via-accent-secondary/20 to-accent-primary/20 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 blur transition-opacity duration-500" />

        <div className="relative glass-card flex items-center gap-3 p-2">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-accent-primary/10">
            <Plane className="h-5 w-5 text-accent-primary rotate-45" />
          </div>

          <input
            id="flight-search-main"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value.toUpperCase())}
            placeholder="Enter flight number or callsign (e.g. UAE123, BAW456)"
            className="flex-1 bg-transparent text-lg text-text-primary placeholder:text-text-muted focus:outline-none font-medium tracking-wide"
            autoComplete="off"
            spellCheck={false}
          />

          <button
            type="submit"
            disabled={!query.trim() || isSearching}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent-primary to-accent-secondary px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-accent-primary/25 hover:shadow-accent-primary/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed"
          >
            {isSearching ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Search className="h-4 w-4" />
                Track
              </>
            )}
          </button>
        </div>
      </div>

      <p className="mt-4 text-center text-sm text-text-muted">
        Search by ICAO callsign, flight number, or ICAO24 transponder code
      </p>
    </form>
  );
}
