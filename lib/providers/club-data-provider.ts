import type { HomeFeed, Match, MatchStatus, NewsArticle, Player } from '@/types';

export interface ClubDataProvider {
  getFixtures(status?: MatchStatus): Promise<Match[]>;
  getFixtureById(id: string): Promise<Match | null>;
  getTopNews(limit?: number): Promise<NewsArticle[]>;
  getNews(): Promise<NewsArticle[]>;
  getNewsBySlug(slug: string): Promise<NewsArticle | null>;
  getSquad(): Promise<Player[]>;
  getPlayerById(id: string): Promise<Player | null>;
  getHomeFeed(): Promise<HomeFeed>;
}