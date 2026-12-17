'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Flame, Sparkles, Tv, Shield, Menu, X, Mic } from 'lucide-react';
import { VisitorCounter } from './VisitorCounter';
import { LiveSearchBar } from './LiveSearchBar';

export function Navbar() {
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#09090b]/95 backdrop-blur-md border-b border-zinc-900">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenu(!mobileMenu)}
            className="md:hidden p-2 rounded-xl bg-zinc-900 text-zinc-300 hover:text-white"
            aria-label="Toggle Menu"
          >
            {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#E11D48] to-[#D2042D] flex items-center justify-center shadow-lg shadow-rose-600/30 group-hover:scale-105 transition-transform">
              <Tv className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black text-white tracking-wider">
                AN <span className="text-[#E11D48]">TOONS</span>
              </span>
              <span className="block text-[9px] uppercase tracking-widest text-zinc-400 font-semibold -mt-1">
                Anime Hub
              </span>
            </div>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-zinc-300">
          <Link href="/" className="hover:text-[#E11D48] transition-colors">
            Home
          </Link>
          <Link href="/#latest" className="hover:text-[#E11D48] transition-colors flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#E11D48]" /> Latest Episodes
          </Link>
          <Link href="/#trending" className="hover:text-[#E11D48] transition-colors flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-amber-500" /> Trending
          </Link>
          <Link href="/#hindi" className="hover:text-[#E11D48] transition-colors flex items-center gap-1.5">
            <Mic className="w-3.5 h-3.5 text-rose-400" /> Hindi Dub
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <LiveSearchBar />
          <div className="hidden lg:block">
            <VisitorCounter />
          </div>
          <Link
            href="/admin"
            className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-[#E11D48] transition-colors"
            title="Admin Dashboard"
          >
            <Shield className="w-4 h-4 text-[#E11D48]" />
          </Link>
        </div>
      </div>

      {mobileMenu && (
        <div className="md:hidden border-t border-zinc-900 bg-[#09090b] px-4 py-4 space-y-2">
          <Link href="/" onClick={() => setMobileMenu(false)} className="block px-3 py-2 rounded-xl text-sm font-semibold text-zinc-200 hover:bg-zinc-900">
            Home
          </Link>
          <Link href="/#latest" onClick={() => setMobileMenu(false)} className="block px-3 py-2 rounded-xl text-sm font-semibold text-zinc-200 hover:bg-zinc-900">
            Latest Episodes
          </Link>
          <Link href="/#trending" onClick={() => setMobileMenu(false)} className="block px-3 py-2 rounded-xl text-sm font-semibold text-zinc-200 hover:bg-zinc-900">
            Trending
          </Link>
          <Link href="/#hindi" onClick={() => setMobileMenu(false)} className="block px-3 py-2 rounded-xl text-sm font-semibold text-zinc-200 hover:bg-zinc-900">
            Hindi Dub
          </Link>
        </div>
      )}
    </header>
  );
}

