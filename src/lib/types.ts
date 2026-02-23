export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
}

export interface Game {
  id: string;
  name: string;
  slug: string;
  cover_url: string | null;
  created_at: string;
}

export interface Category {
  id: string;
  game_id: string;
  name: string;
  type: "speedrun" | "highscore" | "challenge";
  created_at: string;
}

export interface Record {
  id: string;
  user_id: string;
  game_id: string;
  category_id: string;
  title: string;
  description: string | null;
  time_ms: number | null;
  score: number | null;
  video_url: string;
  video_duration_seconds: number | null;
  status: "pending" | "verified" | "rejected";
  flag_count: number;
  likes_count: number;
  comments_count: number;
  created_at: string;
  // joined
  profiles?: Profile;
  games?: Game;
  categories?: Category;
}

export interface Comment {
  id: string;
  user_id: string;
  record_id: string;
  body: string;
  created_at: string;
  profiles?: Profile;
}

export interface Like {
  id: string;
  user_id: string;
  record_id: string;
}
