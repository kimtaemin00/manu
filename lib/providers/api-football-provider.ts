import 'server-only';

import type { ClubDataProvider } from '@/lib/providers/club-data-provider';
import {
  API_FOOTBALL_TEAM_ID,
  buildFormSummary,
  type ApiFootballEnvelope,
  type ApiFootballEventItem,
  type ApiFootballFixtureItem,
  type ApiFootballFixturePlayersItem,
  type ApiFootballLineupItem,
  type ApiFootballSquadItem,
  mapFixture,
  mapFixtureDetail,
  mapSquad,
  sortMatches,
} from '@/lib/providers/api-football-mappers';
import type { HomeFeed, Match, MatchStatus, NewsArticle, Player } from '@/types';

const DEFAULT_BASE_URL = 'https://v3.football.api-sports.io';

type QueryValue = string | number | undefined;
type ApiFootballErrorKind = 'plan-limit' | 'validation' | 'rate-limit' | 'request';
type FixtureFeedMode = 'current' | 'historical-season';

export interface ApiFootballDebugMeta {
  mode: FixtureFeedMode | 'fixture-detail' | 'squad';
  season?: number;
  seasonLabel?: string;
  note?: string;
}

interface ApiFootballProviderOptions {
  apiKey: string;
  baseUrl?: string;
  fallbackProvider: ClubDataProvider;
}

function getApiErrorMessages(errors: ApiFootballEnvelope<unknown>['errors']): string[] {
  if (!errors) {
    return [];
  }

  if (typeof errors === 'string') {
    return errors.trim().length > 0 ? [errors.trim()] : [];
  }

  if (Array.isArray(errors)) {
    return errors.flatMap((value) =>
      typeof value === 'string' && value.trim().length > 0 ? [value.trim()] : [],
    );
  }

  return Object.values(errors).flatMap((value) => {
    if (typeof value === 'string' && value.trim().length > 0) {
      return [value.trim()];
    }

    if (Array.isArray(value)) {
      return value.flatMap((item) =>
        typeof item === 'string' && item.trim().length > 0 ? [item.trim()] : [],
      );
    }

    return [];
  });
}

function hasApiErrors(errors: ApiFootballEnvelope<unknown>['errors']): boolean {
  return getApiErrorMessages(errors).length > 0;
}

function getApiErrorKind(messages: string[]): ApiFootballErrorKind {
  const normalized = messages.join(' | ').toLowerCase();

  if (normalized.includes('too many requests') || normalized.includes('ratelimit')) {
    return 'rate-limit';
  }

  if (normalized.includes('free plan') || normalized.includes('plan')) {
    return 'plan-limit';
  }

  if (normalized.includes('required')) {
    return 'validation';
  }

  return 'request';
}

function formatApiErrorMessage(messages: string[]): string {
  if (messages.length === 0) {
    return 'API-Football request failed.';
  }

  return `API-Football request failed: ${messages.join(' | ')}`;
}

function getCurrentSeasonYear(): number {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth() + 1;

  return month >= 7 ? year : year - 1;
}

function formatSeasonLabel(season: number): string {
  const nextSeasonYear = String(season + 1).slice(-2);
  return `${season}-${nextSeasonYear}`;
}

function getSettledCollection<T>(
  result: PromiseSettledResult<T[]>,
  fallback: T[],
): T[] {
  return result.status === 'fulfilled' ? result.value : fallback;
}

function isNumericId(value: string): boolean {
  return /^\d+$/.test(value);
}

function selectFixtureFeedWindow(matches: Match[]): Match[] {
  const upcoming = matches
    .filter((match) => match.status === 'scheduled')
    .slice(0, 10);
  const finished = matches
    .filter((match) => match.status === 'finished')
    .slice(0, 5);

  return sortMatches([...upcoming, ...finished]);
}

export class ApiFootballRequestError extends Error {
  readonly kind: ApiFootballErrorKind;
  readonly details: string[];

  constructor(message: string, kind: ApiFootballErrorKind, details: string[] = []) {
    super(message);
    this.name = 'ApiFootballRequestError';
    this.kind = kind;
    this.details = details;
  }
}

function createApiError(errors: ApiFootballEnvelope<unknown>['errors']): ApiFootballRequestError {
  const messages = getApiErrorMessages(errors);

  return new ApiFootballRequestError(
    formatApiErrorMessage(messages),
    getApiErrorKind(messages),
    messages,
  );
}

