# Live Flight Route Tracker Dashboard (3D Edition)

A full-stack web application for tracking flights in real-time on a **3D interactive map**. Search by flight number or aircraft callsign and watch the airplane's live position with realistic 3D visualization.

## Tech Stack

- **Frontend**: Next.js 16 + TypeScript + Tailwind CSS
- **3D Map**: Mapbox GL JS with 3D terrain and custom markers
- **Backend**: Next.js API Routes
- **Database**: SQLite (Prisma ORM) — easily switchable to PostgreSQL/SQL Server
- **Flight Data**: OpenSky Network API (modular design for easy swapping)
- **Icons**: Lucide React

## Key Features

### 3D Flight Tracking
- **Real-time 3D globe visualization** using Mapbox GL JS
- **3D aircraft models** with heading rotation
- **Terrain elevation** display (mountains appear in 3D)
- **Smooth position animation** between updates
- **Altitude-aware visualization** (color changes by altitude)
- **Auto-refresh** every 15 seconds

### Aircraft Information
- **Flight number / callsign** tracking
- **Aircraft model names** (e.g., Airbus A320, Boeing 777)
- **Real-time position** (latitude/longitude)
- **Altitude** in feet
- **Speed** in knots
- **Heading** with compass direction
- **Origin country**
- **Last updated timestamp**
- **Data source** attribution

### Search History
- Automatic history saving (no login required)
- Dashboard with aircraft model information
- Clear/delete history options
- Quick re-search from history

### Data Policy
- ✅ **No fake data** — all data comes from real ADS-B transponders
- ✅ **No fake aircraft models** — shows "Aircraft model unavailable" when not in database
- ✅ **No authentication** — open access
- ✅ **Modular API layer** — easily swap to FlightAware, Aviationstack, or ADS-B Exchange

## Project Structure

```
flight-tracker/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── flight/
│   │   │   │   ├── route.ts           # Get flight by callsign
│   │   │   │   ├── search/route.ts    # Search flights
│   │   │   │   └── all/route.ts       # Get all flights
│   │   │   └── history/route.ts       # Search history API
│   │   ├── dashboard/page.tsx         # History dashboard
│   │   ├── track/[flight]/page.tsx    # 3D tracking page
│   │   ├── layout.tsx
│   │   └── page.tsx                   # Home search page
│   ├── components/
│   │   ├── ThreeDFlightMap.tsx        # 3D Mapbox GL JS map
│   │   ├── Aircraft3DModel.tsx        # 3D aircraft marker
│   │   ├── AircraftInfoPopup.tsx      # Aircraft info popup
│   │   ├── FlightSearchForm.tsx       # Search input component
│   │   ├── FlightInfoCard.tsx         # Flight details card
│   │   ├── DashboardTable.tsx         # History table
│   │   ├── LoadingState.tsx           # Loading spinner
│   │   └── ErrorState.tsx             # Error display
│   ├── lib/
│   │   ├── prisma.ts                  # Prisma client singleton
│   │   └── db.ts                      # Database operations
│   ├── services/
│   │   ├── flightApi.ts               # OpenSky API service
│   │   └── historyService.ts          # History DB service
│   └── types/
│       └── flight.ts                  # TypeScript types
├── prisma/
│   └── schema.prisma                  # Database schema
└── .env                               # Environment variables
```

## Pages

- `/` — Home page with flight search
- `/track/[flight]` — Live 3D tracking page with interactive globe
- `/dashboard` — Recent search history with aircraft details

## Setup Instructions

### 1. Prerequisites

- Node.js 20+
- npm or yarn

### 2. Install Dependencies

```bash
cd flight-tracker
npm install
```

### 3. Environment Variables

Create a `.env` file in the project root:

```env
# SQLite Database (for development)
DATABASE_URL=file:./dev.db

# OpenSky Network API Credentials (optional - for higher rate limits)
OPENSKY_USERNAME=your_opensky_username
OPENSKY_PASSWORD=your_opensky_password

# Mapbox GL JS Access Token (required for 3D map)
# Get a free token at https://account.mapbox.com/access-tokens
NEXT_PUBLIC_MAPBOX_TOKEN=your_mapbox_token_here

# App Configuration
NEXT_PUBLIC_APP_NAME=Live Flight Route Tracker
NEXT_PUBLIC_REFRESH_INTERVAL=15000
```

### 4. Database Setup

Initialize the database:

```bash
npx prisma generate
npx prisma db push
```

