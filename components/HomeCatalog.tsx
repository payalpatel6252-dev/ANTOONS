'use client';

import React, { useEffect, useState } from 'react';
import { Flame, Sparkles, Mic } from 'lucide-react';
import { AnimeCard } from '@/components/AnimeCard';
import { AdBanner } from '@/components/AdBanner';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { INITIAL_ANIMES } from '@/lib/mockData';
import { Anime } from '@/lib/types';

export function HomeCatalog() {
  const [animes, setAnimes] = useState<Anime[]>(INITIAL_ANIMES);

  useEffect(() => {
    async function loadCatalog() {
      if (isSupabaseConfigured) {
        try {
          const { data } = await supabase
            .from('animes')
            .select('*')
            .order('created_at', { ascending: false });
          if (data && data.length > 0) {
            setAnimes(data);
            return;
          }
        } catch {}
      }
      try {
        const stored = JSON.parse(localStorage.getItem('antoons_local_animes') || '[]') as Anime[];
        if (stored.length > 0) setAnimes(stored);
      } catch {}
    }
    loadCatalog();
  }, []);

  const trendingAnimes = animes.filter(a => a.is_trending);
  const hindiDubAnimes = animes.filter(a => a.is_hindi_dub || a.genres?.includes('Hindi'));
  const latestAnimes = animes.slice(0, 8);

  return (
    <div className="flex flex-col gap-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <AdBanner placement="header_banner" />
      </div>

      {/* Latest Episodes Section */}
      <section id="latest" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-[#E11D48]">
              <Sparkles className="w-4 h-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Latest Episodes
            </h2>
          </div>
          <span className="text-xs text-zinc-400 font-medium">Updated Daily</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
          {latestAnimes.map(anime => (
            <AnimeCard key={anime.id} anime={anime} />
          ))}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <AdBanner placement="between_sections" />
      </div>

      {/* Trending Anime Section */}
      <section id="trending" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
              <Flame className="w-4 h-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Trending Anime
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
          {trendingAnimes.map(anime => (
            <AnimeCard key={anime.id} anime={anime} />
          ))}
        </div>
      </section>

      {/* Hindi Dubbed Section */}
      <section id="hindi" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-900/20 border border-rose-800/40 flex items-center justify-center text-rose-400">
              <Mic className="w-4 h-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Hindi Dubbed
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
          {hindiDubAnimes.map(anime => (
            <AnimeCard key={anime.id} anime={anime} />
          ))}
        </div>
      </section>
    </div>
  );
}
