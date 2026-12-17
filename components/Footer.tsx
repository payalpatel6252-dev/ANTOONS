'use client';

import React from 'react';
import Link from 'next/link';
import { Tv } from 'lucide-react';

export function Footer() {
  return (
    <footer className="w-full bg-zinc-950 border-t border-zinc-900 mt-20 text-zinc-400 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#E11D48] flex items-center justify-center text-white font-black">
            <Tv className="w-4 h-4" />
          </div>
          <span className="text-xl font-black text-white tracking-wider">
            AN <span className="text-[#E11D48]">TOONS</span>
          </span>
        </div>

        <p className="text-xs text-center text-zinc-500">
          © {new Date().getFullYear()} AN TOONS. Ultra-fast secure anime streaming. All anime titles and posters belong to their respective copyright holders.
        </p>

        <div className="flex items-center gap-6 text-xs font-medium">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <Link href="/admin" className="hover:text-[#E11D48] transition-colors">Admin Portal</Link>
        </div>
      </div>
    </footer>
  );
}
