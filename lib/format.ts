import type { Match, NewsArticle, Player, PositionGroup } from '@/types';

const statusLabelMap: Record<Match['status'], string> = {
  scheduled: '경기 전',
  live: '진행 중',
  finished: '경기 종료',
};

const statusStyleMap: Record<Match['status'], string> = {
  scheduled: 'border-border-soft bg-surface-elevated/80 text-text-secondary',
  live: 'border-mu-red/40 bg-mu-red/10 text-mu-red-dark shadow-[0_10px_22px_rgba(218,41,28,0.12)]',
  finished: 'border-success-muted/25 bg-success-muted/10 text-emerald-700',
};

const newsCategoryMap: Record<NewsArticle['category'], string> = {
  matchday: '매치데이',
  transfer: '이적설',
  injury: '부상 소식',
  analysis: '전술 분석',
};

const playerAvailabilityMap: Record<Player['availability'], string> = {
  available: '출전 가능',
  doubt: '출전 불투명',
  injury: '부상',
};

const positionGroupMap: Record<PositionGroup, string> = {
  GK: '골키퍼',
  DF: '수비수',
  MF: '미드필더',
  FW: '공격수',
};

const streakLabelMap: Record<string, string> = {
  W: '승',
  D: '무',
  L: '패',
};

export function formatKickoff(value: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

export function formatPublishedAt(value: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

export function getStatusLabel(status: Match['status']): string {
  return statusLabelMap[status];
}

export function getStatusStyle(status: Match['status']): string {
  return statusStyleMap[status];
}

export function formatNewsCategory(category: NewsArticle['category']): string {
  return newsCategoryMap[category];
}

export function formatPlayerAvailability(availability: Player['availability']): string {
  return playerAvailabilityMap[availability];
}

export function formatPositionGroup(positionGroup: PositionGroup): string {
  return positionGroupMap[positionGroup];
}

export function formatStreakLabel(value: string): string {
  return streakLabelMap[value] ?? value;
}

export function getOpponentName(match: Match): string {
  return match.isUnitedHome ? match.awayTeam.name : match.homeTeam.name;
}

export function getUnitedScore(match: Match): number | null {
  return match.isUnitedHome ? match.score.home : match.score.away;
}

export function getOpponentScore(match: Match): number | null {
  return match.isUnitedHome ? match.score.away : match.score.home;
}

export function getUnitedResult(match: Match): 'win' | 'draw' | 'loss' | null {
  if (match.status !== 'finished') {
    return null;
  }

  const unitedScore = getUnitedScore(match);
  const opponentScore = getOpponentScore(match);

  if (unitedScore === null || opponentScore === null) {
    return null;
  }

  if (unitedScore > opponentScore) {
    return 'win';
  }

  if (unitedScore < opponentScore) {
    return 'loss';
  }

  return 'draw';
}

export function getUnitedResultLabel(match: Match): string | null {
  const result = getUnitedResult(match);

  if (result === 'win') {
    return '승리';
  }

  if (result === 'loss') {
    return '패배';
  }

  if (result === 'draw') {
    return '무승부';
  }

  return null;
}

export function groupPlayersByPosition(players: Player[]) {
  return {
    GK: players.filter((player) => player.positionGroup === 'GK'),
    DF: players.filter((player) => player.positionGroup === 'DF'),
    MF: players.filter((player) => player.positionGroup === 'MF'),
    FW: players.filter((player) => player.positionGroup === 'FW'),
  };
}
