/**
 * Modular Flight API Service
 * OpenSky Provider
 */

import {
  FlightData,
  FlightProvider,
  AircraftMetadata,
} from '@/types/flight';

// ─────────────────────────────────────────────────────────────
// OpenSky Provider
// ─────────────────────────────────────────────────────────────

class OpenSkyProvider implements FlightProvider {
  name = 'OpenSky Network';

  private baseUrl = 'https://opensky-network.org/api';

  private username?: string;
  private password?: string;

  constructor() {
    this.username = process.env.OPENSKY_USERNAME;
    this.password = process.env.OPENSKY_PASSWORD;
  }

  // ───────────────────────────────────────────────────────────
  // Generic Fetch
  // ───────────────────────────────────────────────────────────

  private async fetchOpenSky(endpoint: string): Promise<unknown> {
    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 10000);

    try {
      const headers: Record<string, string> = {
        Accept: 'application/json',
      };

      // Basic Auth
      if (this.username && this.password) {
        headers.Authorization =
          'Basic ' +
          Buffer.from(
            `${this.username}:${this.password}`
          ).toString('base64');
      }

      const response = await fetch(
        `${this.baseUrl}${endpoint}`,
        {
          method: 'GET',
          headers,
          signal: controller.signal,
          cache: 'no-store',
        }
      );

      clearTimeout(timeout);

      if (!response.ok) {
        switch (response.status) {
          case 401:
            throw new Error('Invalid OpenSky credentials');

          case 429:
            throw new Error(
              'OpenSky rate limit exceeded'
            );

          case 503:
            throw new Error(
              'OpenSky service unavailable'
            );

          default:
            throw new Error(
              `OpenSky API Error: ${response.status}`
            );
        }
      }

      return await response.json();
    } catch (error) {
      clearTimeout(timeout);

      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('OpenSky request timeout');
      }

      throw error;
    }
  }

  // ───────────────────────────────────────────────────────────
  // Aircraft Metadata
  // ───────────────────────────────────────────────────────────

  private async fetchAircraftMetadata(
    icao24: string
  ): Promise<AircraftMetadata | null> {
    try {
      // NOTE:
      // OpenSky metadata endpoint is unstable/not public in some deployments
      // You can replace this later with another provider

      const data = await this.fetchOpenSky(
        `/metadata/aircraft/icao/${icao24.toLowerCase()}`
      );

      if (!data) return null;

      return data as AircraftMetadata;
    } catch {
      return null;
    }
  }

  private buildAircraftModel(
    meta: AircraftMetadata | null
  ): string | null {
    if (!meta) return null;

    const manufacturer = meta.manufacturerName ?? '';
    const model = meta.model ?? '';

    const combined = `${manufacturer} ${model}`.trim();

    if (combined) return combined;

    return (
      meta.typeCode ??
      meta.categoryDescription ??
      null
    );
  }

  // ───────────────────────────────────────────────────────────
  // State Mapper
  // ───────────────────────────────────────────────────────────

  private mapState(state: (string | number | boolean | null | number[])[]): FlightData {
    return {
      icao24: (state?.[0] as string) ?? '',
      callsign: (state?.[1] as string)?.trim() || null,
      originCountry: (state?.[2] as string) ?? '',
      timePosition: (state?.[3] as number) ?? null,
      lastContact: (state?.[4] as number) ?? 0,
      longitude: (state?.[5] as number) ?? null,
      latitude: (state?.[6] as number) ?? null,
      baroAltitude: (state?.[7] as number) ?? null,
      onGround: (state?.[8] as boolean) ?? false,
      velocity: (state?.[9] as number) ?? null,
      trueTrack: (state?.[10] as number) ?? null,
      verticalRate: (state?.[11] as number) ?? null,
      sensors: (state?.[12] as number[]) ?? null,
      geoAltitude: (state?.[13] as number) ?? null,
      squawk: (state?.[14] as string) ?? null,
      spi: (state?.[15] as boolean) ?? false,
      positionSource: (state?.[16] as number) ?? 0,

      aircraftModel: null,
      dataSource: this.name,
    };
  }

  // ───────────────────────────────────────────────────────────
  // Search Flight
  // ───────────────────────────────────────────────────────────

  async searchFlight(
    query: string
  ): Promise<FlightData | null> {
    return this.getFlightByCallsign(query);
  }

  // ───────────────────────────────────────────────────────────
  // Get Single Flight
  // ───────────────────────────────────────────────────────────

  async getFlightByCallsign(
    callsign: string
  ): Promise<FlightData | null> {
    const data = (await this.fetchOpenSky(
      '/states/all'
    )) as { states: (string | number | boolean | null | number[])[][] | null };

    if (!data?.states || !Array.isArray(data.states)) {
      return null;
    }

    const normalized = callsign
      .trim()
      .toUpperCase();

    const state = data.states.find(
      (s: (string | number | boolean | null | number[])[]) => {
        const cs = (s?.[1] as string)?.trim()?.toUpperCase();
        const icao = (s?.[0] as string)?.toUpperCase();

        return (
          cs === normalized ||
          cs?.startsWith(normalized) ||
          icao === normalized
        );
      }
    );

    if (!state) return null;

    const flight = this.mapState(state);

    // Fetch metadata
    try {
      const metadata =
        await this.fetchAircraftMetadata(
          flight.icao24
        );

      flight.aircraftModel =
        this.buildAircraftModel(metadata);
    } catch {
      // Ignore metadata errors
    }

    return flight;
  }

  // ───────────────────────────────────────────────────────────
  // Get All Flights
  // ───────────────────────────────────────────────────────────

  async getAllFlights(): Promise<FlightData[]> {
    const data = (await this.fetchOpenSky(
      '/states/all'
    )) as { states: (string | number | boolean | null | number[])[][] | null };

    if (!data?.states || !Array.isArray(data.states)) {
      return [];
    }

    return data.states
      .filter(
        (s: (string | number | boolean | null | number[])[]) =>
          s?.[5] !== null &&
          s?.[6] !== null
      )
      .slice(0, 500)
      .map((s: (string | number | boolean | null | number[])[]) =>
        this.mapState(s)
      );
  }
}

// ─────────────────────────────────────────────────────────────
// Singleton Factory
// ─────────────────────────────────────────────────────────────

let provider: FlightProvider | null = null;

export function getFlightApiService(): FlightProvider {
  if (!provider) {
    provider = new OpenSkyProvider();
  }

  return provider;
}