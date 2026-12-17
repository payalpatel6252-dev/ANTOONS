'use client';

import React from 'react';
import { Users, Flame, AlertTriangle, Film, ListVideo, Megaphone, ArrowRight } from 'lucide-react';
import { Anime, Episode, BrokenReport, AdItem } from '@/lib/types';

interface AnalyticsOverviewProps {
  totalVisitors: number;
  animes: Anime[];
  episodes: Episode[];
  reports: BrokenReport[];
  ads: AdItem[];
  onNavigateTab: (tab: 'animes' | 'episodes' | 'ads' | 'reports') => void;
}

export function AnalyticsOverview({
  totalVisitors,
  animes,
  episodes,
  reports,
  ads,
  onNavigateTab,
}: AnalyticsOverviewProps) {
  const sortedByViews = [...animes].sort((a, b) => (b.views || 0) - (a.views || 0));
  const mostViewed = sortedByViews[0];
  const unresolvedCount = reports.filter((r) => r.status === 'unresolved').length;
  const activeAdsCount = ads.filter((a) => a.is_active).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-white">Analytics Overview</h2>
        <p className="text-sm text-zinc-400">Platform visitors, top anime views, and broken video alerts.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-zinc-400">Total Website Visitors</span>
            <Users className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-white">{totalVisitors.toLocaleString()}</div>
          <p className="text-xs text-emerald-400">Tracked once per session</p>
        </div>

        <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-zinc-400">Most Viewed Anime</span>
            <Flame className="w-5 h-5 text-amber-400" />
          </div>
          <div className="text-xl font-black text-white truncate">{mostViewed ? mostViewed.title : 'N/A'}</div>
          <p className="text-xs text-amber-400">
            {mostViewed ? `${(mostViewed.views || 0).toLocaleString()} Views` : 'No anime data'}
          </p>
        </div>

        <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-zinc-400">Unresolved Broken Links</span>
            <AlertTriangle className="w-5 h-5 text-[#E11D48]" />
          </div>
          <div className="text-3xl font-black text-white">{unresolvedCount}</div>
          <button
            onClick={() => onNavigateTab('reports')}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#E11D48] hover:underline"
          >
            <span>Open Reports Tab</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          onClick={() => onNavigateTab('animes')}
          className="text-left bg-zinc-950 border border-zinc-800 hover:border-[#E11D48] rounded-2xl p-5 flex items-center justify-between"
        >
          <div>
            <span className="text-xs text-zinc-500 font-semibold">Anime Library</span>
            <div className="text-2xl font-black text-white mt-1">{animes.length}</div>
          </div>
          <Film className="w-6 h-6 text-[#E11D48]" />
        </button>

        <button
          onClick={() => onNavigateTab('episodes')}
          className="text-left bg-zinc-950 border border-zinc-800 hover:border-[#E11D48] rounded-2xl p-5 flex items-center justify-between"
        >
          <div>
            <span className="text-xs text-zinc-500 font-semibold">Uploaded Episodes</span>
            <div className="text-2xl font-black text-white mt-1">{episodes.length}</div>
          </div>
          <ListVideo className="w-6 h-6 text-[#E11D48]" />
        </button>

        <button
          onClick={() => onNavigateTab('ads')}
          className="text-left bg-zinc-950 border border-zinc-800 hover:border-[#E11D48] rounded-2xl p-5 flex items-center justify-between"
        >
          <div>
            <span className="text-xs text-zinc-500 font-semibold">Active Ads</span>
            <div className="text-2xl font-black text-white mt-1">{activeAdsCount} / {ads.length}</div>
          </div>
          <Megaphone className="w-6 h-6 text-[#E11D48]" />
        </button>
      </div>

      <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-bold text-white">Most Viewed Animes</h3>
        <div className="divide-y divide-zinc-800">
          {sortedByViews.slice(0, 5).map((anime, idx) => (
            <div key={anime.id} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-6 h-6 rounded-lg bg-zinc-800 text-xs font-black text-zinc-300 flex items-center justify-center flex-shrink-0">
                  {idx + 1}
                </span>
                <img src={anime.poster_url} alt={anime.title} className="w-9 h-12 object-cover rounded-lg flex-shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white truncate">{anime.title}</div>
                  <div className="text-xs text-zinc-500">{anime.total_episodes} Episodes • {anime.status}</div>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-sm font-black text-white">{(anime.views || 0).toLocaleString()}</div>
                <div className="text-[10px] text-zinc-500 uppercase">Views</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}