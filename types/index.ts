export type MatchStatus = 'scheduled' | 'live' | 'finished';
export type MatchEventType =
  | 'goal'
  | 'yellow-card'
  | 'red-card'
  | 'substitution';

export type PositionGroup = 'GK' | 'DF' | 'MF' | 'FW';
export type PlayerAvailability = 'available' | 'injury' | 'doubt';

export interface TeamRef {
  id: string;
  name: string;
  shortName: string;
}

export interface Competition {
  id: string;
  name: string;
  stage?: string;
}

export interface MatchVenue {
  name: string;
  city: string;
}

export interface MatchScore {
  home: number | null;
  away: number | null;
}

export interface MatchEvent {
  minute: number;
  team: 'home' | 'away';
  type: MatchEventType;
  player: string;
  secondaryText?: string;
}

export interface LineupPlayer {
  id: string;
  name: string;
  number: number;
  position: string;
  role: 'starter' | 'bench';
  team: 'home' | 'away';
}

export interface PlayerRating {
  playerId: string;
  playerName: string;
  team: 'home' | 'away';
  rating: number;
}

export interface Match {
  id: string;
  slug: string;
  status: MatchStatus;
  kickoff: string;
  competition: Competition;
  venue: MatchVenue;
  homeTeam: TeamRef;
  awayTeam: TeamRef;
  score: MatchScore;
  isUnitedHome: boolean;
  events: MatchEvent[];
  lineups: LineupPlayer[];
  ratings: PlayerRating[];
}

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  publishedAt: string;
  source: string;
  category: 'matchday' | 'transfer' | 'injury' | 'analysis';
}

export interface Player {
  id: string;
  name: string;
  shirtNumber: number;
  positionGroup: PositionGroup;
  positionLabel: string;
  nationality: string;
  age: number;
  availability: PlayerAvailability;
  bio: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
  meta?: Record<string, unknown>;
}

export interface Profile {
  id: string;
  nickname: string;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityAuthor {
  id: string;
  nickname: string;
  avatarUrl: string | null;
}

export interface CommunityPostSummary {
  id: string;
  authorId: string;
  slug: string;
  title: string;
  contentPreview: string;
  createdAt: string;
  updatedAt: string;
  commentCount: number;
  author: CommunityAuthor;
}

export interface CommunityComment {
  id: string;
  postId: string;
  authorId: string;
  parentId: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  isDeleted: boolean;
  author: CommunityAuthor;
}

export interface CommunityCommentNode extends CommunityComment {
  children: CommunityCommentNode[];
}

export interface CommunityPostDetail {
  id: string;
  authorId: string;
  slug: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  commentCount: number;
  author: CommunityAuthor;
  comments: CommunityCommentNode[];
}

export interface CommunityViewer {
  id: string;
  email: string | null;
  profile: Profile | null;
}

export interface CreateProfileRequest {
  nickname: string;
}

export interface UpdateProfileRequest {
  nickname: string;
  avatarUrl?: string | null;
}

export interface MomVoteRequest {
  fixtureId: string;
  playerId: string;
  playerName: string;
}

export interface MomVoteResult {
  playerId: string;
  playerName: string;
  voteCount: number;
}

export interface MomVoteSummary {
  fixtureId: string;
  totalVotes: number;
  userVotePlayerId: string | null;
  results: MomVoteResult[];
}

export interface HomeFeed {
  nextMatch: Match | null;
  recentResults: Match[];
  topNews: NewsArticle[];
  formSummary: {
    played: number;
    wins: number;
    draws: number;
    losses: number;
    streak: string[];
  };
}

export interface NotificationSubscriptionRequest {
  fixtureId: string;
  topic: 'kickoff' | 'goal' | 'lineup';
  channel: 'web-push' | 'email';
  target?: string;
}

export interface CreateCommunityPostRequest {
  title: string;
  content: string;
}

export interface UpdateCommunityPostRequest {
  title: string;
  content: string;
}

export interface CreateCommunityCommentRequest {
  postId: string;
  parentId?: string | null;
  content: string;
}

export interface UpdateCommunityCommentRequest {
  content: string;
}
