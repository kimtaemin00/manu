import type { LineupPlayer, MatchEvent, PlayerRating } from '@/types';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionCard } from '@/components/ui/section-card';

function getEventLabel(type: MatchEvent['type']) {
  switch (type) {
    case 'goal':
      return '골';
    case 'yellow-card':
      return '경고';
    case 'red-card':
      return '퇴장';
    case 'substitution':
      return '교체';
    default:
      return type;
  }
}

export function MatchTimelineSection({
  events,
}: Readonly<{ events: MatchEvent[] }>) {
  return (
    <SectionCard
      title="타임라인"
      description="득점, 카드, 교체를 분 단위로 빠르게 따라갑니다."
    >
      {events.length === 0 ? (
        <EmptyState
          title="등록된 이벤트가 아직 없습니다."
          description="실시간 데이터가 연결되면 주요 장면이 이곳에 표시됩니다."
        />
      ) : (
        <div className="space-y-3">
          {events.map((event, index) => (
            <div
              key={`${event.minute}-${event.player}-${index}`}
              className="surface-tile rounded-card p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-text-primary">
                    {event.player}
                  </p>
                  {event.secondaryText ? (
                    <p className="mt-1 text-sm text-text-secondary">{event.secondaryText}</p>
                  ) : null}
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-mu-red-soft">{event.minute}&apos;</p>
                  <p className="text-xs text-text-muted">{getEventLabel(event.type)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

function TeamLineupColumn({
  title,
  players,
}: Readonly<{ title: string; players: LineupPlayer[] }>) {
  const starters = players.filter((player) => player.role === 'starter');
  const bench = players.filter((player) => player.role === 'bench');

  return (
    <div className="rounded-card border border-border-soft bg-app-bg-soft/80 p-4">
      <div>
        <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
        <div className="mt-3 space-y-2">
          {starters.map((player) => (
            <div
              key={`${title}-${player.id}`}
              className="flex items-center justify-between rounded-lg border border-border-soft bg-white px-3 py-2"
            >
              <span className="text-sm text-text-primary">
                #{player.number} {player.name}
              </span>
              <span className="text-xs text-text-muted">{player.position}</span>
            </div>
          ))}
        </div>
      </div>

      {bench.length > 0 ? (
        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase text-text-muted">
            벤치
          </p>
          <div className="space-y-2">
            {bench.map((player) => (
              <div
                key={`${title}-bench-${player.id}`}
                className="flex items-center justify-between rounded-lg border border-border-soft bg-surface-base/75 px-3 py-2"
              >
                <span className="text-sm text-text-secondary">
                  #{player.number} {player.name}
                </span>
                <span className="text-xs text-text-muted">{player.position}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function LineupSection({
  lineups,
  isUnitedHome,
}: Readonly<{ lineups: LineupPlayer[]; isUnitedHome: boolean }>) {
  const home = lineups.filter((player) => player.team === 'home');
  const away = lineups.filter((player) => player.team === 'away');

  return (
    <SectionCard
      title="라인업"
      description="선발과 벤치를 팀별로 나눠 경기 구조를 빠르게 봅니다."
    >
      {lineups.length === 0 ? (
        <EmptyState
          title="라인업이 아직 공개되지 않았습니다."
          description="실제 API를 연결하면 경기 시작 전 자동 갱신되도록 확장할 수 있습니다."
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          <TeamLineupColumn title={isUnitedHome ? '맨유' : '상대 팀'} players={home} />
          <TeamLineupColumn title={isUnitedHome ? '상대 팀' : '맨유'} players={away} />
        </div>
      )}
    </SectionCard>
  );
}

function RatingList({
  title,
  ratings,
}: Readonly<{ title: string; ratings: PlayerRating[] }>) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
      <div className="mt-3 space-y-3">
        {ratings.map((rating) => (
          <div key={`${title}-${rating.playerId}`}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-text-secondary">{rating.playerName}</span>
              <span className="font-bold text-text-primary">{rating.rating.toFixed(1)}</span>
            </div>
            <div className="h-2 rounded-full bg-surface-elevated">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-mu-red-dark to-mu-red-soft"
                style={{ width: `${Math.min((rating.rating / 10) * 100, 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PlayerRatingsSection({
  ratings,
  isUnitedHome,
}: Readonly<{ ratings: PlayerRating[]; isUnitedHome: boolean }>) {
  const homeRatings = ratings
    .filter((rating) => rating.team === 'home')
    .sort((a, b) => b.rating - a.rating);

  const awayRatings = ratings
    .filter((rating) => rating.team === 'away')
    .sort((a, b) => b.rating - a.rating);

  return (
    <SectionCard
      title="선수 평점"
      description="경기 종료 후 주요 선수 퍼포먼스를 한눈에 비교합니다."
    >
      {ratings.length === 0 ? (
        <EmptyState
          title="평점 데이터가 아직 없습니다."
          description="평점 공급 데이터가 연결되면 경기 종료 후 자동으로 채워집니다."
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <RatingList title={isUnitedHome ? '맨유' : '상대 팀'} ratings={homeRatings} />
          <RatingList title={isUnitedHome ? '상대 팀' : '맨유'} ratings={awayRatings} />
        </div>
      )}
    </SectionCard>
  );
}
