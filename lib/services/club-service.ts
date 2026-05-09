import 'server-only';

import {
  type ApiFootballDebugMeta,
  ApiFootballProvider,
  ApiFootballRequestError,
} from '@/lib/providers/api-football-provider';
import { MockClubDataProvider } from '@/lib/providers/mock-club-data-provider';
import type { MatchStatus } from '@/types';

export type ClubDataSource = 'api-football' | 'mock';

type ProviderResult<T> = {
  data: T;
  source: ClubDataSource;
  debug?: ClubDataDebugMeta;
};

export interface ClubDataDebugMeta {
  mode?: string;
  season?: number;
  seasonLabel?: string;
  note?: string;
}

const mockProvider = new MockClubDataProvider();
const loggedFallbackMessages = new Set<string>();
const apiKey = process.env.API_FOOTBALL_KEY?.trim();
const apiProvider = apiKey
  ? new ApiFootballProvider({
      apiKey,
      baseUrl: process.env.API_FOOTBALL_BASE_URL,
      fallbackProvider: mockProvider,
    })
  : null;

function isDynamicServerUsageError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }

  const digest =
    'digest' in error && typeof error.digest === 'string' ? error.digest : undefined;
  const message =
    'message' in error && typeof error.message === 'string' ? error.message : undefined;
  const description =
    'description' in error && typeof error.description === 'string'
      ? error.description
      : undefined;

  return (
    digest === 'DYNAMIC_SERVER_USAGE' ||
    message?.includes('Dynamic server usage') === true ||
    description?.includes('Dynamic server usage') === true
  );
}

function logFallback(action: string, error: unknown): void {
  if (error instanceof ApiFootballRequestError) {
    const dedupeKey = error.message;
    const message = `[club-service] API-Football fallback for ${action}: ${error.message}`;

    if (!loggedFallbackMessages.has(dedupeKey)) {
      console.warn(message);
      loggedFallbackMessages.add(dedupeKey);
    }

    return;
  }

  console.error(`[club-service] API-Football fallback for ${action}`, error);
}

function getFallbackDebugMeta(error: unknown): ClubDataDebugMeta | undefined {
  if (!(error instanceof ApiFootballRequestError)) {
    return undefined;
  }

  if (error.kind === 'plan-limit') {
    return {
      mode: 'mock-fallback',
      note: '현재 API-Football 요금제 제한으로 mock 데이터를 표시합니다.',
    };
  }

  if (error.kind === 'rate-limit') {
    return {
      mode: 'mock-fallback',
      note: 'API-Football 호출 한도에 도달해 잠시 mock 데이터를 표시합니다.',
    };
  }

  return {
    mode: 'mock-fallback',
    note: 'API-Football 응답을 불러오지 못해 mock 데이터를 표시합니다.',
  };
}

async function withApiFallback<T>(
  action: string,
  primary: (provider: ApiFootballProvider) => Promise<T>,
  fallback: (provider: MockClubDataProvider) => Promise<T>,
  options?: {
    fallbackOnNull?: boolean;
    getDebug?: (provider: ApiFootballProvider) => ApiFootballDebugMeta | undefined;
  },
): Promise<ProviderResult<T>> {
  let lastError: unknown;

  if (apiProvider) {
    try {
      const data = await primary(apiProvider);

      if (!options?.fallbackOnNull || data !== null) {
        return {
          data,
          source: 'api-football',
          debug: options?.getDebug?.(apiProvider),
        };
      }
    } catch (error) {
      if (isDynamicServerUsageError(error)) {
        throw error;
      }

      lastError = error;
      logFallback(action, error);
    }
  }

  return {
    data: await fallback(mockProvider),
    source: 'mock',
    debug: getFallbackDebugMeta(lastError),
  };
}

export async function getHomeFeedWithSource() {
  return withApiFallback(
    'getHomeFeed',
    (provider) => provider.getHomeFeed(),
    (provider) => provider.getHomeFeed(),
    {
      getDebug: (provider) => provider.getFixtureFeedDebugMeta(),
    },
  );
}

export async function getHomeFeed() {
  return (await getHomeFeedWithSource()).data;
}

export async function getFixturesWithSource(status?: MatchStatus) {
  return withApiFallback(
    `getFixtures(${status ?? 'all'})`,
    (provider) => provider.getFixtures(status),
    (provider) => provider.getFixtures(status),
    {
      getDebug: (provider) => provider.getFixtureFeedDebugMeta(),
    },
  );
}

export async function getFixtures(status?: MatchStatus) {
  return (await getFixturesWithSource(status)).data;
}

export async function getFixtureByIdWithSource(id: string) {
  return withApiFallback(
    `getFixtureById(${id})`,
    (provider) => provider.getFixtureById(id),
    (provider) => provider.getFixtureById(id),
    {
      fallbackOnNull: true,
      getDebug: (provider) => provider.getFixtureDetailDebugMeta(),
    },
  );
}

export async function getFixtureById(id: string) {
  return (await getFixtureByIdWithSource(id)).data;
}

export async function getNewsWithSource() {
  return {
    data: await mockProvider.getNews(),
    source: 'mock' as const,
  };
}

export async function getNews() {
  return (await getNewsWithSource()).data;
}

export async function getTopNewsWithSource(limit?: number) {
  return {
    data: await mockProvider.getTopNews(limit),
    source: 'mock' as const,
  };
}

export async function getTopNews(limit?: number) {
  return (await getTopNewsWithSource(limit)).data;
}

export async function getNewsBySlug(slug: string) {
  return mockProvider.getNewsBySlug(slug);
}

export async function getSquadWithSource() {
  return withApiFallback(
    'getSquad',
    (provider) => provider.getSquad(),
    (provider) => provider.getSquad(),
    {
      getDebug: (provider) => provider.getSquadDebugMeta(),
    },
  );
}

export async function getSquad() {
  return (await getSquadWithSource()).data;
}

export async function getPlayerByIdWithSource(id: string) {
  return withApiFallback(
    `getPlayerById(${id})`,
    (provider) => provider.getPlayerById(id),
    (provider) => provider.getPlayerById(id),
    {
      fallbackOnNull: true,
      getDebug: (provider) => provider.getSquadDebugMeta(),
    },
  );
}

export async function getPlayerById(id: string) {
  return (await getPlayerByIdWithSource(id)).data;
}
