'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Plus, Trash2, Edit3, Tv, Search, Sparkles } from 'lucide-react';

export function EpisodeManager({ animes }: { animes: any[] }) {
  const [searchAnime, setSearchAnime] = useState('');
  const [selectedAnimeId, setSelectedAnimeId] = useState('');
  const [episodes, setEpisodes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchingTitle, setFetchingTitle] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [seasonNum, setSeasonNum] = useState(1);
  const [episodeNum, setEpisodeNum] = useState(1);
  const [episodeTitle, setEpisodeTitle] = useState('');
  const [servers, setServers] = useState([
    { name: 'Server 1', lang: 'Hindi Dub', quality: '1080p', url: '' },
  ]);

  const selectedAnime = (animes || []).find((a) => a.id === selectedAnimeId);
  const filteredAnimes = (animes || []).filter((a) =>
    a.title.toLowerCase().includes(searchAnime.toLowerCase())
  );

  useEffect(() => {
    if (!selectedAnimeId) {
      setEpisodes([]);
      return;
    }
    loadEpisodes(selectedAnimeId);
  }, [selectedAnimeId]);

  async function handleAutoFillTitle(epNumber = episodeNum) {
    if (!selectedAnime) return;
    if (selectedAnime.type === 'movie') {
      setEpisodeTitle(selectedAnime.title + ' (Full Movie)');
      return;
    }
    setFetchingTitle(true);
    try {
      const params = new URLSearchParams({
        ep: String(epNumber),
        q: selectedAnime.title,
        ...(selectedAnime.mal_id ? { malId: String(selectedAnime.mal_id) } : {}),
      });
      const res = await fetch('/api/jikan?' + params.toString());
      const data = await res.json();
      if (data.episode_title) {
        setEpisodeTitle(data.episode_title);
      }
    } finally {
      setFetchingTitle(false);
    }
  }

  async function loadEpisodes(animeId: string) {
    setLoading(true);
    const { data } = await supabase
      .from('episodes')
      .select('*')
      .eq('anime_id', animeId)
      .order('season_number', { ascending: true })
      .order('episode_number', { ascending: true });
    setEpisodes(data || []);
    setLoading(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAnimeId) return alert('Pehle ek Anime ya Movie select karein!');
    const validServers = servers.filter((s) => s.url.trim() !== '');
    if (validServers.length === 0) return alert('Kam se kam ek video link dalein!');

    if (editingId) {
      await supabase
        .from('episodes')
        .update({
          season_number: Number(seasonNum),
          episode_number: Number(episodeNum),
          episode_title: episodeTitle || `Episode ${episodeNum}`,
          servers: validServers,
        })
        .eq('id', editingId);
    } else {
      await supabase.from('episodes').insert({
        anime_id: selectedAnimeId,
        season_number: Number(seasonNum),
        episode_number: Number(episodeNum),
        episode_title: episodeTitle || `Episode ${episodeNum}`,
        servers: validServers,
      });
    }

    setEditingId(null);
    setEpisodeTitle('');
    setServers([{ name: 'Server 1', lang: 'Hindi Dub', quality: '1080p', url: '' }]);
    loadEpisodes(selectedAnimeId);
    alert('Episode Successfully Saved!');
  }

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Tv className="w-5 h-5 text-[#D2042D]" /> 1. Select Anime, Movie, or Cartoon
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Type name to filter..."
              value={searchAnime}
              onChange={(e) => setSearchAnime(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-3 py-2 text-sm text-white"
            />
          </div>
          <select
            value={selectedAnimeId}
            onChange={(e) => {
              setSelectedAnimeId(e.target.value);
              setEditingId(null);
            }}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
          >
            <option value="">-- Choose Anime / Movie / Cartoon --</option>
            {filteredAnimes.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title} ({a.type === 'movie' ? 'Movie' : 'Series'})
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedAnimeId && (
        <>
          <form onSubmit={handleSave} className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl space-y-4">
            <h4 className="text-md font-bold text-[#D2042D]">
              {editingId ? 'Edit / Re-upload Episode' : '2. Upload New Episode / Movie Link'}
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-zinc-400">Season Number</label>
                <input
                  type="number"
                  min={1}
                  value={seasonNum}
                  onChange={(e) => setSeasonNum(Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white mt-1"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400">Episode Number</label>
                <input
                  type="number"
                  min={1}
                  value={episodeNum}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    setEpisodeNum(num);
                    handleAutoFillTitle(num);
                  }}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white mt-1"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400 flex items-center justify-between">
                  <span>Episode Title (Auto-Fills)</span>
                  <button
                    type="button"
                    onClick={() => handleAutoFillTitle(episodeNum)}
                    className="text-[#D2042D] hover:underline flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" /> {fetchingTitle ? 'Fetching...' : 'Auto-Fill'}
                  </button>
                </label>
                <input
                  type="text"
                  placeholder="Episode title..."
                  value={episodeTitle}
                  onChange={(e) => setEpisodeTitle(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white mt-1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-zinc-400">External Video Links</label>
              {servers.map((srv, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-2">
                  <input
                    type="text"
                    placeholder="Server Name"
                    value={srv.name}
                    onChange={(e) => {
                      const copy = [...servers];
                      copy[idx].name = e.target.value;
                      setServers(copy);
                    }}
                    className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
                  />
                  <select
                    value={srv.lang}
                    onChange={(e) => {
                      const copy = [...servers];
                      copy[idx].lang = e.target.value;
                      setServers(copy);
                    }}
                    className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
                  >
                    <option value="Hindi Dub">Hindi Dub</option>
                    <option value="English Dub">English Dub</option>
                    <option value="Japanese Sub">Japanese Sub</option>
                  </select>
                  <select
                    value={srv.quality}
                    onChange={(e) => {
                      const copy = [...servers];
                      copy[idx].quality = e.target.value;
                      setServers(copy);
                    }}
                    className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
                  >
                    <option value="1080p">1080p</option>
                    <option value="720p">720p</option>
                    <option value="480p">480p</option>
                  </select>
                  <input
                    type="url"
                    required
                    placeholder="Embed Video URL (https://...)"
                    value={srv.url}
                    onChange={(e) => {
                      const copy = [...servers];
                      copy[idx].url = e.target.value;
                      setServers(copy);
                    }}
                    className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setServers([...servers, { name: `Server ${servers.length + 1}`, lang: 'Hindi Dub', quality: '720p', url: '' }])
                }
                className="text-xs text-[#D2042D] hover:underline flex items-center gap-1 pt-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Another Server Link
              </button>
            </div>

            <button
              type="submit"
              className="bg-[#D2042D] hover:bg-rose-700 text-white px-5 py-2 rounded-lg text-sm font-bold"
            >
              {editingId ? 'Update Episode' : 'Save Episode'}
            </button>
          </form>

          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl space-y-3">
            <h4 className="text-md font-bold text-white">
              Episodes List ({episodes.length})
            </h4>
            {loading ? (
              <p className="text-xs text-zinc-400">Loading episodes...</p>
            ) : episodes.length === 0 ? (
              <p className="text-xs text-zinc-400">
                Abhi tak is title ka koi episode upload nahi hua hai.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {episodes.map((ep) => (
                  <div
                    key={ep.id}
                    className="bg-zinc-950 border border-zinc-800 p-3 rounded-lg flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-bold text-white">
                        S{ep.season_number} - Ep {ep.episode_number}: {ep.episode_title}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {ep.servers?.length || 0} Server Links
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(ep.id);
                          setSeasonNum(ep.season_number);
                          setEpisodeNum(ep.episode_number);
                          setEpisodeTitle(ep.episode_title || '');
                          setServers(
                            ep.servers?.length
                              ? ep.servers
                              : [{ name: 'Server 1', lang: 'Hindi Dub', quality: '1080p', url: '' }]
                          );
                        }}
                        className="p-2 text-amber-400 hover:bg-amber-500/10 rounded-lg"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await supabase.from('episodes').delete().eq('id', ep.id);
                          loadEpisodes(selectedAnimeId);
                        }}
                        className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default EpisodeManager;
