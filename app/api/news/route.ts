import { NextRequest, NextResponse } from 'next/server';

import { getNewsWithSource, getTopNewsWithSource } from '@/lib/services/club-service';
import type { ApiResponse, NewsArticle } from '@/types';

export async function GET(request: NextRequest) {
  const limit = request.nextUrl.searchParams.get('limit');

  const result = limit
    ? await getTopNewsWithSource(Number(limit))
    : await getNewsWithSource();
  const { data, source } = result;

  const response: ApiResponse<NewsArticle[]> = {
    success: true,
    data,
    meta: {
      count: data.length,
      provider: source,
    },
  };

  return NextResponse.json(response);
}
