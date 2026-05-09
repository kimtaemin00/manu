import { NextRequest } from 'next/server';

import {
  normalizeNickname,
  validateNickname,
} from '@/lib/community';
import {
  createCommunityErrorResponse,
  createCommunitySuccessResponse,
  getSupabaseErrorMessage,
  isSupabaseDuplicateError,
  requireCommunityAuth,
} from '@/lib/community-api';
import type { CreateProfileRequest, Profile, UpdateProfileRequest } from '@/types';

function mapProfile(row: {
  id: string;
  nickname: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}): Profile {
  return {
    id: row.id,
    nickname: row.nickname,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function POST(request: NextRequest) {
  const auth = await requireCommunityAuth(request, { requireProfile: false });

  if (!auth.ok) {
    return auth.response;
  }

  if (auth.profile) {
    return createCommunityErrorResponse(
      auth.cookieResponse,
      '이미 프로필이 설정되어 있습니다.',
      409,
    );
  }

  const body = (await request.json()) as Partial<CreateProfileRequest>;
  const nickname = normalizeNickname(body.nickname ?? '');
  const validationError = validateNickname(nickname);

  if (validationError) {
    return createCommunityErrorResponse(auth.cookieResponse, validationError, 400);
  }

  const { data, error } = await auth.supabase
    .from('profiles')
    .insert({
      id: auth.user.id,
      nickname,
      avatar_url: null,
    })
    .select('id, nickname, avatar_url, created_at, updated_at')
    .single();

  if (error) {
    if (isSupabaseDuplicateError(error)) {
      return createCommunityErrorResponse(
        auth.cookieResponse,
        '이미 사용 중인 닉네임입니다.',
        409,
      );
    }

    return createCommunityErrorResponse(
      auth.cookieResponse,
      '프로필을 저장하지 못했습니다.',
      500,
      { detail: getSupabaseErrorMessage(error) },
    );
  }

  return createCommunitySuccessResponse(auth.cookieResponse, mapProfile(data), 201);
}

export async function PATCH(request: NextRequest) {
  const auth = await requireCommunityAuth(request);

  if (!auth.ok) {
    return auth.response;
  }

  const body = (await request.json()) as Partial<UpdateProfileRequest>;
  const nickname = normalizeNickname(body.nickname ?? '');
  const validationError = validateNickname(nickname);

  if (validationError) {
    return createCommunityErrorResponse(auth.cookieResponse, validationError, 400);
  }

  const updates: {
    nickname: string;
    avatar_url?: string | null;
  } = {
    nickname,
  };

  if ('avatarUrl' in body) {
    updates.avatar_url =
      typeof body.avatarUrl === 'string' ? body.avatarUrl.trim() : null;
  }

  const { data, error } = await auth.supabase
    .from('profiles')
    .update(updates)
    .eq('id', auth.user.id)
    .select('id, nickname, avatar_url, created_at, updated_at')
    .single();

  if (error) {
    if (isSupabaseDuplicateError(error)) {
      return createCommunityErrorResponse(
        auth.cookieResponse,
        '이미 사용 중인 닉네임입니다.',
        409,
      );
    }

    return createCommunityErrorResponse(
      auth.cookieResponse,
      '프로필을 수정하지 못했습니다.',
      500,
      { detail: getSupabaseErrorMessage(error) },
    );
  }

  return createCommunitySuccessResponse(auth.cookieResponse, mapProfile(data));
}
