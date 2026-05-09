import { NextRequest } from 'next/server';

import {
  normalizeCommunityContent,
  normalizeCommunityTitle,
  validateCommunityPostContent,
  validateCommunityTitle,
} from '@/lib/community';
import {
  createCommunityErrorResponse,
  createCommunitySuccessResponse,
  getSupabaseErrorMessage,
  requireCommunityAuth,
} from '@/lib/community-api';
import type { UpdateCommunityPostRequest } from '@/types';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireCommunityAuth(request);

  if (!auth.ok) {
    return auth.response;
  }

  const { id } = await context.params;
  const body = (await request.json()) as Partial<UpdateCommunityPostRequest>;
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

  const { data: post, error: postError } = await auth.supabase
    .from('community_posts')
    .select('id, author_id, slug, deleted_at')
    .eq('id', id)
    .maybeSingle();

  if (postError) {
    return createCommunityErrorResponse(
      auth.cookieResponse,
      '게시글 정보를 확인하지 못했습니다.',
      500,
      { detail: getSupabaseErrorMessage(postError) },
    );
  }

  if (!post || post.deleted_at) {
    return createCommunityErrorResponse(auth.cookieResponse, '게시글을 찾을 수 없습니다.', 404);
  }

  if (post.author_id !== auth.profile!.id) {
    return createCommunityErrorResponse(auth.cookieResponse, '본인 글만 수정할 수 있습니다.', 403);
  }

  const { data, error } = await auth.supabase
    .from('community_posts')
    .update({
      title,
      content,
    })
    .eq('id', id)
    .select('id, slug')
    .single();

  if (error) {
    return createCommunityErrorResponse(
      auth.cookieResponse,
      '게시글을 수정하지 못했습니다.',
      500,
      { detail: getSupabaseErrorMessage(error) },
    );
  }

  return createCommunitySuccessResponse(auth.cookieResponse, data);
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireCommunityAuth(request);

  if (!auth.ok) {
    return auth.response;
  }

  const { id } = await context.params;
  const { data: post, error: postError } = await auth.supabase
    .from('community_posts')
    .select('id, author_id, slug, deleted_at')
    .eq('id', id)
    .maybeSingle();

  if (postError) {
    return createCommunityErrorResponse(
      auth.cookieResponse,
      '게시글 정보를 확인하지 못했습니다.',
      500,
      { detail: getSupabaseErrorMessage(postError) },
    );
  }

  if (!post || post.deleted_at) {
    return createCommunityErrorResponse(auth.cookieResponse, '게시글을 찾을 수 없습니다.', 404);
  }

  if (post.author_id !== auth.profile!.id) {
    return createCommunityErrorResponse(auth.cookieResponse, '본인 글만 삭제할 수 있습니다.', 403);
  }

  const { data, error } = await auth.supabase
    .from('community_posts')
    .update({
      deleted_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('id, slug')
    .single();

  if (error) {
    return createCommunityErrorResponse(
      auth.cookieResponse,
      '게시글을 삭제하지 못했습니다.',
      500,
      { detail: getSupabaseErrorMessage(error) },
    );
  }

  return createCommunitySuccessResponse(auth.cookieResponse, data);
}
