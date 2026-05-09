import { NewsCard } from '@/components/cards/news-card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { SectionCard } from '@/components/ui/section-card';
import { getNews } from '@/lib/services/club-service';

export default async function NewsPage() {
  const articles = await getNews();
  const [featuredArticle, ...restArticles] = articles;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      <PageHeader
        eyebrow="뉴스"
        title="뉴스 피드"
        description="매치데이, 부상, 전술, 이적 소식을 팬이 읽기 좋은 순서로 정리했습니다."
      />

      <SectionCard
        title="에디토리얼 브리핑"
        description="가장 중요한 이야기부터 크게 보고, 나머지는 빠르게 훑어보세요."
      >
        {articles.length === 0 ? (
          <EmptyState
            title="표시할 뉴스가 아직 없습니다."
            description="새 기사 데이터가 준비되면 이곳에 바로 반영됩니다."
          />
        ) : (
          <div className="space-y-4">
            {featuredArticle ? <NewsCard article={featuredArticle} featured /> : null}
            <div className="grid gap-4 md:grid-cols-2">
              {restArticles.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
