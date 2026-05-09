export const COMMUNITY_POST_MAX_SLUG_LENGTH = 80;

export const COMMUNITY_NICKNAME_MIN_LENGTH = 2;
export const COMMUNITY_NICKNAME_MAX_LENGTH = 20;
export const COMMUNITY_POST_TITLE_MIN_LENGTH = 2;
export const COMMUNITY_POST_TITLE_MAX_LENGTH = 120;
export const COMMUNITY_POST_CONTENT_MIN_LENGTH = 1;
export const COMMUNITY_POST_CONTENT_MAX_LENGTH = 5000;
export const COMMUNITY_COMMENT_CONTENT_MIN_LENGTH = 1;
export const COMMUNITY_COMMENT_CONTENT_MAX_LENGTH = 1000;
export const COMMUNITY_DELETED_COMMENT_LABEL = '삭제된 댓글입니다.';

function normalizeWhitespace(value: string): string {
  return value.replace(/\r\n/g, '\n').trim();
}

export function normalizeNickname(value: string): string {
  return normalizeWhitespace(value);
}

export function normalizeCommunityTitle(value: string): string {
  return normalizeWhitespace(value);
}

export function normalizeCommunityContent(value: string): string {
  return normalizeWhitespace(value);
}

export function validateNickname(value: string): string | null {
  const normalized = normalizeNickname(value);

  if (
    normalized.length < COMMUNITY_NICKNAME_MIN_LENGTH ||
    normalized.length > COMMUNITY_NICKNAME_MAX_LENGTH
  ) {
    return `닉네임은 ${COMMUNITY_NICKNAME_MIN_LENGTH}자 이상 ${COMMUNITY_NICKNAME_MAX_LENGTH}자 이하로 입력해 주세요.`;
  }

  return null;
}

export function validateCommunityTitle(value: string): string | null {
  const normalized = normalizeCommunityTitle(value);

  if (
    normalized.length < COMMUNITY_POST_TITLE_MIN_LENGTH ||
    normalized.length > COMMUNITY_POST_TITLE_MAX_LENGTH
  ) {
    return `제목은 ${COMMUNITY_POST_TITLE_MIN_LENGTH}자 이상 ${COMMUNITY_POST_TITLE_MAX_LENGTH}자 이하로 입력해 주세요.`;
  }

  return null;
}

export function validateCommunityPostContent(value: string): string | null {
  const normalized = normalizeCommunityContent(value);

  if (
    normalized.length < COMMUNITY_POST_CONTENT_MIN_LENGTH ||
    normalized.length > COMMUNITY_POST_CONTENT_MAX_LENGTH
  ) {
    return `본문은 ${COMMUNITY_POST_CONTENT_MIN_LENGTH}자 이상 ${COMMUNITY_POST_CONTENT_MAX_LENGTH}자 이하로 입력해 주세요.`;
  }

  return null;
}

export function validateCommunityCommentContent(value: string): string | null {
  const normalized = normalizeCommunityContent(value);

  if (
    normalized.length < COMMUNITY_COMMENT_CONTENT_MIN_LENGTH ||
    normalized.length > COMMUNITY_COMMENT_CONTENT_MAX_LENGTH
  ) {
    return `댓글은 ${COMMUNITY_COMMENT_CONTENT_MIN_LENGTH}자 이상 ${COMMUNITY_COMMENT_CONTENT_MAX_LENGTH}자 이하로 입력해 주세요.`;
  }

  return null;
}

export function slugifyCommunityPostTitle(value: string): string {
  const normalized = normalizeCommunityTitle(value)
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();

  const fallback = normalized.length > 0 ? normalized : 'post';
  return fallback.slice(0, COMMUNITY_POST_MAX_SLUG_LENGTH);
}

export function buildCommunityPostPreview(content: string): string {
  const normalized = normalizeCommunityContent(content).replace(/\n+/g, ' ');

  if (normalized.length <= 140) {
    return normalized;
  }

  return `${normalized.slice(0, 137)}...`;
}
