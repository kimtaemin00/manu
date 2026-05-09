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
import type { CreateCommunityCommentRequest } from '@/types';

export async function POST(request: NextRequest) {
  const auth = await requireCommunityAuth(request);

  if (!auth.ok) {
    return auth.response;
  }

  const body = (await request.json()) as Partial<CreateCommunityCommentRequest>;
  const postId = typeof body.postId === 'string' ? body.postId.trim() : '';
  const parentId =
    typeof body.parentId === 'string' && body.parentId.trim().length > 0
      ? body.parentId.trim()
      : null;
  const content = normalizeCommunityContent(body.content ?? '');
  const contentError = validateCommunityCommentContent(content);

  if (!postId) {
    return createCommunityErrorResponse(auth.cookieResponse, '게시글 정보가 필요합니다.', 400);
  }

  if (contentError) {
    return createCommunityErrorResponse(auth.cookieResponse, contentError, 400);
  }

  const { data: post, error: postError } = await auth.supabase
    .from('community_posts')
    .select('id, deleted_at')
    .eq('id', postId)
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

  if (parentId) {
    const { data: parent, error: parentError } = await auth.supabase
      .from('community_comments')
      .select('id, post_id')
      .eq('id', parentId)
      .maybeSingle();

    if (parentError) {
      return createCommunityErrorResponse(
        auth.cookieResponse,
        '부모 댓글을 확인하지 못했습니다.',
        500,
        { detail: getSupabaseErrorMessage(parentError) },
      );
    }

    if (!parent || parent.post_id !== postId) {
      return createCommunityErrorResponse(
        auth.cookieResponse,
        '같은 게시글 안의 댓글에만 답글을 달 수 있습니다.',
        400,
      );
    }
  }

  const { data, error } = await auth.supabase
    .from('community_comments')
    .insert({
      post_id: postId,
      author_id: auth.profile!.id,
      parent_id: parentId,
      content,
    })
    .select('id, post_id, parent_id')
    .single();

  if (error) {
    return createCommunityErrorResponse(
      auth.cookieResponse,
      '댓글을 저장하지 못했습니다.',
      500,
      { detail: getSupabaseErrorMessage(error) },
    );
  }

  return createCommunitySuccessResponse(auth.cookieResponse, data, 201);
}
