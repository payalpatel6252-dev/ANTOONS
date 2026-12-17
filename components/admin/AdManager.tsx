'use client';

import React, { useState } from 'react';
import { Megaphone, Plus, Trash2, Power, Image as ImageIcon, Code2 } from 'lucide-react';

interface AdManagerProps {
  ads: any[];
  onSaveAd: (ad: any) => Promise<void>;
  onToggleAd: (ad: any) => Promise<void>;
  onDeleteAd: (id: string) => Promise<void>;
}

const PLACEMENTS = [
  { value: 'header_banner', label: 'Header Banner (Top)' },
  { value: 'below_player', label: 'Below Video Player' },
  { value: 'sidebar', label: 'Sidebar Banner' },
  { value: 'between_sections', label: 'Between Homepage Sections' },
  { value: 'popup_script', label: 'Popup / Global Ad Script' },
];

export function AdManager({ ads, onSaveAd, onToggleAd, onDeleteAd }: AdManagerProps) {
  const [placement, setPlacement] = useState('header_banner');
  const [type, setType] = useState<'image' | 'script'>('image');
  const [imageUrl, setImageUrl] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const finalCode =
        type === 'image'
          ? `<a href="${targetUrl || '#'}" target="_blank" rel="noopener noreferrer"><img src="${imageUrl}" alt="Ad Banner" style="width:100%;max-height:140px;object-fit:cover;border-radius:8px;" /></a>`
          : codeSnippet;

      await onSaveAd({
        placement,
        ad_code: finalCode,
        is_active: true,
      });

      setImageUrl('');
      setTargetUrl('');
      setCodeSnippet('');
      alert('Ad / Banner Successfully Saved!');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-[#D2042D]" /> Multi-Placement Ad & External Banner Manager
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Ad Placement</label>
            <select
              value={placement}
              onChange={(e) => setPlacement(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
            >
              {PLACEMENTS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Ad Format</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setType('image')}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium flex items-center justify-center gap-2 border ${
                  type === 'image' ? 'bg-[#D2042D] border-[#D2042D] text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                }`}
              >
                <ImageIcon className="w-4 h-4" /> Image Banner
              </button>
              <button
                type="button"
                onClick={() => setType('script')}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium flex items-center justify-center gap-2 border ${
                  type === 'script' ? 'bg-[#D2042D] border-[#D2042D] text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                }`}
              >
                <Code2 className="w-4 h-4" /> HTML / JS Script
              </button>
            </div>
          </div>
        </div>

        {type === 'image' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="url"
              required
              placeholder="External Banner Image URL (https://...)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
            />
            <input
              type="url"
              placeholder="Click Redirect Link (Optional)"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
            />
          </div>
        ) : (
          <textarea
            required
            rows={4}
            placeholder="Paste Adsterra, Monetag, AdSense HTML/JS code here..."
            value={codeSnippet}
            onChange={(e) => setCodeSnippet(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white font-mono"
          />
        )}

        <button
          type="submit"
          disabled={saving}
          className="bg-[#D2042D] hover:bg-rose-700 text-white px-5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Ad Placement'}
        </button>
      </form>

      <div className="space-y-3">
        {ads?.map((ad) => (
          <div key={ad.id} className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase px-2 py-1 rounded bg-zinc-800 text-[#D2042D]">{ad.placement}</span>
              <p className="text-xs text-zinc-400 mt-1 truncate max-w-md">{ad.ad_code}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleAd(ad)}
                className={`p-2 rounded-lg border ${ad.is_active ? 'border-emerald-500/40 text-emerald-400' : 'border-zinc-700 text-zinc-500'}`}
                title="Toggle ON/OFF"
              >
                <Power className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteAd(ad.id)}
                className="p-2 rounded-lg border border-rose-500/40 text-rose-400 hover:bg-rose-500/10"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
export default AdManager;
