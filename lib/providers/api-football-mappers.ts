import type {
  HomeFeed,
  LineupPlayer,
  Match,
  MatchEvent,
  MatchEventType,
  MatchStatus,
  Player,
  PlayerRating,
  PositionGroup,
  TeamRef,
} from '@/types';

export const API_FOOTBALL_TEAM_ID = 33;

type MaybeNumber = number | string | null | undefined;

const TEAM_NAME_MAP: Record<string, string> = {
  'Manchester United': '맨체스터 유나이티드',
  Newcastle: '뉴캐슬',
  'Newcastle United': '뉴캐슬 유나이티드',
  Chelsea: '첼시',
  Everton: '에버턴',
  Tottenham: '토트넘',
  'Tottenham Hotspur': '토트넘 홋스퍼',
  'Aston Villa': '애스턴 빌라',
  Lyon: '리옹',
  'Olympique Lyonnais': '올랭피크 리옹',
};

const LEAGUE_NAME_MAP: Record<string, string> = {
  'Premier League': '프리미어리그',
  'UEFA Europa League': 'UEFA 유로파리그',
  'UEFA Champions League': 'UEFA 챔피언스리그',
  'FA Cup': 'FA컵',
  'League Cup': '리그컵',
  'EFL Cup': '리그컵',
  'Carabao Cup': '카라바오컵',
  'Club Friendlies': '클럽 친선경기',
};

const VENUE_NAME_MAP: Record<string, string> = {
  'Old Trafford': '올드 트래퍼드',
  'St. James\' Park': '세인트 제임스 파크',
  'St. James Park': '세인트 제임스 파크',
  'Stamford Bridge': '스탬퍼드 브리지',
  'Tottenham Hotspur Stadium': '토트넘 홋스퍼 스타디움',
};

const CITY_NAME_MAP: Record<string, string> = {
  Manchester: '맨체스터',
  London: '런던',
  Liverpool: '리버풀',
  Newcastle: '뉴캐슬',
  Lyon: '리옹',
};

const EVENT_DETAIL_MAP: Record<string, string> = {
  'Normal Goal': '득점',
  Penalty: '페널티킥',
  'Own Goal': '자책골',
  'Yellow Card': '경고',
  'Red Card': '퇴장',
  'Second Yellow card': '경고 누적 퇴장',
};

const POSITION_LABEL_MAP: Record<string, string> = {
  Goalkeeper: '골키퍼',
  Defender: '수비수',
  Midfielder: '미드필더',
  Attacker: '공격수',
  Forward: '공격수',
  GK: '골키퍼',
  DF: '수비수',
  MF: '미드필더',
  FW: '공격수',
};

