import { NextRequest } from 'next/server';

import {
  normalizeCommunityContent,
  validateCommunityCommentContent,
} from '@/lib/community';
import {
  createCommunityErrorResponse,
  createCommunitySuccessResponse,
  getSupabaseErrorMessage,
  requireCommunityAuth,
} from '@/lib/community-api';
import type { UpdateCommunityCommentRequest } from '@/types';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireCommunityAuth(request);

  if (!auth.ok) {
    return auth.response;
  }

  const { id } = await context.params;
  const body = (await request.json()) as Partial<UpdateCommunityCommentRequest>;
  const content = normalizeCommunityContent(body.content ?? '');
  const contentError = validateCommunityCommentContent(content);

  if (contentError) {
    return createCommunityErrorResponse(auth.cookieResponse, contentError, 400);
  }

  const { data: comment, error: commentError } = await auth.supabase
    .from('community_comments')
    .select('id, author_id, deleted_at')
    .eq('id', id)
    .maybeSingle();

  if (commentError) {
    return createCommunityErrorResponse(
      auth.cookieResponse,
      '댓글 정보를 확인하지 못했습니다.',
      500,
      { detail: getSupabaseErrorMessage(commentError) },
    );
  }

  if (!comment || comment.deleted_at) {
    return createCommunityErrorResponse(auth.cookieResponse, '댓글을 찾을 수 없습니다.', 404);
  }

  if (comment.author_id !== auth.profile!.id) {
    return createCommunityErrorResponse(auth.cookieResponse, '본인 댓글만 수정할 수 있습니다.', 403);
  }

  const { data, error } = await auth.supabase
    .from('community_comments')
    .update({
      content,
    })
    .eq('id', id)
    .select('id, post_id, parent_id')
    .single();

  if (error) {
    return createCommunityErrorResponse(
      auth.cookieResponse,
      '댓글을 수정하지 못했습니다.',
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
  const { data: comment, error: commentError } = await auth.supabase
    .from('community_comments')
    .select('id, author_id, deleted_at, post_id, parent_id')
    .eq('id', id)
    .maybeSingle();

  if (commentError) {
    return createCommunityErrorResponse(
      auth.cookieResponse,
      '댓글 정보를 확인하지 못했습니다.',
      500,
      { detail: getSupabaseErrorMessage(commentError) },
    );
  }

  if (!comment || comment.deleted_at) {
    return createCommunityErrorResponse(auth.cookieResponse, '댓글을 찾을 수 없습니다.', 404);
  }

  if (comment.author_id !== auth.profile!.id) {
    return createCommunityErrorResponse(auth.cookieResponse, '본인 댓글만 삭제할 수 있습니다.', 403);
  }

  const { data, error } = await auth.supabase
    .from('community_comments')
    .update({
      deleted_at: new Date().toISOString(),
      content: '',
    })
    .eq('id', id)
    .select('id, post_id, parent_id')
    .single();

  if (error) {
    return createCommunityErrorResponse(
      auth.cookieResponse,
      '댓글을 삭제하지 못했습니다.',
      500,
      { detail: getSupabaseErrorMessage(error) },
    );
  }

  return createCommunitySuccessResponse(auth.cookieResponse, data);
}
