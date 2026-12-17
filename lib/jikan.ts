import { JikanAnimeResult } from './types';

export interface JikanSearchItem {
  id: string;
  mal_id: number;
  title: string;
  japanese_title?: string;
  description: string;
  poster_url: string;
  banner_url: string;
  total_episodes: number;
  rating: number;
  genres: string[];
  status: 'Ongoing' | 'Completed';
  year?: number;
  source: 'jikan';
}

export async function searchJikanAnime(query: string): Promise<JikanSearchItem[]> {
  if (!query || query.trim().length < 2) return [];

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(
      `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query.trim())}&limit=8&sfw=true`,
      {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
        },
      }
    );

    clearTimeout(timeoutId);

    if (!response.ok) {
      console.warn(`Jikan API responded with status: ${response.status}`);
      return [];
    }

    const data = await response.json();
    const results = data.data || [];

    return results.map((item: any): JikanSearchItem => {
      const poster =
        item.images?.webp?.large_image_url ||
        item.images?.jpg?.large_image_url ||
        item.images?.jpg?.image_url ||
        'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800';

      // Jikan sometimes provides trailer maximum image or we can use high-res image
      const banner =
        item.trailer?.images?.maximum_image_url ||
        item.trailer?.images?.large_image_url ||
        item.images?.jpg?.large_image_url ||
        poster;

      const genres = Array.isArray(item.genres)
        ? item.genres.map((g: any) => g.name)
        : ['Action', 'Anime'];

      const status = item.status === 'Currently Airing' ? 'Ongoing' : 'Completed';

      return {
        id: `jikan-${item.mal_id}`,
        mal_id: item.mal_id,
        title: item.title_english || item.title || 'Unknown Anime',
        japanese_title: item.title_japanese || item.title || '',
        description: item.synopsis || 'No description available for this anime.',
        poster_url: poster,
        banner_url: banner,
        total_episodes: item.episodes || 12,
        rating: item.score ? Number(item.score.toFixed(1)) : 8.0,
        genres,
        status,
        year: item.year || (item.aired?.from ? new Date(item.aired.from).getFullYear() : undefined),
        source: 'jikan',
      };
    });
  } catch (error) {
    console.error('Error fetching from Jikan API:', error);
    return [];
  }
}

export async function getJikanAnimeById(malId: number | string): Promise<JikanSearchItem | null> {
  try {
    const response = await fetch(`https://api.jikan.moe/v4/anime/${malId}`);
    if (!response.ok) return null;
    const data = await response.json();
    const item = data.data;
    if (!item) return null;

    const poster =
      item.images?.webp?.large_image_url ||
      item.images?.jpg?.large_image_url ||
      item.images?.jpg?.image_url ||
      '';

    const banner =
      item.trailer?.images?.maximum_image_url ||
      item.trailer?.images?.large_image_url ||
      item.images?.jpg?.large_image_url ||
      poster;

    return {
      id: `jikan-${item.mal_id}`,
      mal_id: item.mal_id,
      title: item.title_english || item.title || 'Unknown Anime',
      japanese_title: item.title_japanese || item.title || '',
      description: item.synopsis || 'No description available for this anime.',
      poster_url: poster,
      banner_url: banner,
      total_episodes: item.episodes || 12,
      rating: item.score ? Number(item.score.toFixed(1)) : 8.0,
      genres: item.genres?.map((g: any) => g.name) || ['Action'],
      status: item.status === 'Currently Airing' ? 'Ongoing' : 'Completed',
      year: item.year,
      source: 'jikan',
    };
  } catch (error) {
    console.error('Error fetching Jikan by ID:', error);
    return null;
  }
}