export class ApiFootballProvider implements ClubDataProvider {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly fallbackProvider: ClubDataProvider;
  private fixtureListsUnsupported = false;
  private fixtureFeedDebugMeta: ApiFootballDebugMeta = {
    mode: 'current',
  };
  private readonly squadDebugMeta: ApiFootballDebugMeta = {
    mode: 'squad',
    note: '선수단 정보는 API-Football 실데이터를 사용합니다.',
  };
  private historicalSeason: number | null = null;

  constructor(options: ApiFootballProviderOptions) {
    this.apiKey = options.apiKey.trim();
    this.baseUrl = (options.baseUrl?.trim() || DEFAULT_BASE_URL).replace(/\/+$/, '');
    this.fallbackProvider = options.fallbackProvider;
  }

  getFixtureFeedDebugMeta(): ApiFootballDebugMeta {
    return this.fixtureFeedDebugMeta;
  }

  getFixtureDetailDebugMeta(): ApiFootballDebugMeta {
    return {
      mode: 'fixture-detail',
      note: '경기 상세 정보는 API-Football 실데이터를 사용합니다.',
    };
  }

  getSquadDebugMeta(): ApiFootballDebugMeta {
    return this.squadDebugMeta;
  }

  async getFixtures(status?: MatchStatus): Promise<Match[]> {
    const fixtures = await this.getBestAvailableFixtures();

    if (!status) {
      return fixtures;
    }

    return fixtures.filter((match) => match.status === status);
  }

  async getFixtureById(id: string): Promise<Match | null> {
    if (!isNumericId(id)) {
      return null;
    }

    const fixtures = await this.fetchCollection<ApiFootballFixtureItem>('fixtures', { id });
    const fixture = fixtures[0];

    if (!fixture) {
      return null;
    }

    const embeddedEvents = fixture.events ?? [];
    const embeddedLineups = fixture.lineups ?? [];
    const embeddedPlayers = fixture.players ?? [];

    const [eventsResult, lineupsResult, playersResult] = await Promise.allSettled([
      this.fetchCollection<ApiFootballEventItem>('fixtures/events', { fixture: id }),
      this.fetchCollection<ApiFootballLineupItem>('fixtures/lineups', { fixture: id }),
      this.fetchCollection<ApiFootballFixturePlayersItem>('fixtures/players', { fixture: id }),
    ]);

    return mapFixtureDetail(
      fixture,
      getSettledCollection(eventsResult, embeddedEvents),
      getSettledCollection(lineupsResult, embeddedLineups),
      getSettledCollection(playersResult, embeddedPlayers),
    );
  }

  async getTopNews(limit = 3): Promise<NewsArticle[]> {
    return this.fallbackProvider.getTopNews(limit);
  }

  async getNews(): Promise<NewsArticle[]> {
    return this.fallbackProvider.getNews();
  }

  async getNewsBySlug(slug: string): Promise<NewsArticle | null> {
    return this.fallbackProvider.getNewsBySlug(slug);
  }

  async getSquad(): Promise<Player[]> {
    const response = await this.fetchCollection<ApiFootballSquadItem>('players/squads', {
      team: API_FOOTBALL_TEAM_ID,
    });

    return mapSquad(response);
  }

  async getPlayerById(id: string): Promise<Player | null> {
    const squad = await this.getSquad();
    return squad.find((player) => player.id === id) ?? null;
  }

  async getHomeFeed(): Promise<HomeFeed> {
    const fixtures = await this.getBestAvailableFixtures();
    const nextMatch =
      fixtures.find((match) => match.status === 'scheduled') ?? null;
    const finishedMatches = fixtures
      .filter((match) => match.status === 'finished')
      .slice(0, 4);

    return {
      nextMatch,
      recentResults: finishedMatches.slice(0, 3),
      topNews: await this.fallbackProvider.getTopNews(3),
      formSummary: buildFormSummary(finishedMatches),
    };
  }

