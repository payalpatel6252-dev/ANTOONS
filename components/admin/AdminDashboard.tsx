'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { AnimeManager } from './AnimeManager';
import { EpisodeManager } from './EpisodeManager';
import { AdManager } from './AdManager';
import { BarChart3, Film, Tv, Megaphone, AlertTriangle, LogOut, CheckCircle } from 'lucide-react';

export function AdminDashboard({ onLogout }: { onLogout?: () => void }) {
  const [tab, setTab] = useState<'analytics' | 'animes' | 'episodes' | 'ads' | 'reports'>('analytics');
  const [animes, setAnimes] = useState<any[]>([]);
  const [ads, setAds] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [visitors, setVisitors] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const [aRes, adRes, rRes, sRes] = await Promise.all([
      supabase.from('animes').select('*').order('created_at', { ascending: false }),
      supabase.from('ads').select('*'),
      supabase.from('reports').select('*').order('created_at', { ascending: false }),
      supabase.from('site_stats').select('total_visitors').eq('id', 1).single(),
    ]);
    if (aRes.data) setAnimes(aRes.data);
    if (adRes.data) setAds(adRes.data);
    if (rRes.data) setReports(rRes.data);
    if (sRes.data) setVisitors(sRes.data.total_visitors || 0);
  }

  const mostViewed = [...animes].sort((a, b) => (b.views || 0) - (a.views || 0))[0];

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      <header className="border-b border-zinc-800 bg-zinc-950 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-black tracking-wider">
          AN <span className="text-[#D2042D]">TOONS</span> ADMIN
        </h1>
        <div className="flex items-center gap-4">
          <a href="/" className="text-xs text-zinc-400 hover:text-white">View Live Site →</a>
          <button
            onClick={async () => {
              await supabase.auth.signOut();
              if (onLogout) onLogout();
              else window.location.reload();
            }}
            className="flex items-center gap-1 text-xs bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg text-rose-400"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-4">
          {[
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            { id: 'animes', label: 'Add Anime / Movies', icon: Film },
            { id: 'episodes', label: 'Upload Episodes', icon: Tv },
            { id: 'ads', label: 'Ads & Banners', icon: Megaphone },
            { id: 'reports', label: `Broken Reports (${reports.filter((r) => !r.is_resolved).length})`, icon: AlertTriangle },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  tab === item.id ? 'bg-[#D2042D] text-white' : 'bg-zinc-900 text-zinc-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" /> {item.label}
              </button>
            );
          })}
        </div>

        {tab === 'analytics' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
              <p className="text-xs text-zinc-400">Total Website Visitors</p>
              <h2 className="text-3xl font-black text-[#D2042D] mt-1">{visitors.toLocaleString()}</h2>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
              <p className="text-xs text-zinc-400">Total Animes & Movies</p>
              <h2 className="text-3xl font-black text-white mt-1">{animes.length}</h2>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
              <p className="text-xs text-zinc-400">Most Viewed Title</p>
              <h2 className="text-lg font-bold text-white mt-2 truncate">{mostViewed?.title || 'No data yet'}</h2>
            </div>
          </div>
        )}

        {tab === 'animes' && (
          <AnimeManager
            animes={animes}
            onSaveAnime={async (anime) => {
              const { error } = await supabase.from('animes').insert(anime);
              if (error) alert(error.message);
              else loadData();
            }}
            onDeleteAnime={async (id) => {
              await supabase.from('animes').delete().eq('id', id);
              loadData();
            }}
          />
        )}

        {tab === 'episodes' && <EpisodeManager animes={animes} />}

        {tab === 'ads' && (
          <AdManager
            ads={ads}
            onSaveAd={async (ad) => {
              await supabase.from('ads').upsert(ad, { onConflict: 'placement' });
              loadData();
            }}
            onToggleAd={async (ad: any) => { await supabase.from("ads").update({ is_active: !ad.is_active }).eq("id", ad.id); loadData(); }} onDeleteAd={async (id) => {
              await supabase.from('ads').delete().eq('id', id);
              loadData();
            }}
          />
        )}

        {tab === 'reports' && (
          <div className="space-y-3">
            {reports.length === 0 && <p className="text-sm text-zinc-400">Koi broken video message nahi hai.</p>}
            {reports.map((rep) => (
              <div key={rep.id} className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-[#D2042D]">{rep.anime_title} — {rep.episode_info}</span>
                  <p className="text-sm text-white mt-1">{rep.message}</p>
                </div>
                <button
                  onClick={async () => {
                    await supabase.from('reports').update({ is_resolved: true }).eq('id', rep.id);
                    loadData();
                  }}
                  className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg ${
                    rep.is_resolved ? 'bg-emerald-500/10 text-emerald-400' : 'bg-[#D2042D] text-white'
                  }`}
                >
                  <CheckCircle className="w-3.5 h-3.5" /> {rep.is_resolved ? 'Resolved' : 'Mark Fixed'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;


