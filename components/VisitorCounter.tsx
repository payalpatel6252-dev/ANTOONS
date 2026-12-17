'use client';

import React, { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { INITIAL_STATS } from '@/lib/mockData';
import { SiteStats } from '@/lib/types';

export function VisitorCounter() {
  const [stats, setStats] = useState<SiteStats>(INITIAL_STATS);

  useEffect(() => {
    async function recordVisit() {
      // Check session storage to ensure increment once per browser session
      const hasVisited = sessionStorage.getItem('antoons_visited');
      
      if (isSupabaseConfigured) {
        try {
          if (!hasVisited) {
            // Try to increment in Supabase
            const { data: existing } = await supabase
              .from('site_stats')
              .select('*')
              .eq('id', 'main')
              .single();

            if (existing) {
              const newTotal = (existing.total_visitors || 18450) + 1;
              await supabase
                .from('site_stats')
                .update({ total_visitors: newTotal, updated_at: new Date().toISOString() })
                .eq('id', 'main');
              setStats({ id: 'main', total_visitors: newTotal });
            } else {
              // Insert row if missing
              await supabase.from('site_stats').insert({ id: 'main', total_visitors: 18451 });
              setStats({ id: 'main', total_visitors: 18451 });
            }
            sessionStorage.setItem('antoons_visited', 'true');
          } else {
            // Fetch current stats without incrementing
            const { data } = await supabase
              .from('site_stats')
              .select('*')
              .eq('id', 'main')
              .single();
            if (data) setStats(data);
          }
        } catch (err) {
          console.warn('Supabase visitor counter error, using local fallback:', err);
          incrementLocalVisitor(hasVisited);
        }
      } else {
        incrementLocalVisitor(hasVisited);
      }
    }

    function incrementLocalVisitor(hasVisited: string | null) {
      const stored = localStorage.getItem('antoons_local_stats');
      let currentVisitors = 18450;
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          currentVisitors = parsed.total_visitors || 18450;
        } catch (e) {}
      }

      if (!hasVisited) {
        currentVisitors += 1;
        localStorage.setItem('antoons_local_stats', JSON.stringify({ total_visitors: currentVisitors }));
        sessionStorage.setItem('antoons_visited', 'true');
      }
      setStats({ id: 'main', total_visitors: currentVisitors });
    }

    recordVisit();
  }, []);

  return (
    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900/80 border border-zinc-800 text-xs font-medium text-zinc-400 shadow-inner">
      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
      <span>{stats.total_visitors.toLocaleString()} Live Visitors</span>
    </div>
  );
}
