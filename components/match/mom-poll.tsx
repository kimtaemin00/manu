'use client';

import { useEffect, useState } from 'react';

import type {
  ApiResponse,
  LineupPlayer,
  MomVoteRequest,
  MomVoteSummary,
  PlayerRating,
} from '@/types';
import { SectionCard } from '@/components/ui/section-card';

interface MomPollProps {
  fixtureId: string;
  ratings: PlayerRating[];
  lineups: LineupPlayer[];
  isUnitedHome: boolean;
}

interface MomCandidate {
  playerId: string;
  playerName: string;
  rating: number | null;
  source: 'rating' | 'lineup';
}

export function MomPoll({
  fixtureId,
  ratings,
  lineups,
  isUnitedHome,
}: Readonly<MomPollProps>) {
  const unitedTeam = isUnitedHome ? 'home' : 'away';
  const ratedCandidates: MomCandidate[] = [...ratings]
    .filter((rating) => rating.team === unitedTeam)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4)
    .map((rating) => ({
      playerId: rating.playerId,
      playerName: rating.playerName,
      rating: rating.rating,
      source: 'rating',
    }));
  const lineupCandidates: MomCandidate[] = lineups
    .filter((player) => player.team === unitedTeam && player.role === 'starter')
    .slice(0, 4)
    .map((player) => ({
      playerId: player.id,
      playerName: player.name,
      rating: null,
      source: 'lineup',
    }));
  const candidates = ratedCandidates.length > 0 ? ratedCandidates : lineupCandidates;

  const [summary, setSummary] = useState<MomVoteSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [submittingPlayerId, setSubmittingPlayerId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  const selectedId = summary?.userVotePlayerId ?? null;
  const voteCountByPlayerId = new Map(
    (summary?.results ?? []).map((result) => [result.playerId, result.voteCount]),
  );
  const votingUnavailable = !isLoading && !summary && Boolean(errorMessage);

  useEffect(() => {
    let isMounted = true;

    async function loadVotes() {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const response = await fetch(`/api/votes?fixtureId=${encodeURIComponent(fixtureId)}`, {
          cache: 'no-store',
        });
        const payload = (await response.json()) as ApiResponse<MomVoteSummary | null>;

        if (!response.ok || !payload.success || !payload.data) {
          throw new Error(payload.error ?? '투표 정보를 불러오지 못했습니다.');
        }

        if (isMounted) {
          setSummary(payload.data);
        }
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setSummary(null);
        setErrorMessage(
          error instanceof Error ? error.message : '투표 정보를 불러오지 못했습니다.',
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadVotes();

    return () => {
      isMounted = false;
    };
  }, [fixtureId]);

  async function handleVote(candidate: MomCandidate) {
    setSubmittingPlayerId(candidate.playerId);
    setErrorMessage(null);
    setNoticeMessage(null);

    try {
      const requestBody: MomVoteRequest = {
        fixtureId,
        playerId: candidate.playerId,
        playerName: candidate.playerName,
      };

      const response = await fetch('/api/votes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });
      const payload = (await response.json()) as ApiResponse<MomVoteSummary | null>;

      if (!response.ok || !payload.success || !payload.data) {
        throw new Error(payload.error ?? '투표를 저장하지 못했습니다.');
      }

      setSummary(payload.data);
      setNoticeMessage('투표가 저장되었습니다. 한 경기당 1표만 반영됩니다.');
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : '투표를 저장하지 못했습니다.',
      );
    } finally {
      setSubmittingPlayerId(null);
    }
  }

  const description = isLoading
    ? '팬 투표 현황을 불러오는 중입니다.'
    : `총 ${summary?.totalVotes ?? 0}표가 집계되었습니다. 한 경기당 1표만 반영됩니다.`;

  if (candidates.length === 0) {
    return null;
  }

  return (
    <SectionCard
      title="팬 MOM 투표"
      description="팬이 뽑는 오늘의 선수입니다. 한 경기당 1표만 반영됩니다."
    >
      {errorMessage ? (
        <p className="mb-4 rounded-card border border-warning-muted/25 bg-warning-muted/10 px-4 py-3 text-sm text-amber-700">
          {errorMessage}
        </p>
      ) : null}

      {noticeMessage ? (
        <p className="mb-4 rounded-card border border-success-muted/25 bg-success-muted/10 px-4 py-3 text-sm text-emerald-700">
          {noticeMessage}
        </p>
      ) : null}

      <p className="mb-4 text-sm leading-6 text-text-secondary">{description}</p>

      <div className="grid gap-3">
        {candidates.map((candidate) => {
          const isSelected = selectedId === candidate.playerId;
          const isSubmitting = submittingPlayerId === candidate.playerId;
          const voteCount = voteCountByPlayerId.get(candidate.playerId) ?? 0;
          const secondaryLabel =
            candidate.source === 'rating' && candidate.rating !== null
              ? `평점 ${candidate.rating.toFixed(1)}`
              : '선발 라인업 기준 후보';

          return (
            <button
              key={candidate.playerId}
              type="button"
              onClick={() => handleVote(candidate)}
              disabled={isSubmitting || submittingPlayerId !== null || votingUnavailable}
              className={`rounded-card border p-4 text-left transition ${
                isSelected
                  ? 'border-mu-red/40 bg-mu-red/10 shadow-[0_14px_28px_rgba(218,41,28,0.11)]'
                  : 'border-border-soft bg-white/85 hover:border-mu-red/30'
              } ${isSubmitting || submittingPlayerId !== null || votingUnavailable ? 'cursor-not-allowed opacity-80' : ''}`}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-text-primary">{candidate.playerName}</p>
                  <p className="mt-1 text-xs text-text-muted">득표 {voteCount}표</p>
                  <p className="mt-1 text-xs text-text-muted">{secondaryLabel}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs ${
                    isSelected ? 'bg-mu-red text-white' : 'bg-surface-elevated text-text-secondary'
                  }`}
                >
                  {isSubmitting ? '저장 중' : isSelected ? '내 선택' : '투표하기'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {votingUnavailable ? (
        <p className="mt-4 text-xs leading-5 text-text-muted">
          투표 저장소가 준비되면 이 영역에서 바로 팬 MOM 투표를 집계합니다.
        </p>
      ) : null}
    </SectionCard>
  );
}