  private async getBestAvailableFixtures(): Promise<Match[]> {
    if (!this.fixtureListsUnsupported) {
      try {
        const nextFixtures = await this.fetchNextFixtures();
        const recentFixtures = await this.fetchRecentFixtures();

        this.fixtureFeedDebugMeta = {
          mode: 'current',
          note: '경기 일정과 결과는 API-Football 최신 실데이터를 사용합니다.',
        };

        return sortMatches([...nextFixtures, ...recentFixtures]);
      } catch (error) {
        this.markFixtureListLimitation(error);

        if (
          !(error instanceof ApiFootballRequestError) ||
          error.kind !== 'plan-limit'
        ) {
          throw error;
        }
      }
    }

    return this.getHistoricalFixtures();
  }

  private async getHistoricalFixtures(): Promise<Match[]> {
    const season = await this.resolveHistoricalSeason();
    const currentSeasonLabel = formatSeasonLabel(getCurrentSeasonYear());
    const seasonLabel = formatSeasonLabel(season);
    const fixtures = await this.fetchCollection<ApiFootballFixtureItem>('fixtures', {
      team: API_FOOTBALL_TEAM_ID,
      season,
    });

    this.fixtureFeedDebugMeta = {
      mode: 'historical-season',
      season,
      seasonLabel,
      note: `현재 API-Football 요금제 제한으로 최신 예정 경기와 ${currentSeasonLabel} 시즌 목록을 불러올 수 없어, 접근 가능한 ${seasonLabel} 시즌 기준 최신 실경기를 표시합니다.`,
    };

    return selectFixtureFeedWindow(sortMatches(fixtures.map(mapFixture)));
  }

  private async resolveHistoricalSeason(): Promise<number> {
    if (this.historicalSeason !== null) {
      return this.historicalSeason;
    }

    const currentSeason = getCurrentSeasonYear();

    for (let offset = 0; offset <= 5; offset += 1) {
      const season = currentSeason - offset;

      try {
        const fixtures = await this.fetchCollection<ApiFootballFixtureItem>('fixtures', {
          team: API_FOOTBALL_TEAM_ID,
          season,
        });

        if (fixtures.length > 0) {
          this.historicalSeason = season;
          return season;
        }
      } catch (error) {
        if (
          error instanceof ApiFootballRequestError &&
          (error.kind === 'plan-limit' || error.kind === 'validation')
        ) {
          continue;
        }

        throw error;
      }
    }

    throw new ApiFootballRequestError(
      'No accessible API-Football fixture season was found for Manchester United.',
      'request',
    );
  }

  private async fetchNextFixtures(): Promise<Match[]> {
    this.assertFixtureListsAvailable();

    const fixtures = await this.fetchCollection<ApiFootballFixtureItem>('fixtures', {
      team: API_FOOTBALL_TEAM_ID,
      next: 10,
    });

    return sortMatches(fixtures.map(mapFixture)).filter((match) => match.status === 'scheduled');
  }

  private async fetchRecentFixtures(): Promise<Match[]> {
    this.assertFixtureListsAvailable();

    const fixtures = await this.fetchCollection<ApiFootballFixtureItem>('fixtures', {
      team: API_FOOTBALL_TEAM_ID,
      last: 5,
    });

    return sortMatches(fixtures.map(mapFixture)).filter((match) => match.status === 'finished');
  }

  private async fetchCollection<T>(
    path: string,
    params: Record<string, QueryValue>,
  ): Promise<T[]> {
    const url = new URL(path.replace(/^\/+/, ''), `${this.baseUrl}/`);

    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }

    const response = await fetch(url.toString(), {
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        'x-apisports-key': this.apiKey,
      },
    });

    const payload = (await response.json()) as ApiFootballEnvelope<T>;

    if (!response.ok) {
      if (hasApiErrors(payload.errors)) {
        throw createApiError(payload.errors);
      }

      throw new ApiFootballRequestError(
        `API-Football request failed with status ${response.status}.`,
        'request',
      );
    }

    if (hasApiErrors(payload.errors)) {
      throw createApiError(payload.errors);
    }

    return Array.isArray(payload.response) ? payload.response : [];
  }

  private assertFixtureListsAvailable(): void {
    if (this.fixtureListsUnsupported) {
      throw new ApiFootballRequestError(
        'The configured API-Football plan does not allow the next/last fixture list endpoints.',
        'plan-limit',
      );
    }
  }

  private markFixtureListLimitation(error: unknown): void {
    if (
      error instanceof ApiFootballRequestError &&
      error.kind === 'plan-limit'
    ) {
      this.fixtureListsUnsupported = true;
    }
  }
}
