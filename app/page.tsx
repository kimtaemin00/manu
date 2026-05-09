import Link from 'next/link';

import { MatchCard } from '@/components/cards/match-card';
import { NewsCard } from '@/components/cards/news-card';
import { DataSourceBadge } from '@/components/ui/data-source-badge';
import { SectionCard } from '@/components/ui/section-card';
import {
  formatKickoff,
  formatStreakLabel,
  getOpponentName,
  getOpponentScore,
  getStatusLabel,
  getStatusStyle,
  getUnitedScore,
} from '@/lib/format';
import { getHomeFeedWithSource } from '@/lib/services/club-service';
import type { Match } from '@/types';

export const dynamic = 'force-dynamic';

function getFormPillStyle(value: string) {
  if (value === 'W') {
    return 'border-success-muted/25 bg-success-muted/10 text-emerald-700';
  }

  if (value === 'D') {
    return 'border-warning-muted/25 bg-warning-muted/10 text-amber-700';
  }

  return 'border-mu-red/30 bg-mu-red/10 text-mu-red-dark';
}

function HomeMatchHero({
  match,
  isFallbackLatestMatch,
}: Readonly<{
  match: Match;
  isFallbackLatestMatch: boolean;
}>) {
  const opponent = getOpponentName(match);
  const kickoffLabel = formatKickoff(match.kickoff);
  const isFinished = match.status === 'finished';
  const unitedScore = getUnitedScore(match);
  const opponentScore = getOpponentScore(match);

  return (
    <Link
      href={`/fixtures/${match.id}`}
      className="focus-ring group relative block overflow-hidden rounded-card border border-border-soft bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(255,248,240,0.98)_48%,rgba(218,41,28,0.1))] p-5 shadow-card sm:p-7 lg:p-9"
    >
      <div className="pointer-events-none absolute inset-y-6 left-0 w-1 bg-mu-red" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-mu-red-dark via-mu-red to-transparent" />
      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-mu-red/25 bg-mu-red/10 px-3 py-1 text-xs font-bold text-mu-red-dark">
              {isFallbackLatestMatch ? '최신 경기' : '다음 경기'}
            </span>
            <span className={`rounded-full border px-3 py-1 text-xs font-medium ${getStatusStyle(match.status)}`}>
              {getStatusLabel(match.status)}
            </span>
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-mu-red">
            {match.competition.name}
          </p>
          <h2 className="mt-3 text-4xl font-black leading-tight text-text-primary sm:text-5xl lg:text-6xl">
            Manchester United
            <span className="mx-2 text-mu-red">vs</span>
            {opponent}
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-7 text-text-secondary">
            {match.competition.stage ? `${match.competition.stage} · ` : ''}
            {match.isUnitedHome ? '홈' : '원정'} · {match.venue.name}, {match.venue.city}
          </p>
        </div>

        <div className="grid gap-3 sm:min-w-[20rem]">
          <div className="surface-tile rounded-card p-5">
            <p className="text-xs font-medium text-text-muted">
              {isFinished ? '최종 스코어' : '킥오프'}
            </p>
            <p className="mt-2 text-3xl font-black leading-tight text-text-primary">
              {isFinished ? `${unitedScore} - ${opponentScore}` : kickoffLabel}
            </p>
          </div>
          <span className="primary-cta inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold group-hover:bg-mu-red">
            {isFallbackLatestMatch ? '경기 기록 보기' : '경기 상세 보기'}
          </span>
        </div>
      </div>
    </Link>
  );
}

export default async function HomePage() {
  const { data: feed, source, debug } = await getHomeFeedWithSource();
  const latestAccessibleMatch =
    !feed.nextMatch && debug?.mode === 'historical-season'
      ? feed.recentResults[0] ?? null
      : null;
  const featuredMatch = feed.nextMatch ?? latestAccessibleMatch;
  const isFallbackLatestMatch = Boolean(latestAccessibleMatch);
  const formItems = [
    { label: '경기', value: feed.formSummary.played },
    { label: '승', value: feed.formSummary.wins },
    { label: '무', value: feed.formSummary.draws },
    { label: '패', value: feed.formSummary.losses },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-mu-red">Today Board</p>
          <h1 className="mt-1 text-3xl font-black text-text-primary sm:text-4xl">오늘의 맨유 상황판</h1>
        </div>
        <DataSourceBadge label="경기 데이터" source={source} note={debug?.note} />
      </div>

      {featuredMatch ? (
        <HomeMatchHero match={featuredMatch} isFallbackLatestMatch={isFallbackLatestMatch} />
      ) : (
        <SectionCard
          title="다음 경기"
          description={
            debug?.mode === 'historical-season'
              ? '현재 요금제에서 불러올 수 있는 최신 시즌 일정이 없어 다음 경기는 표시되지 않습니다.'
              : '예정된 경기가 없습니다.'
          }
        >
          <Link href="/fixtures" className="primary-cta inline-flex rounded-full px-5 py-3 text-sm font-semibold">
            일정 확인하기
          </Link>
        </SectionCard>
      )}

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.65fr)]">
        <div className="space-y-8">
          <SectionCard
            title="최근 결과"
            description="직전 경기의 스코어와 흐름을 빠르게 훑어보세요."
            action={
              <Link href="/fixtures" className="text-sm font-bold text-mu-red-dark hover:text-mu-red">
                전체 일정
              </Link>
            }
          >
            <div className="grid gap-3 md:grid-cols-2">
              {feed.recentResults.map((match) => (
                <MatchCard key={match.id} match={match} compact />
              ))}
            </div>
          </SectionCard>

          <SectionCard
            title="핵심 뉴스"
            description="팬이 지금 읽어야 할 세 가지 이야기만 먼저 보여드립니다."
            action={
              <Link href="/news" className="text-sm font-bold text-mu-red-dark hover:text-mu-red">
                전체 뉴스
              </Link>
            }
          >
            <div className="grid gap-3">
              {feed.topNews.slice(0, 3).map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          </SectionCard>
        </div>

        <SectionCard
          title="최근 폼"
          description={`최근 ${feed.formSummary.streak.length || feed.formSummary.played}경기 흐름과 결과 요약입니다.`}
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-2">
            {formItems.map((item) => (
              <div key={item.label} className="surface-tile rounded-card p-4 text-center">
                <p className="text-xs font-medium text-text-muted">{item.label}</p>
                <p className="mt-2 text-2xl font-bold text-text-primary">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-5">
            <p className="mb-3 text-xs font-semibold uppercase text-text-muted">최근 경기 순서</p>
            <div className="flex flex-wrap gap-2">
              {feed.formSummary.streak.map((item, index) => (
                <span
                  key={`${item}-${index}`}
                  className={`inline-flex h-10 min-w-10 items-center justify-center rounded-full border px-3 text-sm font-bold ${getFormPillStyle(
                    item,
                  )}`}
                >
                  {formatStreakLabel(item)}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-2">
            <div className="surface-tile rounded-[1rem] px-4 py-3">
              <p className="text-xs text-text-muted">승률 감각</p>
              <p className="mt-1 text-sm font-semibold text-text-primary">
                {feed.formSummary.played > 0
                  ? `${Math.round((feed.formSummary.wins / feed.formSummary.played) * 100)}%`
                  : '집계 대기'}
              </p>
            </div>
            <div className="surface-tile rounded-[1rem] px-4 py-3">
              <p className="text-xs text-text-muted">오늘 체크 포인트</p>
              <p className="mt-1 text-sm font-semibold text-text-primary">
                일정, 결과, 뉴스까지 한 화면에서 확인
              </p>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
