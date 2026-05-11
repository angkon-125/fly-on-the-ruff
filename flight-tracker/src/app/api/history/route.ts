import { NextRequest, NextResponse } from 'next/server';
import { getRecentSearches, clearSearchHistory } from '@/services/historyService';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    const history = await getRecentSearches(Math.min(limit, 100));

    return NextResponse.json({
      success: true,
      data: history,
      count: history.length,
    });
  } catch (error) {
    console.error('History fetch error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch search history',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    await clearSearchHistory();
    return NextResponse.json({ success: true, message: 'History cleared' });
  } catch (error) {
    console.error('History clear error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to clear history',
      },
      { status: 500 }
    );
  }
}
