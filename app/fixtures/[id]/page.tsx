import { notFound } from 'next/navigation';

import {
  LineupSection,
  MatchTimelineSection,
  PlayerRatingsSection,
} from '@/components/match/match-detail-sections';
import { MomPoll } from '@/components/match/mom-poll';
import { DataSourceBadge } from '@/components/ui/data-source-badge';
import { SectionCard } from '@/components/ui/section-card';
import {
  formatKickoff,
  getStatusLabel,
  getStatusStyle,
} from '@/lib/format';
import { getFixtureByIdWithSource } from '@/lib/services/club-service';

export const dynamic = 'force-dynamic';

export default async function FixtureDetailPage({
  params,
}: Readonly<{
  params: Promise<{ id: string }>;
}>) {
  const { id } = await params;
  const { data: match, source, debug } = await getFixtureByIdWithSource(id);

  if (!match) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      <SectionCard className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-mu-red-dark via-mu-red to-transparent" />
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-mu-red">
              {match.competition.name}
            </p>
            <h1 className="mt-3 text-3xl font-black text-text-primary sm:text-4xl">
              {match.homeTeam.name} vs {match.awayTeam.name}
            </h1>
            <p className="mt-3 text-sm text-text-secondary">
              {match.competition.stage ? `${match.competition.stage} · ` : ''}
              {formatKickoff(match.kickoff)}
            </p>
            <p className="mt-1 text-sm text-text-muted">
              {match.venue.name} · {match.venue.city}
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            <span
              className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${getStatusStyle(
                match.status,
              )}`}
            >
              {getStatusLabel(match.status)}
            </span>
            <DataSourceBadge label="상세 데이터" source={source} note={debug?.note} />
          </div>
        </div>

        <div className="mt-7 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 rounded-card border border-border-soft bg-app-bg-soft/85 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] sm:gap-5 sm:p-6">
          <div className="min-w-0">
            <p className="line-clamp-2 text-sm font-medium text-text-secondary">{match.homeTeam.name}</p>
            <p className="mt-2 text-5xl font-black text-text-primary">{match.score.home ?? '-'}</p>
          </div>
          <div className="text-center">
            <p className="rounded-full border border-mu-red/20 bg-white px-3 py-1 text-[11px] font-bold uppercase text-mu-red-dark">
              {match.status === 'finished' ? 'FT' : match.status === 'live' ? 'Live' : 'Kickoff'}
            </p>
            <p className="mt-2 text-sm font-medium text-text-secondary">
              {match.status === 'finished' ? '최종' : formatKickoff(match.kickoff)}
            </p>
          </div>
          <div className="text-right">
            <p className="line-clamp-2 text-sm font-medium text-text-secondary">{match.awayTeam.name}</p>
            <p className="mt-2 text-5xl font-black text-text-primary">{match.score.away ?? '-'}</p>
          </div>
        </div>
      </SectionCard>

      <MatchTimelineSection events={match.events} />
      <LineupSection lineups={match.lineups} isUnitedHome={match.isUnitedHome} />
      <PlayerRatingsSection ratings={match.ratings} isUnitedHome={match.isUnitedHome} />
      <MomPoll
        fixtureId={match.id}
        ratings={match.ratings}
        lineups={match.lineups}
        isUnitedHome={match.isUnitedHome}
      />
    </div>
  );
}
