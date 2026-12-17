'use client';

import React, { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { INITIAL_ADS } from '@/lib/mockData';
import { AdItem, AdPlacement } from '@/lib/types';

interface AdBannerProps {
  placement: AdPlacement;
  className?: string;
}

export function AdBanner({ placement, className = '' }: AdBannerProps) {
  const [ads, setAds] = useState<AdItem[]>([]);

  useEffect(() => {
    async function loadAds() {
      if (isSupabaseConfigured) {
        try {
          const { data } = await supabase
            .from('ads')
            .select('*')
            .eq('placement', placement)
            .eq('is_active', true);
          if (data && data.length > 0) {
            setAds(data);
            return;
          }
        } catch {}
      }
      try {
        const stored = JSON.parse(localStorage.getItem('antoons_local_ads') || '[]') as AdItem[];
        const pool = stored.length ? stored : INITIAL_ADS;
        setAds(pool.filter(a => a.placement === placement && a.is_active));
      } catch {
        setAds(INITIAL_ADS.filter(a => a.placement === placement && a.is_active));
      }
    }
    loadAds();
  }, [placement]);

  if (!ads.length) return null;

  return (
    <div className={`w-full my-4 flex flex-col gap-4 ${className}`}>
      {ads.map(ad => (
        <div key={ad.id} className="w-full overflow-hidden rounded-2xl bg-zinc-900 border border-zinc-800 shadow-lg relative group">
          <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-zinc-950/80 text-[9px] uppercase tracking-wider text-zinc-400 z-10">
            Sponsored Ad
          </div>
          {ad.type === 'script' && ad.code_snippet ? (
            <div className="p-4 w-full flex justify-center" dangerouslySetInnerHTML={{ __html: ad.code_snippet }} />
          ) : ad.image_url ? (
            <a href={ad.target_url || '#'} target="_blank" rel="noopener noreferrer" className="block w-full overflow-hidden">
              <img
                src={ad.image_url}
                alt={ad.title}
                className={`w-full object-cover object-center group-hover:scale-[1.01] transition-transform ${
                  placement === 'sidebar' ? 'h-auto max-h-96' : 'h-auto max-h-36'
                }`}
              />
            </a>
          ) : null}
        </div>
      ))}
    </div>
  );
}

