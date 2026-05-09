export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      community_comments: {
        Row: {
          id: string;
          post_id: string;
          author_id: string;
          parent_id: string | null;
          content: string;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          post_id: string;
          author_id: string;
          parent_id?: string | null;
          content: string;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          post_id?: string;
          author_id?: string;
          parent_id?: string | null;
          content?: string;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [];
      };
      community_posts: {
        Row: {
          id: string;
          author_id: string;
          slug: string;
          title: string;
          content: string;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          author_id: string;
          slug: string;
          title: string;
          content: string;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          author_id?: string;
          slug?: string;
          title?: string;
          content?: string;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [];
      };
      fan_mom_votes: {
        Row: {
          id: string;
          fixture_id: string;
          player_id: string;
          player_name: string;
          voter_key: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          fixture_id: string;
          player_id: string;
          player_name: string;
          voter_key: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          fixture_id?: string;
          player_id?: string;
          player_name?: string;
          voter_key?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      notification_subscriptions: {
        Row: {
          id: string;
          fixture_id: string;
          topic: 'kickoff' | 'goal' | 'lineup';
          channel: 'web-push' | 'email';
          target: string | null;
          subscriber_key: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          fixture_id: string;
          topic: 'kickoff' | 'goal' | 'lineup';
          channel: 'web-push' | 'email';
          target?: string | null;
          subscriber_key: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          fixture_id?: string;
          topic?: 'kickoff' | 'goal' | 'lineup';
          channel?: 'web-push' | 'email';
          target?: string | null;
          subscriber_key?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          nickname: string;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          nickname: string;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          nickname?: string;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
