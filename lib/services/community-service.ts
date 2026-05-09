import 'server-only';

import {
  COMMUNITY_DELETED_COMMENT_LABEL,
  buildCommunityPostPreview,
} from '@/lib/community';
import { isSupabaseSessionMissingError } from '@/lib/community-api';
import { isSupabaseMissingTableError, isSupabaseUnavailableError } from '@/lib/supabase/errors';
import { isSupabasePublicConfigured } from '@/lib/supabase/public';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type {
  CommunityAuthor,
  CommunityComment,
  CommunityCommentNode,
  CommunityPostDetail,
  CommunityPostSummary,
  CommunityViewer,
  Profile,
} from '@/types';
import type { Database } from '@/types/supabase';

type ProfileRow = Database['public']['Tables']['profiles']['Row'];
type CommunityPostRow = Database['public']['Tables']['community_posts']['Row'];
type CommunityCommentRow = Database['public']['Tables']['community_comments']['Row'];

interface CommunityPostQueryRow
  extends Pick<
    CommunityPostRow,
    'id' | 'author_id' | 'slug' | 'title' | 'content' | 'created_at' | 'updated_at' | 'deleted_at'
  > {
  author: Pick<ProfileRow, 'id' | 'nickname' | 'avatar_url'> | null;
}

interface CommunityCommentQueryRow
  extends Pick<
    CommunityCommentRow,
    'id' | 'post_id' | 'author_id' | 'parent_id' | 'content' | 'created_at' | 'updated_at' | 'deleted_at'
  > {
  author: Pick<ProfileRow, 'id' | 'nickname' | 'avatar_url'> | null;
}

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    nickname: row.nickname,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapAuthor(
  row: Pick<ProfileRow, 'id' | 'nickname' | 'avatar_url'> | null,
  fallbackId: string,
): CommunityAuthor {
  return {
    id: row?.id ?? fallbackId,
    nickname: row?.nickname ?? '닉네임 미설정 팬',
    avatarUrl: row?.avatar_url ?? null,
  };
}

function mapCommunityComment(row: CommunityCommentQueryRow): CommunityComment {
  const isDeleted = Boolean(row.deleted_at);

  return {
    id: row.id,
    postId: row.post_id,
    authorId: row.author_id,
    parentId: row.parent_id,
    content: isDeleted ? COMMUNITY_DELETED_COMMENT_LABEL : row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
    isDeleted,
    author: mapAuthor(row.author, row.author_id),
  };
}

function buildCommentTree(comments: CommunityComment[]): CommunityCommentNode[] {
  const byId = new Map<string, CommunityCommentNode>();
  const roots: CommunityCommentNode[] = [];

  for (const comment of comments) {
    byId.set(comment.id, {
      ...comment,
      children: [],
    });
  }

  for (const comment of comments) {
    const node = byId.get(comment.id);

    if (!node) {
      continue;
    }

    if (comment.parentId) {
      const parent = byId.get(comment.parentId);

      if (parent) {
        parent.children.push(node);
        continue;
      }
    }

    roots.push(node);
  }

  return roots;
}

