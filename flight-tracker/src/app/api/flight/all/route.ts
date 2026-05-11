import { NextRequest, NextResponse } from 'next/server';
import { getFlightApiService } from '@/services/flightApi';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const service = getFlightApiService();
    const flights = await service.getAllFlights();

    return NextResponse.json({
      success: true,
      data: flights,
      count: flights.length,
    });
  } catch (error) {
    console.error('All flights fetch error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch live flights',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
