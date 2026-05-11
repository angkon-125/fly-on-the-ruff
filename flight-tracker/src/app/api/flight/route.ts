import { NextRequest, NextResponse } from 'next/server';
import { getFlightApiService } from '@/services/flightApi';
import { saveSearchHistory } from '@/services/historyService';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const callsign = searchParams.get('callsign');

    if (!callsign || callsign.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Flight number or callsign is required' },
        { status: 400 }
      );
    }

    const service = getFlightApiService();
    const flight = await service.getFlightByCallsign(callsign.trim());

    // Save to search history (fire & forget — don't block response)
    saveSearchHistory(callsign.trim(), flight).catch(() => {});

    if (!flight) {
      return NextResponse.json(
        {
          success: false,
          error: `No active flight found for "${callsign.trim()}"`,
          callsign: callsign.trim(),
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: flight,
    });
  } catch (error) {
    console.error('Flight search error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch flight data',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
