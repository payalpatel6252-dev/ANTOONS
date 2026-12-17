'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { 
  Play, 
  Star, 
  Calendar, 
  Tv, 
  Info, 
  ChevronRight, 
  Layers, 
  Globe, 
  ShieldAlert, 
  ListVideo,
  ExternalLink
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CustomVideoPlayer } from '@/components/CustomVideoPlayer';
import { BrokenReportModal } from '@/components/BrokenReportModal';
import { AdBanner } from '@/components/AdBanner';
import { Anime, Episode, ServerItem } from '@/lib/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { INITIAL_ANIMES, INITIAL_EPISODES } from '@/lib/mockData';

export default function WatchClientPage() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  
  const [anime, setAnime] = useState<Anime | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);
  const [selectedServer, setSelectedServer] = useState<ServerItem | null>(null);
  
  const [activeTab, setActiveTab] = useState<'episodes' | 'details'>('episodes');
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // Filters
  const [langFilter, setLangFilter] = useState<'Hindi Dub' | 'English Dub' | 'Japanese Sub'>('Japanese Sub');
  const [qualityFilter, setQualityFilter] = useState<'1080p' | '720p' | '480p'>('1080p');

  useEffect(() => {
    async function fetchAnimeData() {
      setLoading(true);
      const animeId = id as string;

      if (animeId.startsWith('jikan-')) {
        const jikanAnime: Anime = {
          id: animeId,
          title: searchParams.get('title') || 'Unknown Anime',
          description: searchParams.get('desc') || '',
          poster_url: searchParams.get('poster') || '',
          banner_url: searchParams.get('banner') || '',
          total_episodes: Number(searchParams.get('episodes')) || 0,
          rating: Number(searchParams.get('rating')) || 0,
          genres: searchParams.get('genres')?.split(',') || [],
          status: 'Completed',
          is_trending: false,
          is_hindi_dub: false,
          is_featured: false,
          views: 0,
        };
        setAnime(jikanAnime);
        setEpisodes([]);
        setLoading(false);
        return;
      }

      if (isSupabaseConfigured) {
        try {
          const { data: animeData } = await supabase.from('animes').select('*').eq('id', animeId).single();
          if (animeData) {
            setAnime(animeData);
            // Increment views
            supabase
              .from('animes')
              .update({ views: (animeData.views || 0) + 1 })
              .eq('id', animeId)
              .then(() => {});
            const { data: epData } = await supabase
              .from('episodes')
              .select('*')
              .eq('anime_id', animeId)
              .order('season_number', { ascending: true })
              .order('episode_number', { ascending: true });
            if (epData) setEpisodes(epData);
            setLoading(false);
            return;
          }
        } catch {}
      }

      try {
        const storedAnimes = JSON.parse(localStorage.getItem('antoons_local_animes') || '[]') as Anime[];
        const animePool = storedAnimes.length > 0 ? storedAnimes : INITIAL_ANIMES;
        const foundAnime = animePool.find((a) => a.id === animeId) || INITIAL_ANIMES.find((a) => a.id === animeId) || null;
        if (foundAnime) {
          setAnime(foundAnime);
          const storedEps = JSON.parse(localStorage.getItem('antoons_local_episodes') || '[]') as Episode[];
          const epPool = storedEps.length > 0 ? storedEps : INITIAL_EPISODES;
          const matchedEps = epPool
            .filter((e) => e.anime_id === animeId)
            .sort((a, b) => a.season_number - b.season_number || a.episode_number - b.episode_number);
          setEpisodes(matchedEps);
        }
      } catch {
        const mockAnime = INITIAL_ANIMES.find((a) => a.id === animeId) || null;
        setAnime(mockAnime);
        setEpisodes(INITIAL_EPISODES.filter((e) => e.anime_id === animeId));
      }
      setLoading(false);
    }
    fetchAnimeData();
  }, [id, searchParams]);
  useEffect(() => {
    if (episodes.length > 0 && !selectedEpisode) {
      const firstEp = episodes[0];
      setSelectedEpisode(firstEp);
      setSelectedSeason(firstEp.season_number);
      if (firstEp.servers.length > 0) {
        setSelectedServer(firstEp.servers[0]);
        setLangFilter(firstEp.servers[0].language);
        setQualityFilter(firstEp.servers[0].quality);
      }
    }
  }, [episodes]);

  const seasons = useMemo(() => {
    const s = new Set(episodes.map(e => e.season_number));
    return Array.from(s).sort((a, b) => a - b);
  }, [episodes]);

  const currentSeasonEpisodes = useMemo(() => {
    return episodes.filter(e => e.season_number === selectedSeason);
  }, [episodes, selectedSeason]);

  const filteredServers = useMemo(() => {
    if (!selectedEpisode) return [];
    return selectedEpisode.servers.filter(s => 
      s.language === langFilter && s.quality === qualityFilter
    );
  }, [selectedEpisode, langFilter, qualityFilter]);

  useEffect(() => {
    if (selectedEpisode && filteredServers.length === 0) {
      if (selectedEpisode.servers.length > 0) {
        setSelectedServer(selectedEpisode.servers[0]);
        setLangFilter(selectedEpisode.servers[0].language);
        setQualityFilter(selectedEpisode.servers[0].quality);
      }
    } else if (filteredServers.length > 0 && (!selectedServer || !filteredServers.find(s => s.id === selectedServer.id))) {
      setSelectedServer(filteredServers[0]);
    }
  }, [filteredServers, selectedEpisode]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#E11D48] border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-zinc-400 font-medium animate-pulse">Loading Anime...</p>
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="min-h-screen bg-[#09090b] text-white flex flex-col items-center justify-center p-4">
        <h1 className="text-4xl font-black mb-4">404</h1>
        <p className="text-zinc-400 mb-8">Anime not found in our database.</p>
        <a href="/" className="px-6 py-3 bg-[#E11D48] rounded-xl font-bold">Back to Home</a>
      </div>
    );
  }

  const availableLanguages = Array.from(new Set(selectedEpisode?.servers.map((s) => s.language) || []));
  const availableQualities = Array.from(
    new Set(selectedEpisode?.servers.filter((s) => s.language === langFilter).map((s) => s.quality) || [])
  );

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 font-sans">
      <Navbar />
      {/* Dynamic Anime Banner Header */}
      <div className="relative w-full h-44 sm:h-60 overflow-hidden border-b border-zinc-900">
        <img
          src={anime.banner_url || anime.poster_url}
          alt={anime.title}
          className="w-full h-full object-cover object-center opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/70 to-transparent" />
        <div className="absolute inset-0 max-w-7xl mx-auto px-4 flex items-end pb-6">
          <div className="flex items-end gap-4">
            <img
              src={anime.poster_url}
              alt={anime.title}
              className="hidden sm:block w-20 h-28 object-cover rounded-xl border border-zinc-700 shadow-xl"
            />
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full bg-[#E11D48] text-white text-[10px] font-bold uppercase">
                  {anime.status}
                </span>
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-900/90 border border-zinc-800 text-amber-400 text-xs font-bold">
                  <Star className="w-3 h-3 fill-current" /> {anime.rating}
                </span>
                {anime.is_hindi_dub && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-950/90 border border-rose-800 text-rose-300 text-[10px] font-bold">
                    Hindi Dub
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">{anime.title}</h1>
              {selectedEpisode && (
                <p className="text-xs text-zinc-400 font-medium">
                  Watching Season {selectedSeason} • Episode {selectedEpisode.episode_number}: {selectedEpisode.title}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-6 lg:py-8">
        <AdBanner placement="header_banner" className="mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div className="relative group">
              {selectedServer ? (
                <CustomVideoPlayer server={selectedServer} onReportBroken={() => setIsReportModalOpen(true)} />
              ) : (
                <div className="aspect-video bg-zinc-900 rounded-2xl flex flex-col items-center justify-center border border-zinc-800 border-dashed">
                  <Play className="w-16 h-16 text-zinc-700 mb-4" />
                  <p className="text-zinc-500 font-medium">{episodes.length > 0 ? 'Select an episode' : 'No episodes available'}</p>
                </div>
              )}
            </div>
            <AdBanner placement="below_player" />
            <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl overflow-hidden">
              <div className="flex border-b border-zinc-800">
                <button onClick={() => setActiveTab('episodes')} className={`flex-1 py-4 text-sm font-bold transition-all ${activeTab === 'episodes' ? 'text-[#E11D48] bg-zinc-900' : 'text-zinc-500'}`}>
                  <ListVideo className="w-4 h-4 inline-block mr-2" />Episodes
                </button>
                <button onClick={() => setActiveTab('details')} className={`flex-1 py-4 text-sm font-bold transition-all ${activeTab === 'details' ? 'text-[#E11D48] bg-zinc-900' : 'text-zinc-500'}`}>
                  <Info className="w-4 h-4 inline-block mr-2" />Details
                </button>
              </div>
              <div className="p-6">
                {activeTab === 'details' ? (
                  <div className="flex flex-col sm:flex-row gap-6">
                    <img src={anime.poster_url} alt={anime.title} className="w-32 h-48 sm:w-40 sm:h-60 object-cover rounded-xl border border-zinc-800" />
                    <div className="flex-1 space-y-3">
                      <h1 className="text-2xl font-black">{anime.title}</h1>
                      <div className="flex flex-wrap gap-2">
                        <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-800 text-amber-400 text-xs font-bold"><Star className="w-3.5 h-3.5 fill-current" /> {anime.rating}</span>
                        <span className="px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-300 text-xs font-bold uppercase">{anime.status}</span>
                      </div>
                      <p className="text-zinc-400 text-sm leading-relaxed line-clamp-4">{anime.description}</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 overflow-x-auto pb-2">
                      {seasons.map(s => (
                        <button key={s} onClick={() => setSelectedSeason(s)} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${selectedSeason === s ? 'bg-[#E11D48]' : 'bg-zinc-800 text-zinc-400'}`}>Season {s}</button>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {currentSeasonEpisodes.map((ep) => (
                        <button
                          key={ep.id}
                          onClick={() => {
                            setSelectedEpisode(ep);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className={`group relative aspect-video rounded-xl overflow-hidden border-2 transition-all text-left ${
                            selectedEpisode?.id === ep.id
                              ? 'border-[#E11D48] shadow-lg shadow-rose-600/20'
                              : 'border-zinc-800 hover:border-zinc-600 bg-zinc-900'
                          }`}
                        >
                          {ep.thumbnail_url ? (
                            <img src={ep.thumbnail_url} alt={ep.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-zinc-900">
                              <Tv className="w-6 h-6 text-zinc-600" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex flex-col justify-end p-2.5">
                            <span className="text-[10px] font-black text-[#E11D48]">EP {ep.episode_number}</span>
                            <span className="text-[11px] font-bold text-white truncate">{ep.title}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                    {episodes.length === 0 && (
                      <div className="py-10 text-center bg-zinc-950/60 rounded-2xl border border-zinc-800 border-dashed space-y-2">
                        <p className="text-zinc-400 text-sm font-semibold">No episodes uploaded yet for this anime.</p>
                        <p className="text-zinc-500 text-xs">{anime.description}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#E11D48]" />
                <h3 className="font-bold text-white uppercase tracking-wider text-xs">Video Controls</h3>
              </div>

              <div className="space-y-2.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase flex items-center gap-1.5">
                  <Globe className="w-3 h-3" /> Language
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['Hindi Dub', 'English Dub', 'Japanese Sub'] as const).map((lang) => {
                    const exists = availableLanguages.includes(lang);
                    return (
                      <button
                        key={lang}
                        disabled={!exists}
                        onClick={() => setLangFilter(lang)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                          !exists
                            ? 'opacity-30 cursor-not-allowed border-zinc-800 bg-zinc-950 text-zinc-600'
                            : langFilter === lang
                            ? 'bg-[#E11D48] border-[#E11D48] text-white'
                            : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700'
                        }`}
                      >
                        {lang}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase">Quality</label>
                <div className="flex flex-wrap gap-2">
                  {(['1080p', '720p', '480p'] as const).map((qual) => {
                    const exists = availableQualities.includes(qual);
                    return (
                      <button
                        key={qual}
                        disabled={!exists}
                        onClick={() => setQualityFilter(qual)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                          !exists
                            ? 'opacity-30 cursor-not-allowed border-zinc-800 bg-zinc-950 text-zinc-600'
                            : qualityFilter === qual
                            ? 'bg-zinc-100 border-zinc-100 text-zinc-950'
                            : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700'
                        }`}
                      >
                        {qual}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase">Server Switcher</label>
                <div className="grid grid-cols-1 gap-2">
                  {filteredServers.map((srv) => (
                    <button
                      key={srv.id}
                      onClick={() => setSelectedServer(srv)}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold border transition-all ${
                        selectedServer?.id === srv.id
                          ? 'bg-zinc-800 border-[#E11D48] text-white'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Play className={`w-3 h-3 ${selectedServer?.id === srv.id ? 'text-[#E11D48] fill-current' : 'text-zinc-600'}`} />
                        {srv.name}
                      </span>
                      <span className="text-[10px] opacity-60 uppercase">{srv.type}</span>
                    </button>
                  ))}
                  {filteredServers.length === 0 && (
                    <div className="p-4 text-center bg-zinc-950/60 rounded-xl border border-zinc-800 border-dashed text-xs text-zinc-500">
                      No servers available for this episode yet.
                    </div>
                  )}
                </div>
              </div>
            </div>
            <AdBanner placement="sidebar" />
          </div>
        </div>
      </main>
      {selectedEpisode && selectedServer && (
        <BrokenReportModal
          isOpen={isReportModalOpen}
          onClose={() => setIsReportModalOpen(false)}
          animeId={anime.id}
          animeTitle={anime.title}
          episode={selectedEpisode}
          currentServer={selectedServer}
        />
      )}
      <Footer />
    </div>
  );
}

