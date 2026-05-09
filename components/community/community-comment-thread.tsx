'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

import { COMMUNITY_COMMENT_CONTENT_MAX_LENGTH } from '@/lib/community';
import { formatPublishedAt } from '@/lib/format';
import type {
  ApiResponse,
  CommunityCommentNode,
  CommunityViewer,
  CreateCommunityCommentRequest,
  UpdateCommunityCommentRequest,
} from '@/types';

interface CommunityCommentThreadProps {
  postId: string;
  postSlug: string;
  comments: CommunityCommentNode[];
  viewer: CommunityViewer | null;
}

interface CommentComposerProps {
  initialValue?: string;
  submitLabel: string;
  onSubmit: (value: string) => Promise<void>;
  onCancel?: () => void;
}

function CommentComposer({
  initialValue = '',
  submitLabel,
  onSubmit,
  onCancel,
}: Readonly<CommentComposerProps>) {
  const [value, setValue] = useState(initialValue);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await onSubmit(value);
      setValue('');
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : '댓글을 처리하지 못했습니다.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <textarea
        required
        rows={3}
        maxLength={COMMUNITY_COMMENT_CONTENT_MAX_LENGTH}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className="form-field w-full rounded-lg px-4 py-3 text-sm leading-6 outline-none"
        placeholder="응원과 의견을 자유롭게 남겨 주세요."
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="primary-cta inline-flex rounded-full px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? '처리 중' : submitLabel}
        </button>
        {onCancel ? (
          <button
          type="button"
          onClick={onCancel}
          className="secondary-action inline-flex rounded-full px-4 py-2 text-sm font-semibold"
        >
            취소
          </button>
        ) : null}
        <span className="text-xs text-text-muted">
          {value.length}/{COMMUNITY_COMMENT_CONTENT_MAX_LENGTH}
        </span>
      </div>
      {errorMessage ? (
        <p className="rounded-card border border-warning-muted/25 bg-warning-muted/10 px-4 py-3 text-sm text-amber-700">
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}

function CommentNodeItem({
  comment,
  depth,
  postId,
  viewer,
  nextPath,
}: Readonly<{
  comment: CommunityCommentNode;
  depth: number;
  postId: string;
  viewer: CommunityViewer | null;
  nextPath: string;
}>) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [replying, setReplying] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const canEdit = viewer?.id === comment.authorId && !comment.isDeleted;
  const canReply = Boolean(viewer?.profile);
  const indent = Math.min(depth, 4) * 16;

  async function submitReply(value: string) {
    const requestBody: CreateCommunityCommentRequest = {
      postId,
      parentId: comment.id,
      content: value,
    };

    const response = await fetch('/api/community/comments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });
    const payload = (await response.json()) as ApiResponse<{ id: string } | null>;

    if (!response.ok || !payload.success) {
      throw new Error(payload.error ?? '답글을 저장하지 못했습니다.');
    }

    setReplying(false);
    router.refresh();
  }

  async function submitEdit(value: string) {
    const requestBody: UpdateCommunityCommentRequest = {
      content: value,
    };

    const response = await fetch(`/api/community/comments/${comment.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });
    const payload = (await response.json()) as ApiResponse<{ id: string } | null>;

    if (!response.ok || !payload.success) {
      throw new Error(payload.error ?? '댓글을 수정하지 못했습니다.');
    }

    setEditing(false);
    router.refresh();
  }

  async function handleDelete() {
    const confirmed = window.confirm('이 댓글을 삭제하시겠습니까?');

    if (!confirmed) {
      return;
    }

    setActionError(null);

    const response = await fetch(`/api/community/comments/${comment.id}`, {
      method: 'DELETE',
    });
    const payload = (await response.json()) as ApiResponse<{ id: string } | null>;

    if (!response.ok || !payload.success) {
      setActionError(payload.error ?? '댓글을 삭제하지 못했습니다.');
      return;
    }

    router.refresh();
  }

  return (
    <div className="space-y-3" style={{ marginLeft: `${indent}px` }}>
      <div className="rounded-card border border-border-soft bg-white/85 p-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
          <span className="font-medium text-text-secondary">{comment.author.nickname}</span>
          <span>{formatPublishedAt(comment.createdAt)}</span>
        </div>

        {editing ? (
          <div className="mt-3">
            <CommentComposer
              initialValue={comment.isDeleted ? '' : comment.content}
              submitLabel="수정 저장"
              onSubmit={submitEdit}
              onCancel={() => setEditing(false)}
            />
          </div>
        ) : (
          <p className={`mt-3 text-sm leading-7 ${comment.isDeleted ? 'text-text-muted' : 'text-text-secondary'}`}>
            {comment.content}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {canReply ? (
            <button
              type="button"
              onClick={() => {
                setReplying((current) => !current);
                setEditing(false);
              }}
              className="secondary-action rounded-full px-3 py-1.5 text-xs font-semibold"
            >
              답글
            </button>
          ) : (
            <Link
              href={`/auth/sign-in?next=${encodeURIComponent(nextPath)}`}
              className="secondary-action rounded-full px-3 py-1.5 text-xs font-semibold"
            >
              로그인 후 답글
            </Link>
          )}
          {canEdit ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditing((current) => !current);
                  setReplying(false);
                }}
                className="secondary-action rounded-full px-3 py-1.5 text-xs font-semibold"
              >
                수정
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                className="rounded-full border border-mu-red/25 bg-mu-red/10 px-3 py-1.5 text-xs font-semibold text-mu-red-dark hover:bg-mu-red/15"
              >
                삭제
              </button>
            </>
          ) : null}
        </div>

        {actionError ? <p className="mt-3 text-xs font-medium text-amber-700">{actionError}</p> : null}
      </div>

      {replying ? (
        <div className="rounded-card border border-border-soft bg-app-bg-soft/80 p-4">
          <CommentComposer
            submitLabel="답글 등록"
            onSubmit={submitReply}
            onCancel={() => setReplying(false)}
          />
        </div>
      ) : null}

      {comment.children.map((child) => (
        <CommentNodeItem
          key={child.id}
          comment={child}
          depth={depth + 1}
          postId={postId}
          viewer={viewer}
          nextPath={nextPath}
        />
      ))}
    </div>
  );
}

export function CommunityCommentThread({
  postId,
  postSlug,
  comments,
  viewer,
}: Readonly<CommunityCommentThreadProps>) {
  const router = useRouter();
  const nextPath = useMemo(() => `/community/${postSlug}`, [postSlug]);

  async function submitRootComment(value: string) {
    const requestBody: CreateCommunityCommentRequest = {
      postId,
      content: value,
    };

    const response = await fetch('/api/community/comments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });
    const payload = (await response.json()) as ApiResponse<{ id: string } | null>;

    if (!response.ok || !payload.success) {
      throw new Error(payload.error ?? '댓글을 저장하지 못했습니다.');
    }

    router.refresh();
  }

  return (
    <div className="space-y-5">
      {viewer?.profile ? (
        <CommentComposer submitLabel="댓글 등록" onSubmit={submitRootComment} />
      ) : viewer ? (
        <div className="rounded-card border border-border-soft bg-app-bg-soft/85 px-5 py-6 text-sm text-text-secondary">
          댓글을 남기려면 먼저 닉네임을 설정해 주세요.{' '}
          <Link
            href={`/profile/setup?next=${encodeURIComponent(nextPath)}`}
            className="font-bold text-mu-red-dark hover:text-mu-red"
          >
            닉네임 설정하기
          </Link>
        </div>
      ) : (
        <div className="rounded-card border border-border-soft bg-app-bg-soft/85 px-5 py-6 text-sm text-text-secondary">
          댓글을 남기려면 로그인해 주세요.{' '}
          <Link
            href={`/auth/sign-in?next=${encodeURIComponent(nextPath)}`}
            className="font-bold text-mu-red-dark hover:text-mu-red"
          >
            로그인하기
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {comments.map((comment) => (
          <CommentNodeItem
            key={comment.id}
            comment={comment}
            depth={0}
            postId={postId}
            viewer={viewer}
            nextPath={nextPath}
          />
        ))}
      </div>
    </div>
  );
}
