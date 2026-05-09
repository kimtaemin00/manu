'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import {
  COMMUNITY_POST_CONTENT_MAX_LENGTH,
  COMMUNITY_POST_TITLE_MAX_LENGTH,
} from '@/lib/community';
import type {
  ApiResponse,
  CreateCommunityPostRequest,
  UpdateCommunityPostRequest,
} from '@/types';

interface CommunityPostFormProps {
  mode: 'create' | 'edit';
  postId?: string;
  initialTitle?: string;
  initialContent?: string;
}

export function CommunityPostForm({
  mode,
  postId,
  initialTitle = '',
  initialContent = '',
}: Readonly<CommunityPostFormProps>) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const requestBody: CreateCommunityPostRequest | UpdateCommunityPostRequest = {
        title,
        content,
      };

      const response = await fetch(
        mode === 'create' ? '/api/community/posts' : `/api/community/posts/${postId}`,
        {
          method: mode === 'create' ? 'POST' : 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        },
      );
      const payload = (await response.json()) as ApiResponse<{ id: string; slug: string } | null>;

      if (!response.ok || !payload.success || !payload.data) {
        throw new Error(payload.error ?? '게시글을 저장하지 못했습니다.');
      }

      router.push(`/community/${payload.data.slug}`);
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : '게시글을 저장하지 못했습니다.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <label className="block">
        <span className="text-sm font-medium text-text-secondary">제목</span>
        <input
          type="text"
          required
          maxLength={COMMUNITY_POST_TITLE_MAX_LENGTH}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="form-field mt-2 w-full rounded-lg px-4 py-3 text-sm outline-none"
          placeholder="경기, 선수, 전술 이야기를 자유롭게 적어 보세요"
        />
      </label>

      <label className="block">
        <span className="text-sm font-medium text-text-secondary">본문</span>
        <textarea
          required
          rows={12}
          maxLength={COMMUNITY_POST_CONTENT_MAX_LENGTH}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          className="form-field mt-2 w-full rounded-lg px-4 py-3 text-sm leading-7 outline-none"
          placeholder="오늘 경기 이야기, 전술 의견, 선수 평가를 편하게 남겨 보세요."
        />
      </label>

      <div className="flex items-center justify-between gap-4 text-xs text-text-muted">
        <span>제목 {title.length}/{COMMUNITY_POST_TITLE_MAX_LENGTH}</span>
        <span>본문 {content.length}/{COMMUNITY_POST_CONTENT_MAX_LENGTH}</span>
      </div>

      {errorMessage ? (
        <p className="rounded-card border border-warning-muted/25 bg-warning-muted/10 px-4 py-3 text-sm text-amber-700">
          {errorMessage}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="primary-cta inline-flex rounded-full px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting
          ? mode === 'create'
            ? '작성 중'
            : '저장 중'
          : mode === 'create'
            ? '게시글 올리기'
            : '수정 내용 저장'}
      </button>
    </form>
  );
}
