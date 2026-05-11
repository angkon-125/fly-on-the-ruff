'use client';

import { AlertCircle, RefreshCcw, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export default function ErrorState({
  title = 'Data Unavailable',
  message = 'Flight data is currently unavailable. The aircraft may not be transmitting or the data source may be temporarily offline.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 animate-fade-in-up">
      {/* Icon */}
      <div className="relative">
        <div className="w-20 h-20 rounded-full bg-accent-danger/10 flex items-center justify-center">
          <AlertCircle className="h-10 w-10 text-accent-danger" />
        </div>
        <div className="absolute -inset-2 rounded-full border border-accent-danger/20 animate-pulse" />
      </div>

      <h3 className="mt-6 text-xl font-bold text-text-primary">{title}</h3>
      <p className="mt-2 text-sm text-text-secondary text-center max-w-md leading-relaxed">{message}</p>

      <div className="mt-8 flex items-center gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-primary/10 text-accent-primary font-semibold text-sm hover:bg-accent-primary/20 transition-colors"
          >
            <RefreshCcw className="h-4 w-4" />
            Try Again
          </button>
        )}
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface-2 text-text-secondary font-semibold text-sm hover:bg-surface-3 hover:text-text-primary transition-colors border border-surface-3"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Search
        </Link>
      </div>
    </div>
  );
}
