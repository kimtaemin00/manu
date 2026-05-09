import { matches, newsArticles, squadPlayers } from '@/data/mock/localized-club-data';
import type { ClubDataProvider } from '@/lib/providers/club-data-provider';
import type { HomeFeed, Match, MatchStatus, NewsArticle, Player } from '@/types';

function byKickoffAsc(a: Match, b: Match): number {
  return new Date(a.kickoff).getTime() - new Date(b.kickoff).getTime();
}

function byKickoffDesc(a: Match, b: Match): number {
  return new Date(b.kickoff).getTime() - new Date(a.kickoff).getTime();
}

function getUnitedPerspectiveScore(match: Match): {
  united: number;
  opponent: number;
} {
  const united = match.isUnitedHome ? match.score.home ?? 0 : match.score.away ?? 0;
  const opponent = match.isUnitedHome ? match.score.away ?? 0 : match.score.home ?? 0;

  return { united, opponent };
}

export class MockClubDataProvider implements ClubDataProvider {
  async getFixtures(status?: MatchStatus): Promise<Match[]> {
    const filtered = status
      ? matches.filter((match) => match.status === status)
      : matches;

    return [...filtered].sort((a, b) => {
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

  async getFixtureById(id: string): Promise<Match | null> {
    return matches.find((match) => match.id === id) ?? null;
  }

  async getTopNews(limit = 3): Promise<NewsArticle[]> {
    return [...newsArticles]
      .sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
      )
      .slice(0, limit);
  }

  async getNews(): Promise<NewsArticle[]> {
    return [...newsArticles].sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
  }

  async getNewsBySlug(slug: string): Promise<NewsArticle | null> {
    return newsArticles.find((article) => article.slug === slug) ?? null;
  }

  async getSquad(): Promise<Player[]> {
    return [...squadPlayers].sort((a, b) => {
      const groupOrder = { GK: 1, DF: 2, MF: 3, FW: 4 };
      const byGroup = groupOrder[a.positionGroup] - groupOrder[b.positionGroup];

      if (byGroup !== 0) {
        return byGroup;
      }

      return a.shirtNumber - b.shirtNumber;
    });
  }

  async getPlayerById(id: string): Promise<Player | null> {
    return squadPlayers.find((player) => player.id === id) ?? null;
  }

  async getHomeFeed(): Promise<HomeFeed> {
    const nextMatch =
      [...matches]
        .filter((match) => match.status === 'scheduled')
        .sort(byKickoffAsc)[0] ?? null;

    const recentResults = [...matches]
      .filter((match) => match.status === 'finished')
      .sort(byKickoffDesc)
      .slice(0, 3);

    const formMatches = [...matches]
      .filter((match) => match.status === 'finished')
      .sort(byKickoffDesc)
      .slice(0, 4);

    const formSummary = formMatches.reduce(
      (acc, match) => {
        const score = getUnitedPerspectiveScore(match);

        if (score.united > score.opponent) {
          acc.wins += 1;
          acc.streak.push('W');
        } else if (score.united < score.opponent) {
          acc.losses += 1;
          acc.streak.push('L');
        } else {
          acc.draws += 1;
          acc.streak.push('D');
        }

        return acc;
      },
      {
        played: formMatches.length,
        wins: 0,
        draws: 0,
        losses: 0,
        streak: [] as string[],
      },
    );

    return {
      nextMatch,
      recentResults,
      topNews: await this.getTopNews(3),
      formSummary,
    };
  }
}
