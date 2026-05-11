// ─── Core Flight Data ──────────────────────────────────────────────
export interface FlightData {
  icao24: string;
  callsign: string | null;
  originCountry: string;
  timePosition: number | null;
  lastContact: number;
  longitude: number | null;
  latitude: number | null;
  baroAltitude: number | null;
  onGround: boolean;
  velocity: number | null;
  trueTrack: number | null;
  verticalRate: number | null;
  sensors: number[] | null;
  geoAltitude: number | null;
  squawk: string | null;
  spi: boolean;
  positionSource: number;
  aircraftModel: string | null;
  dataSource: string | null;
}

export interface AircraftMetadata {
  icao24: string;
  registration: string | null;
  manufacturerName: string | null;
  manufacturerIcao: string | null;
  model: string | null;
  typeCode: string | null;
  serialNumber: string | null;
  lineNumber: string | null;
  icaoAircraftClass: string | null;
  operator: string | null;
  operatorCallsign: string | null;
  operatorIcao: string | null;
  operatorIata: string | null;
  owner: string | null;
  categoryDescription: string | null;
}

// ─── OpenSky API Response ──────────────────────────────────────────
export interface FlightStateResponse {
  time: number;
  states: FlightData[] | null;
}

// ─── Airport Info ──────────────────────────────────────────────────
export interface Airport {
  icao: string;
  iata: string;
  name: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
}

// ─── Route (Departure → Arrival) ───────────────────────────────────
export interface RouteInfo {
  departure: Airport | null;
  arrival: Airport | null;
}

// ─── Database Search History ───────────────────────────────────────
export interface SearchHistoryItem {
  id: string;
  flightNumber: string | null;
  callsign: string | null;
  searchedAt: string;
  lastKnownLatitude: number | null;
  lastKnownLongitude: number | null;
  lastKnownAltitude: number | null;
  lastKnownSpeed: number | null;
  lastKnownHeading: number | null;
  originCountry: string | null;
  aircraftModel: string | null;
}

// ─── API Response Wrapper ──────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  details?: string;
}

// ─── Flight Provider Interface (for modular API layer) ─────────────
export interface FlightProvider {
  name: string;
  searchFlight(query: string): Promise<FlightData | null>;
  getFlightByCallsign(callsign: string): Promise<FlightData | null>;
  getAllFlights(): Promise<FlightData[]>;
}
