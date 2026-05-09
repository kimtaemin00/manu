import { NextRequest } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';

import {
  COMMUNITY_POST_MAX_SLUG_LENGTH,
  normalizeCommunityContent,
  normalizeCommunityTitle,
  slugifyCommunityPostTitle,
  validateCommunityPostContent,
  validateCommunityTitle,
} from '@/lib/community';
import {
  createCommunityErrorResponse,
  createCommunitySuccessResponse,
  getSupabaseErrorMessage,
  requireCommunityAuth,
} from '@/lib/community-api';
import type { CreateCommunityPostRequest } from '@/types';
import type { Database } from '@/types/supabase';

async function generateUniquePostSlug(
  supabase: SupabaseClient<Database>,
  title: string,
): Promise<string> {
  const baseSlug = slugifyCommunityPostTitle(title);
  let candidate = baseSlug;

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const { data, error } = await supabase
      .from('community_posts')
      .select('id')
      .eq('slug', candidate)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return candidate;
    }

    const suffix = crypto.randomUUID().slice(0, 6);
    const trimmedBase = baseSlug.slice(
      0,
      COMMUNITY_POST_MAX_SLUG_LENGTH - suffix.length - 1,
    );
    candidate = `${trimmedBase}-${suffix}`;
  }

  throw new Error('게시글 주소를 생성하지 못했습니다.');
}

export async function POST(request: NextRequest) {
  const auth = await requireCommunityAuth(request);

  if (!auth.ok) {
    return auth.response;
  }

  const body = (await request.json()) as Partial<CreateCommunityPostRequest>;
  const title = normalizeCommunityTitle(body.title ?? '');
  const content = normalizeCommunityContent(body.content ?? '');
  const titleError = validateCommunityTitle(title);
  const contentError = validateCommunityPostContent(content);

  if (titleError) {
    return createCommunityErrorResponse(auth.cookieResponse, titleError, 400);
  }

  if (contentError) {
    return createCommunityErrorResponse(auth.cookieResponse, contentError, 400);
  }

  try {
    const slug = await generateUniquePostSlug(auth.supabase, title);
    const { data, error } = await auth.supabase
      .from('community_posts')
      .insert({
        author_id: auth.profile!.id,
        slug,
        title,
        content,
      })
      .select('id, slug')
      .single();

    if (error) {
      return createCommunityErrorResponse(
        auth.cookieResponse,
        '게시글을 저장하지 못했습니다.',
        500,
        { detail: getSupabaseErrorMessage(error) },
      );
    }

    return createCommunitySuccessResponse(auth.cookieResponse, data, 201);
  } catch (error) {
    return createCommunityErrorResponse(
      auth.cookieResponse,
      error instanceof Error ? error.message : '게시글을 저장하지 못했습니다.',
      500,
    );
  }
}
