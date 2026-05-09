import { notFound } from 'next/navigation';

import { SectionCard } from '@/components/ui/section-card';
import { formatNewsCategory, formatPublishedAt } from '@/lib/format';
import { getNewsBySlug } from '@/lib/services/club-service';

export default async function NewsDetailPage({
  params,
}: Readonly<{
  params: Promise<{ slug: string }>;
}>) {
  const { slug } = await params;
  const article = await getNewsBySlug(slug);

  if (!article) {
    notFound();
  }

  const paragraphs = article.content.split('\n\n');

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <SectionCard className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-mu-red/25 bg-mu-red/10 px-2.5 py-1 text-xs font-bold text-mu-red-dark">
            {formatNewsCategory(article.category)}
          </span>
          <span className="text-xs text-text-muted">{article.source}</span>
        </div>

        <h1 className="mt-4 text-4xl font-black leading-tight text-text-primary">
          {article.title}
        </h1>
        <p className="mt-3 text-base leading-7 text-text-secondary">{article.summary}</p>

        <div className="mt-5 text-sm text-text-muted">{formatPublishedAt(article.publishedAt)}</div>
      </SectionCard>

      <SectionCard title="기사 전문" description="핵심 문단을 읽기 편한 폭으로 정리했습니다.">
        <div className="space-y-4 text-sm leading-8 text-text-secondary sm:text-base">
          {paragraphs.map((paragraph, index) => (
            <p key={`${article.id}-paragraph-${index}`}>{paragraph}</p>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
