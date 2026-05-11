/**
 * Database service for flight search history.
 * All Prisma calls are isolated here for clean separation.
 */

import { prisma } from '@/lib/prisma';
import { FlightData, SearchHistoryItem } from '@/types/flight';

export async function saveSearchHistory(
  searchQuery: string,
  flight: FlightData | null
): Promise<void> {
  try {
    await prisma.flightSearchHistory.create({
      data: {
        flightNumber: searchQuery,
        callsign: flight?.callsign || searchQuery,
        aircraftModel: flight?.aircraftModel || null,
        lastKnownLatitude: flight?.latitude || null,
        lastKnownLongitude: flight?.longitude || null,
        lastKnownAltitude: flight?.baroAltitude || null,
        lastKnownSpeed: flight?.velocity || null,
        lastKnownHeading: flight?.trueTrack || null,
        originCountry: flight?.originCountry || null,
      },
    });
  } catch (error) {
    console.error('Failed to save search history:', error);
    // Non-critical — don't throw, just log
  }
}

export async function getRecentSearches(
  limit: number = 50
): Promise<SearchHistoryItem[]> {
  try {
    const records = await prisma.flightSearchHistory.findMany({
      orderBy: { searchedAt: 'desc' },
      take: limit,
    });

    return records.map((r) => ({
      id: r.id,
      flightNumber: r.flightNumber,
      callsign: r.callsign,
      aircraftModel: r.aircraftModel,
      searchedAt: r.searchedAt.toISOString(),
      lastKnownLatitude: r.lastKnownLatitude,
      lastKnownLongitude: r.lastKnownLongitude,
      lastKnownAltitude: r.lastKnownAltitude,
      lastKnownSpeed: r.lastKnownSpeed,
      lastKnownHeading: r.lastKnownHeading,
      originCountry: r.originCountry,
    }));
  } catch (error) {
    console.error('Failed to fetch search history:', error);
    return [];
  }
}

export async function clearSearchHistory(): Promise<void> {
  try {
    await prisma.flightSearchHistory.deleteMany({});
  } catch (error) {
    console.error('Failed to clear search history:', error);
    throw error;
  }
}