async function getCommentCountByPostIds(postIds: string[]): Promise<Map<string, number>> {
  const counts = new Map<string, number>();

  if (postIds.length === 0) {
    return counts;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('community_comments')
    .select('post_id')
    .in('post_id', postIds)
    .is('deleted_at', null);

  if (error) {
    throw error;
  }

  for (const row of data ?? []) {
    const current = counts.get(row.post_id) ?? 0;
    counts.set(row.post_id, current + 1);
  }

  return counts;
}

export async function getCurrentCommunityViewer(): Promise<CommunityViewer | null> {
  if (!isSupabasePublicConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser().catch((error: unknown) => {
    if (isSupabaseUnavailableError(error)) {
      return {
        data: { user: null },
        error,
      };
    }

    throw error;
  });

  if (userError && !isSupabaseSessionMissingError(userError)) {
    if (isSupabaseUnavailableError(userError)) {
      return null;
    }

    throw userError;
  }

  if (!user) {
    return null;
  }

  const { data: profileRow, error: profileError } = await supabase
    .from('profiles')
    .select('id, nickname, avatar_url, created_at, updated_at')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) {
    if (isSupabaseMissingTableError(profileError)) {
      return {
        id: user.id,
        email: user.email ?? null,
        profile: null,
      };
    }

    throw profileError;
  }

  return {
    id: user.id,
    email: user.email ?? null,
    profile: profileRow ? mapProfile(profileRow) : null,
  };
}

export async function getCurrentCommunityProfile(): Promise<Profile | null> {
  const viewer = await getCurrentCommunityViewer();
  return viewer?.profile ?? null;
}

export function canManageCommunityResource(
  ownerId: string,
  viewer: CommunityViewer | null,
): boolean {
  return Boolean(viewer && viewer.id === ownerId);
}

export async function getCommunityPosts(): Promise<CommunityPostSummary[]> {
  if (!isSupabasePublicConfigured()) {
    return [];
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('community_posts')
      .select(`
        id,
        author_id,
        slug,
        title,
        content,
        created_at,
        updated_at,
        deleted_at,
        author:profiles!community_posts_author_id_fkey (
          id,
          nickname,
          avatar_url
        )
      `)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    const rows = (data ?? []) as CommunityPostQueryRow[];
    const commentCountByPostId = await getCommentCountByPostIds(rows.map((row) => row.id));

    return rows.map((row) => ({
      id: row.id,
      authorId: row.author_id,
      slug: row.slug,
      title: row.title,
      contentPreview: buildCommunityPostPreview(row.content),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      commentCount: commentCountByPostId.get(row.id) ?? 0,
      author: mapAuthor(row.author, row.author_id),
    }));
  } catch (error) {
    if (isSupabaseUnavailableError(error) || isSupabaseMissingTableError(error)) {
      return [];
    }

    throw error;
  }
}

export async function getCommunityPostBySlug(
  slug: string,
): Promise<CommunityPostDetail | null> {
  if (!isSupabasePublicConfigured()) {
    return null;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error: postError } = await supabase
      .from('community_posts')
      .select(`
        id,
        author_id,
        slug,
        title,
        content,
        created_at,
        updated_at,
        deleted_at,
        author:profiles!community_posts_author_id_fkey (
          id,
          nickname,
          avatar_url
        )
      `)
      .eq('slug', slug)
      .is('deleted_at', null)
      .maybeSingle();

    if (postError) {
      throw postError;
    }

    const mappedPost = (data as CommunityPostQueryRow | null) ?? null;

    if (!mappedPost) {
      return null;
    }

    const { data: commentRows, error: commentError } = await supabase
      .from('community_comments')
      .select(`
        id,
        post_id,
        author_id,
        parent_id,
        content,
        created_at,
        updated_at,
        deleted_at,
        author:profiles!community_comments_author_id_fkey (
          id,
          nickname,
          avatar_url
        )
      `)
      .eq('post_id', mappedPost.id)
      .order('created_at', { ascending: true });

    if (commentError) {
      throw commentError;
    }

    const comments = ((commentRows ?? []) as CommunityCommentQueryRow[]).map((row) =>
      mapCommunityComment(row),
    );
    const tree = buildCommentTree(comments);

    return {
      id: mappedPost.id,
      authorId: mappedPost.author_id,
      slug: mappedPost.slug,
      title: mappedPost.title,
      content: mappedPost.content,
      createdAt: mappedPost.created_at,
      updatedAt: mappedPost.updated_at,
      deletedAt: mappedPost.deleted_at,
      commentCount: comments.filter((comment) => !comment.isDeleted).length,
      author: mapAuthor(mappedPost.author, mappedPost.author_id),
      comments: tree,
    };
  } catch (error) {
    if (isSupabaseUnavailableError(error) || isSupabaseMissingTableError(error)) {
      return null;
    }

    throw error;
  }
}

export async function getCommunityPostRecordById(
  id: string,
): Promise<Pick<CommunityPostRow, 'id' | 'author_id' | 'slug' | 'deleted_at'> | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('community_posts')
    .select('id, author_id, slug, deleted_at')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function getCommunityCommentRecordById(
  id: string,
): Promise<
  Pick<CommunityCommentRow, 'id' | 'author_id' | 'post_id' | 'parent_id' | 'deleted_at'> | null
> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('community_comments')
    .select('id, author_id, post_id, parent_id, deleted_at')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function getCommunityPostIdBySlug(slug: string): Promise<string | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('community_posts')
    .select('id')
    .eq('slug', slug)
    .is('deleted_at', null)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data?.id ?? null;
}
