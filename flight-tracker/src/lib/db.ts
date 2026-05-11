import { prisma } from './prisma';
import { FlightData } from '@/types/flight';

export async function saveFlightSearch(flightData: FlightData, query: string) {
  try {
    const history = await prisma.flightSearchHistory.create({
      data: {
        flightNumber: query.toUpperCase(),
        callsign: flightData.callsign,
        aircraftModel: flightData.aircraftModel || null,
        lastKnownLatitude: flightData.latitude,
        lastKnownLongitude: flightData.longitude,
        lastKnownAltitude: flightData.baroAltitude,
        lastKnownSpeed: flightData.velocity,
        lastKnownHeading: flightData.trueTrack,
        originCountry: flightData.originCountry,
      },
    });
    return history;
  } catch (error) {
    console.error('Error saving flight search:', error);
    throw error;
  }
}

export async function getRecentSearches(limit: number = 50) {
  try {
    const searches = await prisma.flightSearchHistory.findMany({
      orderBy: {
        searchedAt: 'desc',
      },
      take: limit,
    });
    return searches;
  } catch (error) {
    console.error('Error getting recent searches:', error);
    throw error;
  }
}

export async function clearSearchHistory() {
  try {
    await prisma.flightSearchHistory.deleteMany({});
    return true;
  } catch (error) {
    console.error('Error clearing search history:', error);
    throw error;
  }
}

export async function deleteSearchById(id: string) {
  try {
    await prisma.flightSearchHistory.delete({
      where: { id },
    });
    return true;
  } catch (error) {
    console.error('Error deleting search:', error);
    throw error;
  }
}
