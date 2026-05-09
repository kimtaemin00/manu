import { NextRequest, NextResponse } from 'next/server';

import { getFixturesWithSource } from '@/lib/services/club-service';
import type { ApiResponse, Match, MatchStatus } from '@/types';

export async function GET(request: NextRequest) {
  const status = request.nextUrl.searchParams.get('status') as MatchStatus | null;
  const { data: fixtures, source, debug } = await getFixturesWithSource(status ?? undefined);

  const response: ApiResponse<Match[]> = {
    success: true,
    data: fixtures,
    meta: {
      count: fixtures.length,
      status: status ?? 'all',
      provider: source,
      providerMode: debug?.mode,
      providerSeason: debug?.season,
      providerSeasonLabel: debug?.seasonLabel,
      providerNote: debug?.note,
    },
  };

  return NextResponse.json(response);
}
