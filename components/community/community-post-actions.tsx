'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import type { ApiResponse } from '@/types';

interface CommunityPostActionsProps {
  postId: string;
  slug: string;
  canEdit: boolean;
}

export function CommunityPostActions({
  postId,
  slug,
  canEdit,
}: Readonly<CommunityPostActionsProps>) {
  const router = useRouter();
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setErrorMessage(null);
      setNoticeMessage('게시글 링크를 복사했습니다.');
    } catch {
      setErrorMessage('링크를 복사하지 못했습니다.');
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm('이 게시글을 삭제하시겠습니까?');

    if (!confirmed) {
      return;
    }

    setIsDeleting(true);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/community/posts/${postId}`, {
        method: 'DELETE',
      });
      const payload = (await response.json()) as ApiResponse<{ id: string; slug: string } | null>;

      if (!response.ok || !payload.success) {
        throw new Error(payload.error ?? '게시글을 삭제하지 못했습니다.');
      }

      router.push('/community');
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : '게시글을 삭제하지 못했습니다.',
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => void handleShare()}
        className="secondary-action inline-flex rounded-full px-3.5 py-2 text-sm font-semibold"
      >
        링크 공유
      </button>
      {canEdit ? (
        <>
          <Link
            href={`/community/${slug}/edit`}
            className="secondary-action inline-flex rounded-full px-3.5 py-2 text-sm font-semibold"
          >
            수정
          </Link>
          <button
            type="button"
            onClick={() => void handleDelete()}
            disabled={isDeleting}
            className="inline-flex rounded-full border border-mu-red/25 bg-mu-red/10 px-3.5 py-2 text-sm font-semibold text-mu-red-dark hover:bg-mu-red/15 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isDeleting ? '삭제 중' : '삭제'}
          </button>
        </>
      ) : null}
      {noticeMessage ? <p className="text-xs font-medium text-emerald-700">{noticeMessage}</p> : null}
      {errorMessage ? <p className="text-xs font-medium text-amber-700">{errorMessage}</p> : null}
    </div>
  );
}
