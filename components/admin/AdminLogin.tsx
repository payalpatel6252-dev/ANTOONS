'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Shield, Lock, Mail, ArrowLeft, AlertCircle, Tv } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

interface AdminLoginProps {
  onSuccess: (email: string) => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (isSupabaseConfigured) {
      try {
        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authError) {
          setError(authError.message || 'Invalid email or password.');
          setLoading(false);
          return;
        }
        if (data.user) {
          onSuccess(data.user.email || email);
          setLoading(false);
          return;
        }
      } catch (err: any) {
        setError(err?.message || 'Authentication failed.');
        setLoading(false);
        return;
      }
    } else {
      // Local fallback when Supabase env vars are not yet configured
      if (email.trim() === 'admin@antoons.com' && password === 'antoons123') {
        sessionStorage.setItem('antoons_demo_admin', email.trim());
        onSuccess(email.trim());
        setLoading(false);
        return;
      }
      setError('Invalid credentials. Configure Supabase in .env.local or use demo admin@antoons.com / antoons123.');
    }

    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-zinc-900/70 border border-zinc-800 rounded-3xl p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Site</span>
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#E11D48] flex items-center justify-center text-white">
              <Tv className="w-4 h-4" />
            </div>
            <span className="font-black text-white tracking-wider text-sm">
              AN <span className="text-[#E11D48]">TOONS</span>
            </span>
          </div>
        </div>

        <div className="text-center space-y-2 pt-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E11D48]/10 border border-[#E11D48]/30 flex items-center justify-center text-[#E11D48]">
            <Shield className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-white">Admin Portal</h1>
          <p className="text-xs text-zinc-400">
            {isSupabaseConfigured
              ? 'Sign in with your Supabase Admin email & password.'
              : 'Supabase not configured yet — demo mode active (admin@antoons.com / antoons123).'}
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@antoons.com"
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#E11D48] rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-zinc-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#E11D48] rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-zinc-600 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-[#E11D48] hover:bg-[#D2042D] text-white font-bold text-sm shadow-xl shadow-rose-600/30 transition-all disabled:opacity-50"
          >
            {loading ? 'Signing In...' : 'Sign In to Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}