function toNumber(value: MaybeNumber): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function toString(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function slugify(...parts: Array<string | number | null | undefined>): string {
  const value = parts
    .filter(
      (part): part is string | number => part !== null && part !== undefined && `${part}`.trim().length > 0,
    )
    .join('-');

  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function localizeFromMap(value: string | null, map: Record<string, string>, fallback: string): string {
  if (!value) {
    return fallback;
  }

  return map[value] ?? value;
}

function localizeTeamName(name: string | null): string {
  return localizeFromMap(name, TEAM_NAME_MAP, '알 수 없는 팀');
}

function localizeLeagueName(name: string | null): string {
  return localizeFromMap(name, LEAGUE_NAME_MAP, '대회 정보');
}

function localizeVenueName(name: string | null): string {
  return localizeFromMap(name, VENUE_NAME_MAP, '경기장 정보 없음');
}

function localizeCityName(name: string | null): string {
  return localizeFromMap(name, CITY_NAME_MAP, '도시 정보 없음');
}

function buildShortName(code: string | null, name: string | null): string {
  if (code) {
    return code.toUpperCase();
  }

  const rawName = name ?? 'TEAM';
  const words = rawName.split(/\s+/).filter(Boolean);

  if (words.length >= 2) {
    return words
      .slice(0, 3)
      .map((word) => word[0]?.toUpperCase() ?? '')
      .join('');
  }

  return rawName.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'TEAM';
}

function localizeStage(round: string | null): string | undefined {
  if (!round) {
    return undefined;
  }

  const regularSeasonMatch = round.match(/regular season\s*-\s*(\d+)/i);

  if (regularSeasonMatch?.[1]) {
    return `${regularSeasonMatch[1]}라운드`;
  }

  const roundOfMatch = round.match(/round of (\d+)/i);

  if (roundOfMatch?.[1]) {
    return `${roundOfMatch[1]}강`;
  }

  if (/quarter[-\s]?final/i.test(round)) {
    return '8강';
  }

  if (/semi[-\s]?final/i.test(round)) {
    return '4강';
  }

  if (/final/i.test(round)) {
    return '결승';
  }

  if (/play[-\s]?off/i.test(round)) {
    return '플레이오프';
  }

  return round;
}

function mapPositionGroup(position: string | null): PositionGroup {
  const value = position?.toLowerCase() ?? '';

  if (value.includes('goal')) {
    return 'GK';
  }

  if (value.includes('def')) {
    return 'DF';
  }

  if (value.includes('mid')) {
    return 'MF';
  }

  return 'FW';
}

function mapPositionLabel(position: string | null): string {
  if (!position) {
    return '포지션 정보 없음';
  }

  return POSITION_LABEL_MAP[position] ?? position;
}

function getEventType(type: string | null, detail: string | null): MatchEventType | null {
  const value = `${type ?? ''} ${detail ?? ''}`.toLowerCase();

  if (value.includes('goal')) {
    return 'goal';
  }

  if (value.includes('yellow')) {
    return 'yellow-card';
  }

  if (value.includes('red')) {
    return 'red-card';
  }

  if (value.includes('subst')) {
    return 'substitution';
  }

  return null;
}

function getDefaultSecondaryText(type: MatchEventType): string | undefined {
  switch (type) {
    case 'goal':
      return '득점';
    case 'yellow-card':
      return '경고';
    case 'red-card':
      return '퇴장';
    case 'substitution':
      return '교체';
    default:
      return undefined;
  }
}

function getUnitedPerspectiveScore(match: Match): { united: number; opponent: number } {
  return {
    united: match.isUnitedHome ? match.score.home ?? 0 : match.score.away ?? 0,
    opponent: match.isUnitedHome ? match.score.away ?? 0 : match.score.home ?? 0,
  };
}

function getTeamSide(
  match: Pick<Match, 'homeTeam' | 'awayTeam'>,
  teamId: MaybeNumber,
  fallbackName?: string | null,
): 'home' | 'away' | null {
  const normalizedId = toNumber(teamId);

  if (normalizedId !== null) {
    const candidateId = String(normalizedId);

    if (candidateId === match.homeTeam.id) {
      return 'home';
    }

    if (candidateId === match.awayTeam.id) {
      return 'away';
    }
  }

  const name = toString(fallbackName);

  if (!name) {
    return null;
  }

  const localizedName = localizeTeamName(name);

  if (localizedName === match.homeTeam.name || name === match.homeTeam.name) {
    return 'home';
  }

  if (localizedName === match.awayTeam.name || name === match.awayTeam.name) {
    return 'away';
  }

  return null;
}

function sortPlayers(players: Player[]): Player[] {
  const groupOrder: Record<PositionGroup, number> = {
    GK: 1,
    DF: 2,
    MF: 3,
    FW: 4,
  };

  return [...players].sort((a, b) => {
    const byGroup = groupOrder[a.positionGroup] - groupOrder[b.positionGroup];

    if (byGroup !== 0) {
      return byGroup;
    }

    return a.shirtNumber - b.shirtNumber;
  });
}

function byKickoffAsc(a: Match, b: Match): number {
  return new Date(a.kickoff).getTime() - new Date(b.kickoff).getTime();
}

function byKickoffDesc(a: Match, b: Match): number {
  return new Date(b.kickoff).getTime() - new Date(a.kickoff).getTime();
}

export interface ApiFootballEnvelope<T> {
  response?: T[];
  errors?: Record<string, unknown> | string[] | string | null;
  results?: number;
}

export interface ApiFootballFixtureItem {
  fixture?: {
    id?: number;
    date?: string;
    timestamp?: number;
    venue?: {
      name?: string | null;
      city?: string | null;
    } | null;
    status?: {
      short?: string | null;
      long?: string | null;
      elapsed?: number | null;
    } | null;
  } | null;
  league?: {
    id?: number;
    name?: string;
    round?: string | null;
  } | null;
  teams?: {
    home?: {
      id?: number;
      name?: string;
      code?: string | null;
    } | null;
    away?: {
      id?: number;
      name?: string;
      code?: string | null;
    } | null;
  } | null;
  goals?: {
    home?: number | null;
    away?: number | null;
  } | null;
  events?: ApiFootballEventItem[] | null;
  lineups?: ApiFootballLineupItem[] | null;
  players?: ApiFootballFixturePlayersItem[] | null;
}

export interface ApiFootballEventItem {
  time?: {
    elapsed?: number | null;
    extra?: number | null;
  } | null;
  team?: {
    id?: number;
    name?: string;
  } | null;
  player?: {
    id?: number | null;
    name?: string | null;
  } | null;
  assist?: {
    id?: number | null;
    name?: string | null;
  } | null;
  type?: string | null;
  detail?: string | null;
  comments?: string | null;
}

export interface ApiFootballLineupItem {
  team?: {
    id?: number;
    name?: string;
  } | null;
  startXI?: Array<{
    player?: {
      id?: number | null;
      name?: string | null;
      number?: number | null;
      pos?: string | null;
    } | null;
  }> | null;
  substitutes?: Array<{
    player?: {
      id?: number | null;
      name?: string | null;
      number?: number | null;
      pos?: string | null;
    } | null;
  }> | null;
}

export interface ApiFootballFixturePlayersItem {
  team?: {
    id?: number;
    name?: string;
  } | null;
  players?: Array<{
    player?: {
      id?: number | null;
      name?: string | null;
    } | null;
    statistics?: Array<{
      games?: {
        rating?: string | null;
      } | null;
    }> | null;
  }> | null;
}

export interface ApiFootballSquadItem {
  team?: {
    id?: number;
    name?: string;
  } | null;
  players?: Array<{
    id?: number;
    name?: string;
    age?: number | null;
    number?: number | null;
    position?: string | null;
    photo?: string | null;
  }> | null;
}

export function mapApiFootballStatus(short: string | null, elapsed?: number | null): MatchStatus {
  const code = short?.toUpperCase() ?? '';

  if (['FT', 'AET', 'PEN', 'ABD', 'AWD', 'WO', 'CANC'].includes(code)) {
    return 'finished';
  }

  if (
    elapsed ||
    ['1H', 'HT', '2H', 'ET', 'BT', 'P', 'LIVE', 'INT', 'SUSP'].includes(code)
  ) {
    return 'live';
  }

  return 'scheduled';
}

export function mapFixture(item: ApiFootballFixtureItem): Match {
  const rawHomeTeam = item.teams?.home;
  const rawAwayTeam = item.teams?.away;
  const rawHomeName = toString(rawHomeTeam?.name);
  const rawAwayName = toString(rawAwayTeam?.name);
  const rawDate = toString(item.fixture?.date);
  const fallbackDate =
    toNumber(item.fixture?.timestamp) !== null
      ? new Date((toNumber(item.fixture?.timestamp) ?? 0) * 1000).toISOString()
      : new Date().toISOString();

  const homeTeam: TeamRef = {
    id: String(toNumber(rawHomeTeam?.id) ?? slugify(rawHomeName ?? 'home')),
    name: localizeTeamName(rawHomeName),
    shortName: buildShortName(toString(rawHomeTeam?.code), rawHomeName),
  };

  const awayTeam: TeamRef = {
    id: String(toNumber(rawAwayTeam?.id) ?? slugify(rawAwayName ?? 'away')),
    name: localizeTeamName(rawAwayName),
    shortName: buildShortName(toString(rawAwayTeam?.code), rawAwayName),
  };

  const fixtureId = String(
    toNumber(item.fixture?.id) ?? slugify(homeTeam.shortName, awayTeam.shortName, rawDate ?? fallbackDate),
  );

  return {
    id: fixtureId,
    slug: slugify(homeTeam.name, 'vs', awayTeam.name, fixtureId),
    status: mapApiFootballStatus(
      toString(item.fixture?.status?.short),
      toNumber(item.fixture?.status?.elapsed),
    ),
    kickoff: rawDate ?? fallbackDate,
    competition: {
      id: String(toNumber(item.league?.id) ?? slugify(toString(item.league?.name) ?? 'competition')),
      name: localizeLeagueName(toString(item.league?.name)),
      stage: localizeStage(toString(item.league?.round)),
    },
    venue: {
      name: localizeVenueName(toString(item.fixture?.venue?.name)),
      city: localizeCityName(toString(item.fixture?.venue?.city)),
    },
    homeTeam,
    awayTeam,
    score: {
      home: toNumber(item.goals?.home),
      away: toNumber(item.goals?.away),
    },
    isUnitedHome: toNumber(rawHomeTeam?.id) === API_FOOTBALL_TEAM_ID,
    events: [],
    lineups: [],
    ratings: [],
  };
}

export function mapFixtureEvents(
  events: ApiFootballEventItem[],
  match: Pick<Match, 'homeTeam' | 'awayTeam'>,
): MatchEvent[] {
  return events
    .flatMap((event) => {
      const type = getEventType(toString(event.type), toString(event.detail));

      if (!type) {
        return [];
      }

      const minuteBase = toNumber(event.time?.elapsed) ?? 0;
      const minuteExtra = toNumber(event.time?.extra) ?? 0;
      const team = getTeamSide(match, event.team?.id, event.team?.name);

      if (!team) {
        return [];
      }

      const detailLabel = EVENT_DETAIL_MAP[toString(event.detail) ?? ''];
      const defaultSecondaryText = getDefaultSecondaryText(type);
      const assistName = toString(event.assist?.name);
      const playerName = toString(event.player?.name) ?? '선수 정보 없음';
      let secondaryText: string | undefined;

      if (type === 'substitution' && assistName) {
        secondaryText = `${assistName} 대신`;
      } else if (assistName) {
        secondaryText = `도움: ${assistName}`;
      } else if (detailLabel && detailLabel !== defaultSecondaryText) {
        secondaryText = detailLabel;
      } else {
        secondaryText = toString(event.comments) ?? undefined;
      }

      return [
        {
          minute: minuteBase + minuteExtra,
          team,
          type,
          player: playerName,
          secondaryText,
        },
      ];
    })
    .sort((a, b) => a.minute - b.minute);
}

function mapLineupPlayers(
  players: ApiFootballLineupItem['startXI'],
  team: 'home' | 'away',
  role: LineupPlayer['role'],
): LineupPlayer[] {
  return (players ?? []).flatMap((entry) => {
    const rawPlayer = entry.player;
    const name = toString(rawPlayer?.name);

    if (!name) {
      return [];
    }

    return [
      {
        id: String(toNumber(rawPlayer?.id) ?? slugify(name, team, role)),
        name,
        number: toNumber(rawPlayer?.number) ?? 0,
        position: toString(rawPlayer?.pos) ?? 'N/A',
        role,
        team,
      },
    ];
  });
}

export function mapFixtureLineups(
  lineups: ApiFootballLineupItem[],
  match: Pick<Match, 'homeTeam' | 'awayTeam'>,
): LineupPlayer[] {
  return lineups.flatMap((lineup) => {
    const team = getTeamSide(match, lineup.team?.id, lineup.team?.name);

    if (!team) {
      return [];
    }

    return [
      ...mapLineupPlayers(lineup.startXI, team, 'starter'),
      ...mapLineupPlayers(lineup.substitutes, team, 'bench'),
    ];
  });
}

export function mapFixturePlayerRatings(
  playerStats: ApiFootballFixturePlayersItem[],
  match: Pick<Match, 'homeTeam' | 'awayTeam'>,
): PlayerRating[] {
  return playerStats.flatMap((teamBlock) => {
    const team = getTeamSide(match, teamBlock.team?.id, teamBlock.team?.name);

    if (!team) {
      return [];
    }

    return (teamBlock.players ?? []).flatMap((item) => {
      const rating = toNumber(item.statistics?.[0]?.games?.rating);
      const playerName = toString(item.player?.name);

      if (rating === null || !playerName) {
        return [];
      }

      return [
        {
          playerId: String(toNumber(item.player?.id) ?? slugify(playerName, team)),
          playerName,
          team,
          rating,
        },
      ];
    });
  });
}

export function mapFixtureDetail(
  fixture: ApiFootballFixtureItem,
  events: ApiFootballEventItem[],
  lineups: ApiFootballLineupItem[],
  playerStats: ApiFootballFixturePlayersItem[],
): Match {
  const baseMatch = mapFixture(fixture);

  return {
    ...baseMatch,
    events: mapFixtureEvents(events, baseMatch),
    lineups: mapFixtureLineups(lineups, baseMatch),
    ratings: mapFixturePlayerRatings(playerStats, baseMatch),
  };
}

export function mapSquad(squadResponses: ApiFootballSquadItem[]): Player[] {
  const players = squadResponses.flatMap((item) =>
    (item.players ?? []).map((player) => {
      const position = toString(player.position);
      const positionLabel = mapPositionLabel(position);

      return {
        id: String(toNumber(player.id) ?? slugify(player.name ?? 'player')),
        name: toString(player.name) ?? '이름 미상',
        shirtNumber: toNumber(player.number) ?? 0,
        positionGroup: mapPositionGroup(position),
        positionLabel,
        nationality: '정보 없음',
        age: toNumber(player.age) ?? 0,
        availability: 'available' as const,
        bio: `${toString(player.name) ?? '이 선수'}는 맨체스터 유나이티드 1군 ${positionLabel} 자원입니다. 상세 프로필은 추후 보강될 예정입니다.`,
      };
    }),
  );

  return sortPlayers(players);
}

export function buildFormSummary(matches: Match[]): HomeFeed['formSummary'] {
  return matches.reduce<HomeFeed['formSummary']>(
    (accumulator, match) => {
      const score = getUnitedPerspectiveScore(match);

      accumulator.played += 1;

      if (score.united > score.opponent) {
        accumulator.wins += 1;
        accumulator.streak.push('W');
      } else if (score.united < score.opponent) {
        accumulator.losses += 1;
        accumulator.streak.push('L');
      } else {
        accumulator.draws += 1;
        accumulator.streak.push('D');
      }

      return accumulator;
    },
    {
      played: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      streak: [],
    },
  );
}

export function sortMatches(matches: Match[]): Match[] {
  return [...matches].sort((a, b) => {
    if (a.status === 'scheduled' && b.status === 'scheduled') {
      return byKickoffAsc(a, b);
    }

    if (a.status === 'finished' && b.status === 'finished') {
      return byKickoffDesc(a, b);
    }

    if (a.status === 'scheduled') {
      return -1;
    }

    if (b.status === 'scheduled') {
      return 1;
    }

    return byKickoffDesc(a, b);
  });
}
