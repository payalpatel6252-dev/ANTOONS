export interface ServerItem {
  id: string;
  name: string;
  url: string;
  type: 'iframe' | 'direct';
  quality: '1080p' | '720p' | '480p';
  language: 'Hindi Dub' | 'English Dub' | 'Japanese Sub';
}

export interface Episode {
  id: string;
  anime_id: string;
  season_number: number;
  episode_number: number;
  title: string;
  thumbnail_url?: string;
  duration?: string;
  servers: ServerItem[];
  created_at?: string;
}

export interface Anime {
  id: string;
  title: string;
  japanese_title?: string;
  description: string;
  poster_url: string;
  banner_url: string;
  total_episodes: number;
  genres: string[];
  status: 'Ongoing' | 'Completed';
  rating: number;
  is_trending: boolean;
  is_hindi_dub: boolean;
  is_featured: boolean;
  views: number;
  created_at?: string;
  episodes?: Episode[];
}

export interface SiteStats {
  id: string;
  total_visitors: number;
  updated_at?: string;
}

export interface BrokenReport {
  id: string;
  anime_id: string;
  anime_title: string;
  season_number: number;
  episode_number: number;
  server_name: string;
  issue_type: string;
  details: string;
  status: 'unresolved' | 'resolved';
  created_at: string;
}

export type AdPlacement =
  | 'header_banner'
  | 'below_player'
  | 'sidebar'
  | 'between_sections'
  | 'popup_script';

export interface AdItem {
  id: string;
  placement: AdPlacement;
  type: 'image_banner' | 'script';
  title: string;
  image_url?: string;
  target_url?: string;
  code_snippet?: string;
  is_active: boolean;
  created_at?: string;
}

export interface JikanAnimeResult {
  mal_id: number;
  title: string;
  title_japanese?: string;
  synopsis?: string;
  episodes?: number;
  score?: number;
  status?: string;
  images: {
    jpg: {
      image_url: string;
      large_image_url: string;
    };
    webp?: {
      image_url: string;
      large_image_url: string;
    };
  };
  genres?: Array<{ mal_id: number; name: string }>;
}
