'use client';

import { Loader2, Radar } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
  submessage?: string;
}

export default function LoadingState({
  message = 'Acquiring flight data...',
  submessage = 'Connecting to flight tracking network',
}: LoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-4 animate-fade-in">
      {/* Radar animation */}
      <div className="relative w-24 h-24 mb-8">
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-full border-2 border-accent-primary/20" />
        <div className="absolute inset-2 rounded-full border border-accent-primary/15" />
        <div className="absolute inset-4 rounded-full border border-accent-primary/10" />

        {/* Sweep */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: 'conic-gradient(from 0deg, transparent 0deg, rgba(56, 189, 248, 0.15) 60deg, transparent 60deg)',
            animation: 'radar-sweep 2s linear infinite',
          }}
        />

        {/* Center dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-3 h-3 rounded-full bg-accent-primary animate-pulse-glow" />
        </div>
      </div>

      <h3 className="text-xl font-semibold text-text-primary">{message}</h3>
      <p className="mt-2 text-sm text-text-muted">{submessage}</p>

      <div className="mt-6 flex items-center gap-2 text-accent-primary/60">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-xs font-medium">Live connection active</span>
      </div>
    </div>
  );
}
