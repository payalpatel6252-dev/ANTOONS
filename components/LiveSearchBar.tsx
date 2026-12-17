'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { Search, X, ExternalLink, ChevronRight } from 'lucide-react';
import { searchJikanAnime, JikanSearchItem } from '@/lib/jikan';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { INITIAL_ANIMES } from '@/lib/mockData';
import { Anime } from '@/lib/types';

export function LiveSearchBar() {
  const [q, setQ] = useState('');
  const [dbRes, setDbRes] = useState<Anime[]>([]);
  const [jRes, setJRes] = useState<JikanSearchItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [show, setShow] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setShow(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setDbRes([]);
      setJRes([]);
      setShow(false);
      setSearching(false);
      return;
    }
    setShow(true);
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        let local: Anime[] = [];
        if (isSupabaseConfigured) {
          const { data } = await supabase.from('animes').select('*').ilike('title', `%${term}%`).limit(5);
          if (data) local = data;
        }
        if (!local.length) {
          const stored = JSON.parse(localStorage.getItem('antoons_local_animes') || '[]') as Anime[];
          const pool = stored.length ? stored : INITIAL_ANIMES;
          local = pool.filter((a) => a.title.toLowerCase().includes(term.toLowerCase())).slice(0, 5);
        }
        setDbRes(local);
        const jikan = await searchJikanAnime(term);
        const filtered = jikan.filter((j) => !local.some((l) => l.title.toLowerCase() === j.title.toLowerCase()));
        setJRes(filtered.slice(0, local.length === 0 ? 6 : 3));
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [q]);

  return (
    <div className="relative" ref={boxRef}>
      <div className="relative flex items-center">
        <Search className="absolute left-3 w-4 h-4 text-zinc-400 pointer-events-none" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => { if (q.trim().length >= 2) setShow(true); }}
          placeholder="Search anime..."
          className="w-40 sm:w-64 lg:w-72 bg-zinc-900 border border-zinc-800 focus:border-[#E11D48] rounded-full py-2 pl-9 pr-8 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none transition-all"
        />
        {q && (
          <button onClick={() => { setQ(''); setShow(false); }} className="absolute right-3 text-zinc-400 hover:text-white" aria-label="Clear search">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {show && q.trim().length >= 2 && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden z-50 max-h-[450px] overflow-y-auto custom-scrollbar">
          <div className="px-3 py-2 border-b border-zinc-800 flex items-center justify-between text-[11px] text-zinc-400 font-semibold">
            <span>{dbRes.length > 0 ? 'Library & Jikan Results' : 'Auto-Fetching via Jikan API'}</span>
            {searching && <span className="text-[#E11D48] animate-pulse">Searching...</span>}
          </div>
          <div className="p-2 divide-y divide-zinc-800/60">
            {dbRes.map((a) => (
              <Link key={a.id} href={`/anime/${a.id}`} onClick={() => setShow(false)} className="flex items-center gap-3 p-2 rounded-xl hover:bg-zinc-800 transition-colors group">
                <img src={a.poster_url} alt={a.title} className="w-10 h-14 object-cover rounded-lg flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-white group-hover:text-[#E11D48] truncate">{a.title}</h4>
                  <p className="text-[11px] text-zinc-400 line-clamp-1">{a.description}</p>
                  <span className="text-[10px] text-emerald-400 font-semibold">Available • ⭐ {a.rating}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-white" />
              </Link>
            ))}
            {jRes.map((j) => (
              <Link
                key={j.id}
                href={`/anime/jikan-${j.mal_id}?title=${encodeURIComponent(j.title)}&poster=${encodeURIComponent(j.poster_url)}&banner=${encodeURIComponent(j.banner_url)}&desc=${encodeURIComponent(j.description)}&episodes=${j.total_episodes}&rating=${j.rating}&genres=${encodeURIComponent(j.genres.join(','))}`}
                onClick={() => setShow(false)}
                className="flex items-center gap-3 p-2 rounded-xl hover:bg-zinc-800 transition-colors group"
              >
                <img src={j.poster_url} alt={j.title} className="w-10 h-14 object-cover rounded-lg flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-amber-400 truncate">{j.title}</h4>
                  <p className="text-[11px] text-zinc-400 line-clamp-1">{j.description}</p>
                  <span className="text-[10px] text-amber-500 font-semibold">Jikan Info • {j.total_episodes || '??'} Eps • ⭐ {j.rating}</span>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
              </Link>
            ))}
            {!searching && dbRes.length === 0 && jRes.length === 0 && (
              <div className="p-6 text-center text-xs text-zinc-500">No anime matched &quot;{q}&quot;.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