### 5. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Get a Mapbox Token (Required for 3D Map)

The 3D map requires a Mapbox access token:

1. Create a free account at [Mapbox](https://account.mapbox.com/auth/signup/)
2. Go to [Access Tokens](https://account.mapbox.com/access-tokens/)
3. Copy your default public token or create a new one
4. Add it to your `.env` file as `NEXT_PUBLIC_MAPBOX_TOKEN`

## OpenSky API Credentials (Optional)

The OpenSky Network API works without authentication but with lower rate limits:

- **Anonymous**: 100 requests per day per IP
- **Authenticated**: 1000 requests per day

To get authenticated access:
1. Create an account at https://opensky-network.org
2. Add credentials to `.env`
3. Restart the development server

## Swapping Flight Data Providers

The API layer is modular. To use a different provider:

1. Create a new provider class implementing `FlightProvider` interface in `src/services/flightApi.ts`
2. Update the `getFlightApiService()` factory function

Supported providers you can integrate:
- **FlightAware AeroAPI** — https://flightaware.com/commercial/aeroapi
- **Aviationstack** — https://aviationstack.com
- **ADS-B Exchange** — https://www.adsbexchange.com

## Aircraft Model Data

Aircraft model names are fetched from the OpenSky Network aircraft metadata database using the ICAO24 transponder code. If the model is not available:

- The UI displays **"Aircraft model unavailable"**
- This is the correct behavior — we never fake aircraft data

## Database Model

```prisma
model FlightSearchHistory {
  id                 String   @id @default(uuid())
  flightNumber       String?
  callsign           String?
  aircraftModel      String?  // e.g., "Airbus A320", "Boeing 777"
  searchedAt         DateTime @default(now())
  lastKnownLatitude  Float?
  lastKnownLongitude Float?
  lastKnownAltitude  Float?
  lastKnownSpeed     Float?
  lastKnownHeading   Float?
  originCountry      String?
}
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/flight/search?q=BA283` | GET | Search for a flight |
| `/api/flight?callsign=BA283` | GET | Get flight by callsign |
| `/api/flight/all` | GET | Get all flights (limited to 500) |
| `/api/history` | GET | Get search history |
| `/api/history` | DELETE | Clear all history |

## 3D Map Features

### Terrain Visualization
- 3D mountains and elevation using Mapbox terrain layer
- Building extrusion in urban areas
- Dark theme optimized for flight tracking

### Aircraft Markers
- 3D-styled SVG aircraft icons
- **Heading rotation**: Aircraft rotates based on true track
- **Altitude colors**: Different colors for different altitudes
- **Smooth animation**: Position updates animate smoothly between points

### Interactive Controls
- Click aircraft to view info popup
- Map auto-rotates to follow aircraft heading
- Zoom, pitch, and rotate freely
- Altitude indicator in top-right corner

## Switching to PostgreSQL or SQL Server

To use a different database:

### PostgreSQL

1. Update `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

2. Update `.env`:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/flight_tracker?schema=public"
```

3. Run migrations:
```bash
npx prisma migrate dev --name init
```

### SQL Server

1. Update `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "sqlserver"
  url      = env("DATABASE_URL")
}
```

2. Update `.env`:
```env
DATABASE_URL="sqlserver://SERVER:1433;database=flight_tracker;user=sa;password=PASSWORD;trustServerCertificate=true"
```

3. Run migrations:
```bash
npx prisma migrate dev --name init
```

## Production Deployment

### Build

```bash
npm run build
```

### Start Production Server

```bash
npm start
```

### Environment Variables for Production

Ensure these are set in production:
- `DATABASE_URL` — Production database connection
- `NEXT_PUBLIC_MAPBOX_TOKEN` — Mapbox access token
- `OPENSKY_USERNAME` — (Optional) OpenSky API username
- `OPENSKY_PASSWORD` — (Optional) OpenSky API password

## Troubleshooting

### Map doesn't show / "Mapbox token required"
You need to add a Mapbox token to `.env` as `NEXT_PUBLIC_MAPBOX_TOKEN`. Get one free at https://account.mapbox.com/access-tokens/

### "Aircraft model unavailable" for all flights
The OpenSky metadata API may be rate-limited or unavailable. This is normal — the system gracefully handles missing data.

### Database errors
Ensure you've run:
```bash
npx prisma generate
npx prisma db push
```

## License

MIT License — Feel free to use and modify as needed.
