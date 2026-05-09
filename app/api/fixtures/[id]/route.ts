import { NextResponse } from 'next/server';

import { getFixtureByIdWithSource } from '@/lib/services/club-service';
import type { ApiResponse, Match } from '@/types';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const { data: fixture, source, debug } = await getFixtureByIdWithSource(id);

  if (!fixture) {
    const notFoundResponse: ApiResponse<Match | null> = {
      success: false,
      data: null,
      error: '경기를 찾을 수 없습니다.',
    };

    return NextResponse.json(notFoundResponse, { status: 404 });
  }

  const response: ApiResponse<Match> = {
    success: true,
    data: fixture,
    meta: {
      provider: source,
      providerMode: debug?.mode,
      providerSeason: debug?.season,
      providerNote: debug?.note,
    },
  };

  return NextResponse.json(response);
}
