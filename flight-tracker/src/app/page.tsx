'use client';

import FlightSearchForm from '@/components/FlightSearchForm';
import { Radar, Globe, Plane, MapPin } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-[calc(100vh-4rem)] dot-grid">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        {/* Hero Section */}
        <div className="text-center mb-12 animate-fade-in-up">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-accent-primary/30 blur-3xl rounded-full" />
              <div className="relative bg-surface-1 border border-accent-primary/30 p-4 rounded-2xl shadow-2xl shadow-accent-primary/20">
                <Radar className="h-12 w-12 text-accent-primary" />
              </div>
            </div>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold gradient-text mb-4">
            3D Flight Tracker
          </h1>
          <p className="text-xl text-text-secondary max-w-2xl mx-auto">
            Track any flight in real-time on a 3D interactive map. Search by flight number or callsign and watch aircraft move with realistic 3D visualization.
          </p>
        </div>

        {/* Search Form */}
        <div className="mb-16 animate-fade-in-up delay-100">
          <FlightSearchForm />
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto animate-fade-in-up delay-200">
          <div className="glass-card p-6 text-center hover:border-accent-primary/30 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-accent-primary/10 flex items-center justify-center mx-auto mb-4">
              <Globe className="h-6 w-6 text-accent-primary" />
            </div>
            <h3 className="font-semibold text-text-primary mb-2">3D Globe View</h3>
            <p className="text-text-muted text-sm">
              Real-time 3D terrain visualization with mountains and buildings
            </p>
          </div>

          <div className="glass-card p-6 text-center hover:border-accent-primary/30 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-accent-secondary/10 flex items-center justify-center mx-auto mb-4">
              <Plane className="h-6 w-6 text-accent-secondary" />
            </div>
            <h3 className="font-semibold text-text-primary mb-2">3D Aircraft Models</h3>
            <p className="text-text-muted text-sm">
              Realistic 3D aircraft markers with heading rotation and altitude colors
            </p>
          </div>

          <div className="glass-card p-6 text-center hover:border-accent-primary/30 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-accent-success/10 flex items-center justify-center mx-auto mb-4">
              <MapPin className="h-6 w-6 text-accent-success" />
            </div>
            <h3 className="font-semibold text-text-primary mb-2">Live Tracking</h3>
            <p className="text-text-muted text-sm">
              Auto-refresh every 15 seconds with smooth position animation
            </p>
          </div>
        </div>

        {/* How It Works */}
        <div className="mt-16 max-w-3xl mx-auto text-center animate-fade-in-up delay-300">
          <h2 className="text-2xl font-bold text-text-primary mb-6">How It Works</h2>
          <div className="glass-card p-6 text-left">
            <ol className="space-y-4">
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-accent-primary text-white flex items-center justify-center font-bold text-sm">1</span>
                <div>
                  <p className="text-text-primary font-medium">Enter a flight number</p>
                  <p className="text-text-muted text-sm">Try callsigns like UAE123, BAW456, or AAL789</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-accent-primary text-white flex items-center justify-center font-bold text-sm">2</span>
                <div>
                  <p className="text-text-primary font-medium">View on 3D map</p>
                  <p className="text-text-muted text-sm">Watch the aircraft on an interactive 3D globe with terrain</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-accent-primary text-white flex items-center justify-center font-bold text-sm">3</span>
                <div>
                  <p className="text-text-primary font-medium">Track details</p>
                  <p className="text-text-muted text-sm">See aircraft model, altitude, speed, heading, and more</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-accent-primary text-white flex items-center justify-center font-bold text-sm">4</span>
                <div>
                  <p className="text-text-primary font-medium">Auto-refresh</p>
                  <p className="text-text-muted text-sm">Position updates automatically every 15 seconds with smooth animation</p>
                </div>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
