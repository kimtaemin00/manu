import Link from 'next/link';

import { formatPublishedAt } from '@/lib/format';
import type { CommunityPostSummary } from '@/types';

interface CommunityPostCardProps {
  post: CommunityPostSummary;
}

export function CommunityPostCard({ post }: Readonly<CommunityPostCardProps>) {
  return (
    <Link
      href={`/community/${post.slug}`}
      className="interactive-card group block h-full rounded-card p-4 focus-ring sm:p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-lg font-bold text-text-primary group-hover:text-mu-red-dark">
            {post.title}
          </h3>
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-text-secondary">
            {post.contentPreview}
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-mu-red/15 bg-mu-red/5 px-2.5 py-1 text-xs font-semibold text-mu-red-dark">
          댓글 {post.commentCount}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
        <span>{post.author.nickname}</span>
        <span>{formatPublishedAt(post.createdAt)}</span>
      </div>
    </Link>
  );
}
