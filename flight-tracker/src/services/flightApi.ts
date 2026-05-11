/**
 * Modular Flight API Service
 *
 * Currently uses OpenSky Network.
 * To swap providers, implement the FlightProvider interface
 * and change the provider in getFlightApiService().
 */

import { FlightData, FlightProvider, AircraftMetadata } from '@/types/flight';

// ─── OpenSky Network Provider ──────────────────────────────────────
class OpenSkyProvider implements FlightProvider {
  name = 'OpenSky Network';
  private baseUrl = 'https://opensky-network.org/api';
  private auth: string | null = null;

  constructor() {
    const username = process.env.OPENSKY_USERNAME;
    const password = process.env.OPENSKY_PASSWORD;

    if (username && password) {
      this.auth =
        'Basic ' + Buffer.from(`${username}:${password}`).toString('base64');
    }
  }

  private async fetchOpenSky(endpoint: string): Promise<any> {
    const headers: HeadersInit = {};
    if (this.auth) {
      headers['Authorization'] = this.auth;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      headers,
      next: { revalidate: 15 },
    });

    if (!response.ok) {
      if (response.status === 429) {
        throw new Error('API rate limit exceeded. Please wait before trying again.');
      }
      throw new Error(`OpenSky API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  private async fetchAircraftMetadata(icao24: string): Promise<AircraftMetadata | null> {
    try {
      const data = await this.fetchOpenSky(`/metadata/aircraft/icao/${icao24.toLowerCase()}`);
      if (!data) return null;
      return data as AircraftMetadata;
    } catch {
      // Metadata may not be available for all aircraft
      return null;
    }
  }

  private buildAircraftModel(meta: AircraftMetadata | null): string | null {
    if (!meta) return null;
    const parts: string[] = [];
    if (meta.manufacturerName) parts.push(meta.manufacturerName);
    if (meta.model) parts.push(meta.model);
    if (parts.length > 0) return parts.join(' ');
    if (meta.typeCode) return meta.typeCode;
    if (meta.categoryDescription) return meta.categoryDescription;
    return null;
  }

  private mapState(state: any[]): FlightData {
    return {
      icao24: state[0],
      callsign: state[1]?.trim() || null,
      originCountry: state[2],
      timePosition: state[3],
      lastContact: state[4],
      longitude: state[5],
      latitude: state[6],
      baroAltitude: state[7],
      onGround: state[8],
      velocity: state[9],
      trueTrack: state[10],
      verticalRate: state[11],
      sensors: state[12],
      geoAltitude: state[13],
      squawk: state[14],
      spi: state[15],
      positionSource: state[16],
      aircraftModel: null,
      dataSource: 'OpenSky Network',
    };
  }

  async searchFlight(query: string): Promise<FlightData | null> {
    return this.getFlightByCallsign(query);
  }

  async getFlightByCallsign(callsign: string): Promise<FlightData | null> {
    const data = await this.fetchOpenSky('/states/all');
    if (!data?.states) return null;

    const normalized = callsign.toUpperCase().trim();

    // Search by callsign first, then by ICAO24 transponder code
    const state = data.states.find(
      (s: any[]) =>
        s[1]?.trim().toUpperCase() === normalized ||
        s[1]?.trim().toUpperCase().startsWith(normalized) ||
        s[0].toUpperCase() === normalized
    );

    if (!state) return null;

    const flight = this.mapState(state);

    // Fetch aircraft metadata in background
    try {
      const meta = await this.fetchAircraftMetadata(flight.icao24);
      flight.aircraftModel = this.buildAircraftModel(meta);
    } catch {
      // Keep aircraftModel as null if metadata fetch fails
    }

    return flight;
  }

  async getAllFlights(): Promise<FlightData[]> {
    const data = await this.fetchOpenSky('/states/all');
    if (!data?.states) return [];

    const flights = data.states
      .filter((s: any[]) => s[5] !== null && s[6] !== null)
      .slice(0, 500) // Limit to prevent overloading the map
      .map((s: any[]) => this.mapState(s));

    // Note: aircraftModel is not fetched for bulk getAllFlights to avoid rate limits
    // Individual track page fetches metadata per aircraft
    return flights;
  }
}

// ─── Stub Providers (for future swap) ──────────────────────────────
// class AviationstackProvider implements FlightProvider { ... }
// class FlightAwareProvider implements FlightProvider { ... }
// class ADSBExchangeProvider implements FlightProvider { ... }

// ─── Singleton Factory ─────────────────────────────────────────────
let provider: FlightProvider | null = null;

export function getFlightApiService(): FlightProvider {
  if (!provider) {
    // Swap this line to change provider
    provider = new OpenSkyProvider();
  }
  return provider;
}
