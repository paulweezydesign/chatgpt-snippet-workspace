'use client';

import { useState } from 'react';
import { signIn } from '@/lib/auth-client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [magicEmail, setMagicEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState('');
  const [magicSent, setMagicSent] = useState(false);
  const [tab, setTab] = useState<'password' | 'magic'>('password');

  async function handleEmailPassword(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading('email');
    try {
      const res = await signIn.email({ email, password });
      if (res.error) {
        setError(res.error.message ?? 'Sign in failed');
      } else {
        router.push('/');
      }
    } catch {
      setError('Sign in failed');
    } finally {
      setLoading('');
    }
  }

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading('magic');
    try {
      const res = await signIn.magicLink({ email: magicEmail });
      if (res.error) {
        setError(res.error.message ?? 'Failed to send magic link');
      } else {
        setMagicSent(true);
      }
    } catch {
      setError('Failed to send magic link');
    } finally {
      setLoading('');
    }
  }

  async function handleSocial(provider: 'github' | 'google') {
    setError('');
    setLoading(provider);
    try {
      await signIn.social({ provider, callbackURL: '/' });
    } catch {
      setError(`${provider} sign in failed`);
      setLoading('');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-950 p-4">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center mb-1">Sign in</h1>
        <p className="text-sm text-neutral-500 text-center mb-6">to Snippet Workspace</p>

        {error && (
          <div className="mb-4 p-3 bg-red-900/30 border border-red-800/50 rounded-lg text-xs text-red-300">
            {error}
          </div>
        )}

        {/* Social providers */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => handleSocial('github')}
            disabled={!!loading}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 bg-neutral-900 border border-neutral-800 rounded-lg text-sm hover:bg-neutral-800 transition-colors disabled:opacity-50"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
            </svg>
            {loading === 'github' ? 'Loading…' : 'GitHub'}
          </button>
          <button
            onClick={() => handleSocial('google')}
            disabled={!!loading}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 bg-neutral-900 border border-neutral-800 rounded-lg text-sm hover:bg-neutral-800 transition-colors disabled:opacity-50"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            {loading === 'google' ? 'Loading…' : 'Google'}
          </button>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-px bg-neutral-800" />
          <span className="text-[10px] text-neutral-600 uppercase">or</span>
          <div className="flex-1 h-px bg-neutral-800" />
        </div>

        {/* Tab toggle */}
        <div className="flex mb-4 bg-neutral-900 border border-neutral-800 rounded-lg p-0.5">
          <button
            onClick={() => setTab('password')}
            className={`flex-1 py-1.5 text-xs rounded-md transition-colors ${
              tab === 'password' ? 'bg-neutral-800 text-neutral-200' : 'text-neutral-500 hover:text-neutral-300'
            }`}
          >
            Email & Password
          </button>
          <button
            onClick={() => setTab('magic')}
            className={`flex-1 py-1.5 text-xs rounded-md transition-colors ${
              tab === 'magic' ? 'bg-neutral-800 text-neutral-200' : 'text-neutral-500 hover:text-neutral-300'
            }`}
          >
            Magic Link
          </button>
        </div>

        {tab === 'password' ? (
          <form onSubmit={handleEmailPassword} className="space-y-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
              className="w-full px-3 py-2.5 bg-neutral-900 border border-neutral-800 rounded-lg text-sm focus:outline-none focus:border-neutral-600 transition-colors"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              className="w-full px-3 py-2.5 bg-neutral-900 border border-neutral-800 rounded-lg text-sm focus:outline-none focus:border-neutral-600 transition-colors"
            />
            <button
              type="submit"
              disabled={loading === 'email'}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors disabled:opacity-50"
            >
              {loading === 'email' ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        ) : magicSent ? (
          <div className="text-center py-6">
            <svg className="w-10 h-10 text-green-500 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <p className="text-sm font-medium">Check your email</p>
            <p className="text-xs text-neutral-500 mt-1">We sent a magic link to {magicEmail}</p>
            <button
              onClick={() => setMagicSent(false)}
              className="mt-4 text-xs text-blue-400 hover:text-blue-300"
            >
              Try again
            </button>
          </div>
        ) : (
          <form onSubmit={handleMagicLink} className="space-y-3">
            <input
              type="email"
              value={magicEmail}
              onChange={(e) => setMagicEmail(e.target.value)}
              placeholder="Email address"
              required
              className="w-full px-3 py-2.5 bg-neutral-900 border border-neutral-800 rounded-lg text-sm focus:outline-none focus:border-neutral-600 transition-colors"
            />
            <button
              type="submit"
              disabled={loading === 'magic'}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors disabled:opacity-50"
            >
              {loading === 'magic' ? 'Sending…' : 'Send magic link'}
            </button>
          </form>
        )}

        <p className="mt-4 text-center text-xs text-neutral-500">
          Don&apos;t have an account?{' '}
          <Link href="/auth/signup" className="text-blue-400 hover:text-blue-300">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
