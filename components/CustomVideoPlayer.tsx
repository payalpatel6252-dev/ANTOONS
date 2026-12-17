'use client';

import React, { useState, useRef } from 'react';
import { Play, Pause, RotateCcw, RotateCw, Maximize, Settings, AlertTriangle } from 'lucide-react';
import { ServerItem } from '@/lib/types';

interface CustomVideoPlayerProps {
  server: ServerItem;
  onReportBroken: () => void;
}

export function CustomVideoPlayer({ server, onReportBroken }: CustomVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);

  const isIframe =
    server.type === 'iframe' ||
    server.url.includes('embed') ||
    server.url.includes('youtube.com') ||
    server.url.includes('youtube-nocookie.com');

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) videoRef.current.play().catch(() => {});
    else videoRef.current.pause();
  };

  const skipTime = (seconds: number) => {
    if (!videoRef.current) return;
    const next = Math.max(0, Math.min(videoRef.current.duration || Infinity, videoRef.current.currentTime + seconds));
    videoRef.current.currentTime = next;
    setCurrentTime(next);
  };

  const changeSpeed = (spd: number) => {
    setPlaybackSpeed(spd);
    if (videoRef.current) videoRef.current.playbackRate = spd;
    setShowSpeedMenu(false);
  };

  return (
    <div className="flex flex-col gap-3">
      <div ref={containerRef} className="relative w-full aspect-video bg-zinc-950 rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl group">
        {isIframe ? (
          <iframe src={server.url} title={server.name} className="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        ) : (
          <div className="relative w-full h-full flex items-center justify-center">
            <video
              ref={videoRef}
              src={server.url}
              className="w-full h-full object-contain"
              onTimeUpdate={() => { if (videoRef.current) setCurrentTime(videoRef.current.currentTime); }}
              onLoadedMetadata={() => { if (videoRef.current) setDuration(videoRef.current.duration); }}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onClick={togglePlay}
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-2">
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={e => { if (videoRef.current) videoRef.current.currentTime = Number(e.target.value); }}
                className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-[#E11D48]"
              />
              <div className="flex items-center justify-between text-white">
                <div className="flex items-center gap-3">
                  <button onClick={togglePlay} className="hover:text-[#E11D48]">
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
                  </button>
                  <button onClick={() => { if (videoRef.current) videoRef.current.currentTime -= 10; }} className="hover:text-[#E11D48]" title="Skip -10s"><RotateCcw className="w-4 h-4" /></button>
                  <button onClick={() => { if (videoRef.current) videoRef.current.currentTime += 10; }} className="hover:text-[#E11D48]" title="Skip +10s"><RotateCw className="w-4 h-4" /></button>
                  <span className="text-xs text-zinc-300">
                    {Math.floor(currentTime / 60)}:{Math.floor(currentTime % 60).toString().padStart(2, '0')} / {Math.floor(duration / 60)}:{Math.floor(duration % 60).toString().padStart(2, '0')}
                  </span>
                </div>
                <div className="flex items-center gap-3 relative">
                  <div className="relative">
                    <button onClick={() => setShowSpeedMenu(!showSpeedMenu)} className="flex items-center gap-1 px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 text-xs font-bold">
                      <Settings className="w-3.5 h-3.5" /><span>{playbackSpeed}x</span>
                    </button>
                    {showSpeedMenu && (
                      <div className="absolute right-0 bottom-full mb-2 w-28 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl overflow-hidden py-1 z-20">
                        {[1, 1.25, 1.5, 1.75, 2].map(spd => (
                          <button key={spd} onClick={() => { setPlaybackSpeed(spd); if (videoRef.current) videoRef.current.playbackRate = spd; setShowSpeedMenu(false); }} className={`w-full text-left px-3 py-1.5 text-xs font-semibold hover:bg-zinc-800 ${playbackSpeed === spd ? 'text-[#E11D48]' : 'text-zinc-300'}`}>
                            {spd}x
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <button onClick={() => { if (containerRef.current) document.fullscreenElement ? document.exitFullscreen() : containerRef.current.requestFullscreen(); }} className="hover:text-[#E11D48]">
                    <Maximize className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-zinc-900/60 border border-zinc-800">
        <div className="text-xs text-zinc-400 font-medium">
          Server: <span className="text-white font-bold">{server.name}</span> ({server.quality} • {server.language})
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isIframe && (
            <>
              <button
                onClick={() => skipTime(-10)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-bold transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#E11D48]" />
                <span>-10s</span>
              </button>
              <button
                onClick={() => skipTime(10)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-bold transition-colors"
              >
                <span>+10s</span>
                <RotateCw className="w-3.5 h-3.5 text-[#E11D48]" />
              </button>
              <div className="flex items-center gap-1 bg-zinc-950 border border-zinc-800 rounded-xl p-1">
                {[1, 1.25, 1.5, 1.75, 2].map((spd) => (
                  <button
                    key={spd}
                    onClick={() => changeSpeed(spd)}
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-colors ${
                      playbackSpeed === spd ? 'bg-[#E11D48] text-white' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </>
          )}
          <button
            onClick={onReportBroken}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-950 hover:bg-rose-950/60 border border-zinc-800 hover:border-rose-800 text-zinc-400 hover:text-rose-400 text-xs font-semibold transition-all"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Report Broken Video</span>
          </button>
        </div>
      </div>
    </div>
  );
}
