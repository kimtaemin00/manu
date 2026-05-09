import { MatchCard } from '@/components/cards/match-card';
import { DataSourceBadge } from '@/components/ui/data-source-badge';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { SectionCard } from '@/components/ui/section-card';
import { getFixturesWithSource } from '@/lib/services/club-service';

export const dynamic = 'force-dynamic';

export default async function FixturesPage() {
  const { data: fixtures, source, debug } = await getFixturesWithSource();
  const upcoming = fixtures.filter((match) => match.status === 'scheduled');
  const finished = fixtures.filter((match) => match.status === 'finished');

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      <PageHeader
        eyebrow="일정"
        title="매치 일정"
        description="예정 경기는 킥오프를, 지난 경기는 스코어를 먼저 볼 수 있게 정리했습니다."
        action={<DataSourceBadge label="경기 데이터" source={source} note={debug?.note} />}
      />

      <div className="grid gap-8 xl:grid-cols-2">
        <SectionCard
          title="예정 경기"
          description="대회, 상대, 킥오프 시간을 중심으로 정리했습니다."
          action={
            <span className="rounded-full border border-border-soft bg-app-bg-soft px-3 py-1 text-xs font-semibold text-text-secondary">
              {upcoming.length}경기
            </span>
          }
        >
          {upcoming.length === 0 ? (
            <EmptyState
              title="예정된 경기가 없습니다."
              description={
                debug?.mode === 'historical-season'
                  ? '현재 요금제에서는 최신 시즌 예정 경기를 불러올 수 없어, 접근 가능한 최근 시즌 실데이터만 표시하고 있습니다.'
                  : '새 일정이 추가되면 이곳에서 바로 확인할 수 있습니다.'
              }
            />
          ) : (
            <div className="grid gap-3">
              {upcoming.map((match) => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="지난 경기"
          description="직전 경기 결과와 상세 기록을 빠르게 훑어보세요."
          action={
            <span className="rounded-full border border-border-soft bg-app-bg-soft px-3 py-1 text-xs font-semibold text-text-secondary">
              {finished.length}경기
            </span>
          }
        >
          {finished.length === 0 ? (
            <EmptyState
              title="지난 경기 기록이 없습니다."
              description="종료된 경기가 생기면 결과와 상세 데이터를 이곳에 표시합니다."
            />
          ) : (
            <div className="grid gap-3">
              {finished.map((match) => (
                <MatchCard key={match.id} match={match} compact />
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
