'use client';

import React, { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { AdItem } from '@/lib/types';

export function PopupAdScript() {
  const [scripts, setScripts] = useState<AdItem[]>([]);

  useEffect(() => {
    async function loadPopups() {
      if (isSupabaseConfigured) {
        try {
          const { data } = await supabase
            .from('ads')
            .select('*')
            .eq('placement', 'popup_script')
            .eq('is_active', true);
          if (data && data.length > 0) {
            setScripts(data);
            return;
          }
        } catch {}
      }
      try {
        const localAds = JSON.parse(localStorage.getItem('antoons_local_ads') || '[]') as AdItem[];
        setScripts(localAds.filter((a) => a.placement === 'popup_script' && a.is_active));
      } catch {}
    }
    loadPopups();
  }, []);

  if (!scripts.length) return null;

  return (
    <>
      {scripts.map((ad) =>
        ad.code_snippet ? (
          <div
            key={ad.id}
            className="hidden"
            dangerouslySetInnerHTML={{ __html: ad.code_snippet }}
          />
        ) : null
      )}
    </>
  );
}
