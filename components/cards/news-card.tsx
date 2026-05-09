import Link from 'next/link';

import { formatNewsCategory, formatPublishedAt } from '@/lib/format';
import type { NewsArticle } from '@/types';

interface NewsCardProps {
  article: NewsArticle;
  featured?: boolean;
}

export function NewsCard({
  article,
  featured = false,
}: Readonly<NewsCardProps>) {
  return (
    <Link
      href={`/news/${article.slug}`}
      className={`interactive-card group relative block h-full overflow-hidden rounded-card p-4 focus-ring sm:p-5 ${
        featured ? 'sm:p-6' : ''
      }`}
    >
      {featured ? (
        <div className="mb-5 h-28 overflow-hidden rounded-card border border-mu-red/15 bg-[linear-gradient(135deg,rgba(218,41,28,0.16),rgba(255,255,255,0.88)_46%,rgba(36,31,31,0.08))]">
          <div className="h-full w-full bg-[linear-gradient(90deg,rgba(143,29,20,0.08)_1px,transparent_1px),linear-gradient(180deg,rgba(143,29,20,0.05)_1px,transparent_1px)] bg-[length:34px_34px]" />
        </div>
      ) : null}

      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="rounded-full border border-mu-red/25 bg-mu-red/10 px-2.5 py-1 text-xs font-bold text-mu-red-dark">
          {formatNewsCategory(article.category)}
        </span>
        <span className="text-xs text-text-muted">{formatPublishedAt(article.publishedAt)}</span>
      </div>

      <h3
        className={`line-clamp-2 font-semibold text-text-primary ${
          featured ? 'text-2xl leading-tight' : 'text-lg leading-snug'
        }`}
      >
        {article.title}
      </h3>
      <p className="mt-2 line-clamp-3 text-sm leading-6 text-text-secondary">{article.summary}</p>

      <div className="mt-5 flex items-center justify-between gap-3 text-xs text-text-muted">
        <span>{article.source}</span>
        <span className="font-bold text-mu-red-dark group-hover:text-mu-red">읽기</span>
      </div>
    </Link>
  );
}
