'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Play, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { Anime } from '@/lib/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { INITIAL_ANIMES } from '@/lib/mockData';

export function HeroSlider() {
  const [animes, setAnimes] = useState<Anime[]>(INITIAL_ANIMES.filter(a => a.is_featured));
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    async function fetchFeatured() {
      if (isSupabaseConfigured) {
        try {
          const { data } = await supabase.from('animes').select('*').eq('is_featured', true).limit(6);
          if (data && data.length > 0) {
            setAnimes(data);
            return;
          }
        } catch {}
      }
      try {
        const stored = JSON.parse(localStorage.getItem('antoons_local_animes') || '[]') as Anime[];
        if (stored.length > 0) {
          const featured = stored.filter(a => a.is_featured);
          if (featured.length > 0) setAnimes(featured);
        }
      } catch {}
    }
    fetchFeatured();
  }, []);

  useEffect(() => {
    if (animes.length <= 1) return;
    const timer = setInterval(() => setCurrentIndex(p => (p + 1) % animes.length), 6500);
    return () => clearInterval(timer);
  }, [animes.length]);

  if (!animes.length) return null;
  const current = animes[currentIndex] || animes[0];

  return (
    <div className="relative w-full h-[460px] sm:h-[560px] lg:h-[640px] overflow-hidden bg-[#09090b] group">
      <div className="absolute inset-0">
        <img src={current.banner_url} alt={current.title} className="w-full h-full object-cover object-center transition-all duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/45 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090b] via-[#09090b]/75 to-transparent" />
      </div>

      {animes.length > 1 && (
        <>
          <button onClick={() => setCurrentIndex(p => (p - 1 + animes.length) % animes.length)} aria-label="Previous" className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-zinc-950/60 border border-zinc-800 text-white opacity-0 group-hover:opacity-100 hover:bg-[#E11D48] transition-all">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button onClick={() => setCurrentIndex(p => (p + 1) % animes.length)} aria-label="Next" className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-zinc-950/60 border border-zinc-800 text-white opacity-0 group-hover:opacity-100 hover:bg-[#E11D48] transition-all">
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-end pb-14 z-10">
        <div className="max-w-2xl space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-[#D2042D] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-rose-600/40">Featured</span>
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-900/90 border border-zinc-800 text-amber-400 text-xs font-semibold">
              <Star className="w-3.5 h-3.5 fill-current" /><span>{current.rating}</span>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-zinc-900/90 border border-zinc-800 text-zinc-300 text-xs font-medium">{current.status}</span>
            {current.is_hindi_dub && (
              <span className="px-2.5 py-1 rounded-full bg-rose-950/90 border border-rose-800 text-rose-300 text-xs font-semibold">Hindi Dub</span>
            )}
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight drop-shadow-md">{current.title}</h1>
          {current.japanese_title && <p className="text-sm font-medium text-zinc-400 -mt-2">{current.japanese_title}</p>}
          <p className="text-sm sm:text-base text-zinc-300 line-clamp-3 leading-relaxed">{current.description}</p>

          <div className="flex items-center gap-3 pt-2">
            <Link href={`/anime/${current.id}`} className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#E11D48] hover:bg-[#D2042D] text-white font-bold text-sm shadow-xl shadow-rose-600/40 hover:scale-105 transition-all">
              <Play className="w-4 h-4 fill-current" /><span>Watch Now</span>
            </Link>
            <Link href={`/anime/${current.id}`} className="px-6 py-3.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-800 text-white font-semibold text-sm transition-all">
              Overview &amp; Episodes
            </Link>
          </div>
        </div>

        {animes.length > 1 && (
          <div className="absolute right-6 bottom-6 flex items-center gap-2">
            {animes.map((_, idx) => (
              <button key={idx} onClick={() => setCurrentIndex(idx)} aria-label={`Slide ${idx + 1}`} className={`h-2 rounded-full transition-all ${currentIndex === idx ? 'w-8 bg-[#E11D48]' : 'w-2 bg-zinc-700 hover:bg-zinc-500'}`} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

