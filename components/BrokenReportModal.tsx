'use client';

import React, { useState } from 'react';
import { AlertTriangle, Send, CheckCircle2, X } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { Episode, ServerItem } from '@/lib/types';

interface BrokenReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  animeId: string;
  animeTitle: string;
  episode: Episode;
  currentServer: ServerItem;
}

export function BrokenReportModal({
  isOpen,
  onClose,
  animeId,
  animeTitle,
  episode,
  currentServer,
}: BrokenReportModalProps) {
  const [issueType, setIssueType] = useState('Video not playing / Buffering');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    const reportPayload = {
      anime_id: animeId,
      anime_title: animeTitle,
      season_number: episode.season_number,
      episode_number: episode.episode_number,
      server_name: currentServer.name,
      issue_type: issueType,
      details: details || 'No additional details provided.',
      status: 'unresolved',
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured) {
      try {
        await supabase.from('reports').insert([reportPayload]);
      } catch (err) {
        console.warn('Supabase report insert error:', err);
      }
    }

    // Also store in local storage for fallback view in admin
    try {
      const existing = JSON.parse(localStorage.getItem('antoons_local_reports') || '[]');
      localStorage.setItem(
        'antoons_local_reports',
        JSON.stringify([{ id: `rep-${Date.now()}`, ...reportPayload }, ...existing])
      );
    } catch (e) {}

    setSubmitting(false);
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      onClose();
    }, 2000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white p-2 rounded-full bg-zinc-800/60"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Report Broken Video</h3>
            <p className="text-xs text-zinc-400">
              {animeTitle} - S{episode.season_number} E{episode.episode_number} ({currentServer.name})
            </p>
          </div>
        </div>

        {success ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
            <h4 className="text-base font-bold text-white">Report Submitted Successfully!</h4>
            <p className="text-xs text-zinc-400">Admin has been notified to fix or replace this server.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Issue Type
              </label>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-[#E11D48]"
              >
                <option value="Video not playing / Buffering">Video not playing / Buffering</option>
                <option value="Wrong Episode / Mismatched Video">Wrong Episode / Mismatched Video</option>
                <option value="Audio out of sync or Missing Dub">Audio out of sync or Missing Dub</option>
                <option value="Server 404 / Error 503">Server 404 / Error 503</option>
                <option value="Other Issue">Other Issue</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Additional Details (Optional)
              </label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Describe what's wrong with the video..."
                rows={3}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm text-zinc-200 focus:outline-none focus:border-[#E11D48]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-zinc-800 text-zinc-300 font-semibold text-xs hover:bg-zinc-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E11D48] hover:bg-[#be123c] text-white font-bold text-xs shadow-lg shadow-rose-600/30 transition-all disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? 'Sending...' : 'Submit Report'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
