'use client';

import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw, Trash2, Wrench } from 'lucide-react';
import { BrokenReport } from '@/lib/types';

interface ReportsManagerProps {
  reports: BrokenReport[];
  onToggleStatus: (report: BrokenReport) => Promise<void>;
  onDeleteReport: (id: string) => Promise<void>;
  onJumpToAnimeEpisodes: (animeId: string) => void;
}

export function ReportsManager({
  reports,
  onToggleStatus,
  onDeleteReport,
  onJumpToAnimeEpisodes,
}: ReportsManagerProps) {
  const [filter, setFilter] = useState<'all' | 'unresolved' | 'resolved'>('all');

  const filtered = reports.filter((r) => (filter === 'all' ? true : r.status === filter));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white">Broken Link Messages</h2>
          <p className="text-sm text-zinc-400">Review broken episode reports from users and mark them as resolved.</p>
        </div>

        <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 rounded-xl p-1">
          {(['all', 'unresolved', 'resolved'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors ${
                filter === tab ? 'bg-[#E11D48] text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((rep) => (
          <div
            key={rep.id}
            className={`border rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
              rep.status === 'unresolved'
                ? 'bg-rose-950/15 border-rose-900/50'
                : 'bg-zinc-900/40 border-zinc-800'
            }`}
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                {rep.status === 'unresolved' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E11D48] text-white text-[10px] font-bold uppercase">
                    <AlertTriangle className="w-3 h-3" /> Unresolved
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950 border border-emerald-700 text-emerald-400 text-[10px] font-bold uppercase">
                    <CheckCircle2 className="w-3 h-3" /> Resolved
                  </span>
                )}
                <span className="font-bold text-white text-sm">{rep.anime_title}</span>
                <span className="text-xs text-zinc-400 font-semibold">
                  • S{rep.season_number} E{rep.episode_number} ({rep.server_name})
                </span>
              </div>
              <div className="text-xs font-semibold text-amber-400">{rep.issue_type}</div>
              <p className="text-xs text-zinc-300 leading-relaxed">{rep.details}</p>
              <div className="text-[10px] text-zinc-500">
                Reported: {new Date(rep.created_at).toLocaleString()}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
              <button
                onClick={() => onJumpToAnimeEpisodes(rep.anime_id)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold text-zinc-200 transition-colors"
              >
                <Wrench className="w-3.5 h-3.5 text-[#E11D48]" />
                <span>Fix Episode</span>
              </button>

              <button
                onClick={() => onToggleStatus(rep)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  rep.status === 'unresolved'
                    ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-500 text-white'
                    : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-300'
                }`}
              >
                {rep.status === 'unresolved' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mark Resolved</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reopen</span>
                  </>
                )}
              </button>

              <button
                onClick={() => onDeleteReport(rep.id)}
                className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-rose-400 hover:border-rose-800 transition-colors"
                title="Delete Report"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="p-10 text-center text-sm text-zinc-500 bg-zinc-900/30 border border-zinc-800 border-dashed rounded-2xl">
            No {filter === 'all' ? '' : filter} broken link reports found.
          </div>
        )}
      </div>
    </div>
  );
}
