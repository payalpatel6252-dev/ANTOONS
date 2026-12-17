'use client';

import React from 'react';
import Link from 'next/link';
import { Star, Play, Mic } from 'lucide-react';
import { Anime } from '@/lib/types';

interface AnimeCardProps {
  anime: Anime;
}

export function AnimeCard({ anime }: AnimeCardProps) {
  return (
    <Link
      href={`/anime/${anime.id}`}
      className="group relative flex flex-col bg-zinc-900 border border-zinc-800/80 rounded-2xl overflow-hidden hover:border-[#E11D48] hover:shadow-2xl hover:shadow-rose-600/20 transition-all duration-300"
    >
      {/* Poster Image */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-950">
        <img
          src={anime.poster_url}
          alt={anime.title}
          className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent opacity-80"></div>
        
        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-950/80 backdrop-blur-md border border-zinc-800 text-amber-400 text-xs font-bold">
            <Star className="w-3 h-3 fill-current" />
            <span>{anime.rating}</span>
          </div>
          {anime.is_hindi_dub && (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-950/90 border border-rose-800 text-rose-300 text-[10px] font-bold">
              <Mic className="w-2.5 h-2.5" />
              <span>Hindi</span>
            </div>
          )}
        </div>

        {/* Play Overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-zinc-950/40 backdrop-blur-[2px]">
          <div className="w-12 h-12 rounded-full bg-[#E11D48] flex items-center justify-center text-white shadow-xl shadow-rose-600/50 group-hover:scale-110 transition-transform">
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-zinc-100 group-hover:text-[#E11D48] transition-colors line-clamp-1">
            {anime.title}
          </h3>
          <p className="text-xs text-zinc-400 mt-1 line-clamp-1">
            {anime.genres?.join(', ')}
          </p>
        </div>

        <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-2 border-t border-zinc-800/60">
          <span>{anime.total_episodes} Episodes</span>
          <span className="font-semibold text-zinc-400">{anime.status}</span>
        </div>
      </div>
    </Link>
  );
}
