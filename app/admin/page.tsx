'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { Lock } from 'lucide-react';

export default function AdminPage() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) setError(err.message);
    else setSession(data.session);
  }

  if (loading) {
    return <div className="min-h-screen bg-[#09090b] text-white flex items-center justify-center">Loading Admin...</div>;
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="w-full max-w-md bg-zinc-900 border border-zinc-800 p-8 rounded-2xl space-y-5">
          <div className="text-center space-y-1">
            <Lock className="w-10 h-10 text-[#D2042D] mx-auto" />
            <h1 className="text-2xl font-black text-white">AN TOONS <span className="text-[#D2042D]">ADMIN</span></h1>
            <p className="text-xs text-zinc-400">Sirf Admin Email & Password se login karein</p>
          </div>
          {error && <p className="text-xs text-rose-400 bg-rose-500/10 p-3 rounded-lg">{error}</p>}
          <input
            type="email"
            required
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white"
          />
          <input
            type="password"
            required
            placeholder="Admin Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white"
          />
          <button type="submit" className="w-full bg-[#D2042D] hover:bg-rose-700 text-white font-bold py-3 rounded-lg">
            Login to Admin Panel
          </button>
        </form>
      </div>
    );
  }

  return <AdminDashboard onLogout={() => setSession(null)} />;
}
