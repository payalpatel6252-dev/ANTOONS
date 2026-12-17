'use client';

import React, { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { Play, Search, Film, Flame, Tv } from 'lucide-react';
import Link from 'next/link';

function RenderAd({ code }: { code?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!code || !ref.current) return;
    ref.current.innerHTML = '';
    const temp = document.createElement('div');
    temp.innerHTML = code;
    Array.from(temp.childNodes).forEach((node) => {
      if (node.nodeName === 'SCRIPT') {
        const s = document.createElement('script');
        const oldScript = node as HTMLScriptElement;
        Array.from(oldScript.attributes).forEach((attr) => s.setAttribute(attr.name, attr.value));
        s.textContent = oldScript.textContent;
        document.body.appendChild(s);
      } else {
        ref.current?.appendChild(node.cloneNode(true));
      }
    });
  }, [code]);
  if (!code) return null;
  return <div ref={ref} className="w-full overflow-hidden rounded-xl" />;
}

export default function HomePage() {
  const [animes, setAnimes] = useState<any[]>([]);
  const [ads, setAds] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'trending' | 'series' | 'movie'>('all');

  useEffect(() => {
    async function init() {
      const [aRes, adRes] = await Promise.all([
        supabase.from('animes').select('*').order('created_at', { ascending: false }),
        supabase.from('ads').select('*').eq('is_active', true),
      ]);
      if (aRes.data) setAnimes(aRes.data);
      if (adRes.data) setAds(adRes.data);
    }
    init();
  }, []);

  const trendingList = animes.filter((a) => a.is_trending);
  const seriesList = animes.filter((a) => a.type !== 'movie');
  const moviesList = animes.filter((a) => a.type === 'movie');
  const featured = animes.find((a) => a.is_featured) || animes[0];

  const headerAd = ads.find((a) => a.placement === 'header_banner');
  const betweenAd = ads.find((a) => a.placement === 'between_sections');
  const popupAd = ads.find((a) => a.placement === 'popup_script');

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      <RenderAd code={popupAd?.ad_code} />

      <nav className="sticky top-0 z-50 bg-[#09090b]/95 backdrop-blur border-b border-zinc-900 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <button onClick={() => { setActiveTab('all'); setSearch(''); }} className="text-2xl font-black tracking-wider">
            AN <span className="text-[#D2042D]">TOONS</span>
          </button>
          <div className="flex items-center gap-6 text-sm font-semibold">
            <button onClick={() => setActiveTab('all')} className={activeTab === 'all' ? 'text-[#D2042D]' : 'text-zinc-400 hover:text-white'}>Home</button>
            <button onClick={() => setActiveTab('trending')} className={activeTab === 'trending' ? 'text-[#D2042D]' : 'text-zinc-400 hover:text-white'}>Trending</button>
            <button onClick={() => setActiveTab('series')} className={activeTab === 'series' ? 'text-[#D2042D]' : 'text-zinc-400 hover:text-white'}>Anime & Cartoons</button>
            <button onClick={() => setActiveTab('movie')} className={activeTab === 'movie' ? 'text-[#D2042D]' : 'text-zinc-400 hover:text-white'}>Movies</button>
          </div>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search Anime, Cartoons, Movies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-full pl-10 pr-4 py-2 text-sm text-white focus:border-[#D2042D] outline-none"
          />
        </div>
      </nav>

      {headerAd?.ad_code && (
        <div className="max-w-7xl mx-auto px-6 pt-4">
          <RenderAd code={headerAd.ad_code} />
        </div>
      )}

      {featured && activeTab === 'all' && !search && (
        <div className="relative h-[440px] w-full overflow-hidden mt-2">
          <img src={featured.banner_url || featured.poster_url} alt={featured.title} className="w-full h-full object-cover opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/40 to-transparent" />
          <div className="absolute bottom-10 left-6 md:left-12 max-w-2xl space-y-3">
            <span className="bg-[#D2042D] text-xs font-bold px-3 py-1 rounded uppercase">Featured {featured.type || 'Anime'}</span>
            <h1 className="text-3xl md:text-5xl font-black">{featured.title}</h1>
            <p className="text-sm text-zinc-300 line-clamp-2">{featured.description}</p>
            <Link
              href={`/anime/${featured.id}`}
              className="inline-flex items-center gap-2 bg-[#D2042D] hover:bg-rose-700 text-white font-bold px-6 py-3 rounded-lg mt-2"
            >
              <Play className="w-4 h-4 fill-white" /> Watch Now
            </Link>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto p-6 space-y-10">
        {search.trim() !== '' ? (
          <section className="space-y-4">
            <h2 className="text-xl font-bold">Search Results for "{search}"</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {animes.filter((a) => a.title.toLowerCase().includes(search.toLowerCase())).map((item) => (
                <AnimeCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        ) : (
          <>
            {(activeTab === 'all' || activeTab === 'trending') && trendingList.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-xl font-black flex items-center gap-2">
                  <Flame className="w-5 h-5 text-[#D2042D]" /> Trending Now
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                  {trendingList.map((item) => <AnimeCard key={item.id} item={item} />)}
                </div>
              </section>
            )}

            {(activeTab === 'all' || activeTab === 'series') && (
              <section className="space-y-4">
                <h2 className="text-xl font-black flex items-center gap-2">
                  <Tv className="w-5 h-5 text-[#D2042D]" /> Latest Anime & Cartoons
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                  {seriesList.map((item) => <AnimeCard key={item.id} item={item} />)}
                </div>
              </section>
            )}

            {betweenAd?.ad_code && <RenderAd code={betweenAd.ad_code} />}

            {(activeTab === 'all' || activeTab === 'movie') && (
              <section className="space-y-4">
                <h2 className="text-xl font-black flex items-center gap-2">
                  <Film className="w-5 h-5 text-[#D2042D]" /> Movies Section
                </h2>
                {moviesList.length === 0 ? (
                  <p className="text-sm text-zinc-500">Admin panel mein "Anime Movie" select karke movies add karein.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                    {moviesList.map((item) => <AnimeCard key={item.id} item={item} />)}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function AnimeCard({ item }: { item: any }) {
  return (
    <Link href={`/anime/${item.id}`} className="group bg-zinc-900 border border-zinc-800 hover:border-[#D2042D] rounded-xl overflow-hidden transition">
      <div className="relative h-64 overflow-hidden">
        <img src={item.poster_url || item.banner_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
        <span className="absolute top-2 left-2 bg-[#D2042D] text-[10px] font-bold uppercase px-2 py-0.5 rounded">
          {item.type === 'movie' ? 'Movie' : `${item.total_episodes || '?'} Eps`}
        </span>
      </div>
      <div className="p-3">
        <h3 className="text-sm font-bold text-white truncate group-hover:text-[#D2042D]">{item.title}</h3>
      </div>
    </Link>
  );
}
