import React, { Suspense } from 'react';
import WatchClientPage from './WatchClientPage';

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center">
          <div className="w-12 h-12 border-4 border-[#E11D48] border-t-transparent rounded-full animate-spin" />
          <p className="mt-4 text-zinc-400 font-medium animate-pulse">Loading Anime...</p>
        </div>
      }
    >
      <WatchClientPage />
    </Suspense>
  );
}
