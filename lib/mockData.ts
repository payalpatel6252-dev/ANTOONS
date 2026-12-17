import { AdItem, BrokenReport, SiteStats } from './types';
import { SEED_ANIMES } from './mockAnimes';
import { SEED_EPISODES } from './mockEpisodes';

export const INITIAL_ANIMES = SEED_ANIMES;
export const INITIAL_EPISODES = SEED_EPISODES;

export const INITIAL_ADS: AdItem[] = [
  {
    id: 'ad-header',
    placement: 'header_banner',
    type: 'image_banner',
    title: 'Gaming Gear 50% Off Banner',
    image_url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&h=160&fit=crop',
    target_url: 'https://antoons.example.com/promo',
    is_active: true,
  },
  {
    id: 'ad-below-player',
    placement: 'below_player',
    type: 'image_banner',
    title: 'Anime Merch Sponsor',
    image_url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1000&h=120&fit=crop',
    target_url: 'https://antoons.example.com/merch',
    is_active: true,
  },
  {
    id: 'ad-between',
    placement: 'between_sections',
    type: 'image_banner',
    title: 'Premium Anime Subscription Promo',
    image_url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&h=140&fit=crop',
    target_url: 'https://antoons.example.com/premium',
    is_active: true,
  },
  {
    id: 'ad-sidebar',
    placement: 'sidebar',
    type: 'image_banner',
    title: 'Latest Manga Reader App',
    image_url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=350&h=500&fit=crop',
    target_url: 'https://antoons.example.com/manga',
    is_active: true,
  },
];

export const INITIAL_REPORTS: BrokenReport[] = [
  {
    id: 'rep-1',
    anime_id: 'anime-solo-leveling',
    anime_title: 'Solo Leveling',
    season_number: 1,
    episode_number: 2,
    server_name: 'FastCloud Sub',
    issue_type: 'Video not playing',
    details: 'The video stalls around 12:45 mark and returns 404 stream error.',
    status: 'unresolved',
    created_at: '2026-12-14T10:00:00.000Z',
  },
  {
    id: 'rep-2',
    anime_id: 'anime-demon-slayer',
    anime_title: 'Demon Slayer: Kimetsu no Yaiba',
    season_number: 1,
    episode_number: 1,
    server_name: 'Japan Official Sub',
    issue_type: 'Audio out of sync',
    details: 'Audio lags by 2 seconds.',
    status: 'resolved',
    created_at: '2026-12-13T10:00:00.000Z',
  },
];

export const INITIAL_STATS: SiteStats = {
  id: 'main',
  total_visitors: 18450,
  updated_at: '2026-12-14T10:00:00.000Z',
};

