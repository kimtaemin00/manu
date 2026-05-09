import 'server-only';

import type { User } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';

import { applySupabaseCookies, createSupabaseRouteHandlerClient } from '@/lib/supabase/server';
import { isSupabaseUnavailableError } from '@/lib/supabase/errors';
import { getSupabasePublicConfigError } from '@/lib/supabase/public';
import type { ApiResponse } from '@/types';
import type { Database } from '@/types/supabase';

type ProfileRow = Database['public']['Tables']['profiles']['Row'];

interface CommunityAuthSuccess {
  ok: true;
  user: User;
  profile: ProfileRow | null;
  supabase: ReturnType<typeof createSupabaseRouteHandlerClient>['supabase'];
  cookieResponse: NextResponse;
}

interface CommunityAuthFailure {
  ok: false;
  response: NextResponse;
}

export function isSupabaseSessionMissingError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }

  const errorName = 'name' in error && typeof error.name === 'string' ? error.name : '';
  const errorMessage =
    'message' in error && typeof error.message === 'string' ? error.message : '';

  return (
    errorName === 'AuthSessionMissingError' ||
    errorMessage.toLowerCase() === 'auth session missing!'
  );
}

export function getSupabaseErrorMessage(error: unknown): string {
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

  return '알 수 없는 오류가 발생했습니다.';
}

export function isSupabaseDuplicateError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }

  return 'code' in error && error.code === '23505';
}

export function createCommunityErrorResponse(
  cookieResponse: NextResponse,
  error: string,
  status: number,
  meta?: Record<string, unknown>,
) {
  const response = NextResponse.json<ApiResponse<null>>(
    {
      success: false,
      data: null,
      error,
      meta,
    },
    { status },
  );

  return applySupabaseCookies(response, cookieResponse);
}

export function createCommunitySuccessResponse<T>(
  cookieResponse: NextResponse,
  data: T,
  status = 200,
  meta?: Record<string, unknown>,
) {
  const response = NextResponse.json<ApiResponse<T>>(
    {
      success: true,
      data,
      meta,
    },
    { status },
  );

  return applySupabaseCookies(response, cookieResponse);
}

export async function requireCommunityAuth(
  request: NextRequest,
  options?: {
    requireProfile?: boolean;
  },
): Promise<CommunityAuthSuccess | CommunityAuthFailure> {
  const requireProfile = options?.requireProfile ?? true;
  const configError = getSupabasePublicConfigError();

  if (configError) {
    return {
      ok: false,
      response: createCommunityErrorResponse(new NextResponse(), configError, 503),
    };
  }

  const { supabase, cookieResponse } = createSupabaseRouteHandlerClient(request);
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser().catch((error: unknown) => {
    if (isSupabaseUnavailableError(error)) {
      return {
        data: { user: null },
        error,
      };
    }

    throw error;
  });

  if (authError && !isSupabaseSessionMissingError(authError)) {
    const isUnavailable = isSupabaseUnavailableError(authError);

    return {
      ok: false,
      response: createCommunityErrorResponse(
        cookieResponse,
        isUnavailable
          ? 'Supabase 연결을 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.'
          : '로그인 정보를 확인하지 못했습니다.',
        isUnavailable ? 503 : 500,
        {
          detail: getSupabaseErrorMessage(authError),
        },
      ),
    };
  }

  if (!user) {
    return {
      ok: false,
      response: createCommunityErrorResponse(cookieResponse, '로그인이 필요합니다.', 401),
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, nickname, avatar_url, created_at, updated_at')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) {
    return {
      ok: false,
      response: createCommunityErrorResponse(
        cookieResponse,
        '프로필 정보를 확인하지 못했습니다.',
        500,
        {
          detail: profileError.message,
        },
      ),
    };
  }

  if (requireProfile && !profile) {
    return {
      ok: false,
      response: createCommunityErrorResponse(
        cookieResponse,
        '닉네임 설정을 먼저 완료해 주세요.',
        409,
      ),
    };
  }

  return {
    ok: true,
    user,
    profile: profile ?? null,
    supabase,
    cookieResponse,
  };
}
