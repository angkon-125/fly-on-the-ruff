import { NextRequest, NextResponse } from 'next/server';
import { getFlightApiService } from '@/services/flightApi';
import { saveFlightSearch } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q');

    if (!query) {
      return NextResponse.json(
        { error: 'Query parameter is required' },
        { status: 400 }
      );
    }

    const flightService = getFlightApiService();
    const flight = await flightService.searchFlight(query);

    if (!flight) {
      return NextResponse.json(
        { error: 'Flight not found', query },
        { status: 404 }
      );
    }

    // Save to search history in background
    try {
      await saveFlightSearch(flight, query);
    } catch (dbError) {
      console.error('Failed to save search history:', dbError);
      // Don't fail the request if saving history fails
    }

    return NextResponse.json({ 
      success: true, 
      data: flight,
      query,
    });

  } catch (error) {
    console.error('Error searching flight:', error);
    return NextResponse.json(
      { error: 'Failed to search flight', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
