import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Dashboard — AN TOONS',
  description: 'Secure admin control panel for AN TOONS anime streaming platform.',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#09090b] text-zinc-100">{children}</div>;
}

