import Link from 'next/link';

import {
  formatKickoff,
  getOpponentName,
  getOpponentScore,
  getStatusLabel,
  getStatusStyle,
  getUnitedResult,
  getUnitedResultLabel,
  getUnitedScore,
} from '@/lib/format';
import type { Match } from '@/types';

interface MatchCardProps {
  match: Match;
  compact?: boolean;
}

export function MatchCard({
  match,
  compact = false,
}: Readonly<MatchCardProps>) {
  const opponent = getOpponentName(match);
  const unitedScore = getUnitedScore(match);
  const opponentScore = getOpponentScore(match);
  const result = getUnitedResult(match);
  const resultLabel = getUnitedResultLabel(match);
  const isFinished = match.status === 'finished';
  const kickoffLabel = formatKickoff(match.kickoff);
  const venueLabel = `${match.isUnitedHome ? '홈' : '원정'} · ${match.venue.name}`;

  return (
    <Link
      href={`/fixtures/${match.id}`}
      className={`interactive-card group relative block h-full overflow-hidden rounded-card p-4 focus-ring sm:p-5 ${
        compact ? 'sm:p-4' : ''
      }`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-mu-red via-mu-red-soft to-transparent opacity-80" />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-bold uppercase tracking-[0.12em] text-mu-red">
            {match.competition.name}
          </p>
          {match.competition.stage ? (
            <p className="mt-1 text-xs text-text-muted">{match.competition.stage}</p>
          ) : null}
        </div>
        <span
          className={`inline-flex shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusStyle(
            match.status,
          )}`}
        >
          {getStatusLabel(match.status)}
        </span>
      </div>

      <div className="mt-5 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-text-muted">Manchester United</p>
          <h3 className={`${compact ? 'text-base' : 'text-xl'} mt-1 font-semibold text-text-primary`}>
            {opponent}전
          </h3>
          <p className="mt-2 line-clamp-1 text-sm text-text-secondary">
            {venueLabel}
          </p>
        </div>

        {isFinished ? (
          <div className="shrink-0 text-right">
            <p className={`${compact ? 'text-2xl' : 'text-3xl'} font-bold text-text-primary`}>
              {unitedScore} - {opponentScore}
            </p>
            {resultLabel ? (
              <span
                className={`mt-2 inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${
                  result === 'win'
                    ? 'border-success-muted/25 bg-success-muted/10 text-emerald-700'
                    : result === 'loss'
                      ? 'border-mu-red/30 bg-mu-red/10 text-mu-red-dark'
                      : 'border-warning-muted/25 bg-warning-muted/10 text-amber-700'
                }`}
              >
                {resultLabel}
              </span>
            ) : null}
          </div>
        ) : (
          <div className="max-w-[9.5rem] shrink-0 text-right">
            <p className="text-xs font-medium text-text-muted">킥오프</p>
            <p className={`${compact ? 'text-base' : 'text-lg'} mt-1 font-semibold leading-snug text-text-primary`}>
              {kickoffLabel}
            </p>
          </div>
        )}
      </div>

      {!compact ? (
        <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-text-muted">
          <span className="surface-tile rounded-full px-3 py-1">{kickoffLabel}</span>
          <span className="surface-tile rounded-full px-3 py-1">{match.venue.city}</span>
          <span className="surface-tile rounded-full px-3 py-1">
            {match.isUnitedHome ? '홈 경기' : '원정 경기'}
          </span>
        </div>
      ) : null}
    </Link>
  );
}
