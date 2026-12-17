'use client';

import React, { useState } from 'react';
import { Search, Plus, Sparkles, Trash2 } from 'lucide-react';

interface AnimeManagerProps {
  animes: any[];
  onSaveAnime: (anime: any) => Promise<void>;
  onDeleteAnime: (id: string) => Promise<void>;
}

export function AnimeManager({ animes, onSaveAnime, onDeleteAnime }: AnimeManagerProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'series' | 'movie'>('series');
  const [description, setDescription] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [totalEpisodes, setTotalEpisodes] = useState(12);
  const [isTrending, setIsTrending] = useState(true);
  const [isHindiDub, setIsHindiDub] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [malId, setMalId] = useState<number | null>(null);

  async function handleAutoFetch() {
    if (!query.trim()) return alert('Pehle anime ka naam likhein!');
    setLoading(true);
    try {
      const res = await fetch('/api/jikan?q=' + encodeURIComponent(query));
      const anime = await res.json();
      if (res.ok && anime.title) {
        setMalId(anime.mal_id);
        setTitle(anime.title);
        setType(anime.type || 'series');
        setDescription(anime.description || '');
        setPosterUrl(anime.poster_url || '');
        setBannerUrl(anime.banner_url || '');
        setTotalEpisodes(anime.total_episodes || 1);
      } else {
        alert(anime.error || 'Anime nahi mila, koi doosra naam try karein.');
      }
    } catch (err: any) {
      alert('Error: ' + (err?.message || 'Dobara try karein'));
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    await onSaveAnime({
      mal_id: malId,
      title,
      slug,
      type,
      description,
      banner_url: bannerUrl || posterUrl,
      poster_url: posterUrl,
      total_episodes: type === 'movie' ? 1 : Number(totalEpisodes) || 12,
      status: type === 'movie' ? 'Movie' : 'Ongoing',
      is_trending: isTrending,
      is_hindi_dub: isHindiDub,
      is_featured: isFeatured,
    });
    setTitle('');
    setDescription('');
    setBannerUrl('');
    setPosterUrl('');
    setQuery('');
  }

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#D2042D]" /> Auto-Fetch Anime / Movie
        </h3>

        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Type anime or movie name (e.g. Naruto, Solo Leveling)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-sm text-white"
          />
          <button
            type="button"
            onClick={handleAutoFetch}
            disabled={loading}
            className="bg-[#D2042D] hover:bg-rose-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2"
          >
            <Search className="w-4 h-4" /> {loading ? 'Fetching...' : 'Auto-Fetch'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 pt-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Anime / Movie Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'series' | 'movie')}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
            >
              <option value="series">Anime Series</option>
              <option value="movie">Anime Movie</option>
            </select>
            <input
              type="number"
              placeholder="Total Episodes"
              value={totalEpisodes}
              onChange={(e) => setTotalEpisodes(Number(e.target.value))}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="url"
              placeholder="Banner URL (Override with any external image URL)"
              value={bannerUrl}
              onChange={(e) => setBannerUrl(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
            />
            <input
              type="url"
              placeholder="Poster URL (Any external image URL)"
              value={posterUrl}
              onChange={(e) => setPosterUrl(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
            />
          </div>

          <textarea
            rows={3}
            placeholder="Anime Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
          />

          <div className="flex flex-wrap gap-6 text-sm text-zinc-300">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isTrending} onChange={(e) => setIsTrending(e.target.checked)} className="accent-[#D2042D]" /> Trending
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isHindiDub} onChange={(e) => setIsHindiDub(e.target.checked)} className="accent-[#D2042D]" /> Hindi Dub
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="accent-[#D2042D]" /> Featured Hero Banner
            </label>
          </div>

          <button
            type="submit"
            className="bg-[#D2042D] hover:bg-rose-700 text-white px-5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Save Anime to Database
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {animes?.map((anime) => (
          <div key={anime.id} className="bg-zinc-900 border border-zinc-800 p-3 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              {anime.poster_url && <img src={anime.poster_url} alt={anime.title} className="w-12 h-16 object-cover rounded" />}
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-white text-sm">{anime.title}</h4>
                  <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-[#D2042D]/20 text-[#D2042D] font-bold">
                    {anime.type || 'series'}
                  </span>
                </div>
                <p className="text-xs text-zinc-400">Episodes: {anime.total_episodes}</p>
              </div>
            </div>
            <button
              onClick={() => onDeleteAnime(anime.id)}
              className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
export default AnimeManager;
