import { NextRequest, NextResponse } from 'next/server';

import {
  applyAnonymousKeyCookie,
  getOrCreateAnonymousKey,
} from '@/lib/server/anonymous-key';
import {
  getSupabaseAdminClient,
  getSupabaseAdminConfigError,
  isSupabaseAdminConfigured,
} from '@/lib/supabase/admin';
import type { ApiResponse, MomVoteRequest, MomVoteSummary } from '@/types';
import type { Database } from '@/types/supabase';

const VOTER_KEY_COOKIE = 'rr_voter_key';

type VoteRow = Pick<
  Database['public']['Tables']['fan_mom_votes']['Row'],
  'fixture_id' | 'player_id' | 'player_name' | 'voter_key'
>;

function normalizeText(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function buildVoteSummary(
  fixtureId: string,
  votes: VoteRow[],
  voterKey: string,
): MomVoteSummary {
  const grouped = new Map<
    string,
    {
      playerId: string;
      playerName: string;
      voteCount: number;
    }
  >();

  for (const vote of votes) {
    const current = grouped.get(vote.player_id);

    if (current) {
      current.voteCount += 1;
      continue;
    }

    grouped.set(vote.player_id, {
      playerId: vote.player_id,
      playerName: vote.player_name,
      voteCount: 1,
    });
  }

  const results = [...grouped.values()].sort((a, b) => {
    if (b.voteCount !== a.voteCount) {
      return b.voteCount - a.voteCount;
    }

    return a.playerName.localeCompare(b.playerName, 'ko-KR');
  });

  return {
    fixtureId,
    totalVotes: votes.length,
    userVotePlayerId: votes.find((vote) => vote.voter_key === voterKey)?.player_id ?? null,
    results,
  };
}

function createSupabaseUnavailableResponse() {
  const response: ApiResponse<null> = {
    success: false,
    data: null,
    error: getSupabaseAdminConfigError() ?? 'Supabase 설정을 확인해 주세요.',
    meta: {
      provider: 'supabase',
      available: false,
    },
  };

  return NextResponse.json(response, { status: 503 });
}

function getSupabaseErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return error.message;
  }

  return '투표 데이터를 저장하거나 불러오지 못했습니다.';
}

function createSupabaseErrorResponse(error: unknown) {
  const message = getSupabaseErrorMessage(error);
  const loweredMessage = message.toLowerCase();
  const hasSchemaMismatch =
    loweredMessage.includes('player_name') ||
    loweredMessage.includes('voter_key') ||
    loweredMessage.includes('schema cache') ||
    loweredMessage.includes('column');

  const userMessage =
    loweredMessage.includes('fan_mom_votes') ||
    loweredMessage.includes("public.fan_mom_votes") ||
    hasSchemaMismatch
      ? 'fan_mom_votes 테이블 구조가 현재 앱과 맞지 않습니다. reset SQL을 적용해 주세요.'
      : '투표 데이터를 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.';

  const response: ApiResponse<null> = {
    success: false,
    data: null,
    error: userMessage,
    meta: {
      provider: 'supabase',
      detail: message,
    },
  };

  return NextResponse.json(response, { status: 500 });
}

async function fetchFixtureVotes(fixtureId: string): Promise<VoteRow[]> {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from('fan_mom_votes')
    .select('fixture_id, player_id, player_name, voter_key')
    .eq('fixture_id', fixtureId);

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function GET(request: NextRequest) {
  const fixtureId = normalizeText(request.nextUrl.searchParams.get('fixtureId'));

  if (!fixtureId) {
    const badRequest: ApiResponse<null> = {
      success: false,
      data: null,
      error: 'fixtureId 값이 필요합니다.',
    };

    return NextResponse.json(badRequest, { status: 400 });
  }

  const { key: voterKey, shouldSetCookie } = getOrCreateAnonymousKey(request, VOTER_KEY_COOKIE);

  if (!isSupabaseAdminConfigured()) {
    return createSupabaseUnavailableResponse();
  }

  try {
    const votes = await fetchFixtureVotes(fixtureId);
    const response = NextResponse.json<ApiResponse<MomVoteSummary>>({
      success: true,
      data: buildVoteSummary(fixtureId, votes, voterKey),
      meta: {
        provider: 'supabase',
      },
    });

    if (shouldSetCookie) {
      applyAnonymousKeyCookie(response, VOTER_KEY_COOKIE, voterKey);
    }

    return response;
  } catch (error) {
    return createSupabaseErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as Partial<MomVoteRequest>;
  const fixtureId = normalizeText(body.fixtureId);
  const playerId = normalizeText(body.playerId);
  const playerName = normalizeText(body.playerName);

  if (!fixtureId || !playerId || !playerName) {
    const badRequest: ApiResponse<null> = {
      success: false,
      data: null,
      error: 'fixtureId, playerId, playerName 값이 필요합니다.',
    };

    return NextResponse.json(badRequest, { status: 400 });
  }

  const { key: voterKey, shouldSetCookie } = getOrCreateAnonymousKey(request, VOTER_KEY_COOKIE);

  if (!isSupabaseAdminConfigured()) {
    return createSupabaseUnavailableResponse();
  }

  try {
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.from('fan_mom_votes').upsert(
      {
        fixture_id: fixtureId,
        player_id: playerId,
        player_name: playerName,
        voter_key: voterKey,
      },
      {
        onConflict: 'fixture_id,voter_key',
      },
    );

    if (error) {
      throw error;
    }

    const votes = await fetchFixtureVotes(fixtureId);
    const response = NextResponse.json<ApiResponse<MomVoteSummary>>({
      success: true,
      data: buildVoteSummary(fixtureId, votes, voterKey),
      meta: {
        provider: 'supabase',
      },
    });

    if (shouldSetCookie) {
      applyAnonymousKeyCookie(response, VOTER_KEY_COOKIE, voterKey);
    }

    return response;
  } catch (error) {
    return createSupabaseErrorResponse(error);
  }
}
