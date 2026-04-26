'use client';

import { useSession, signOut } from '@/lib/auth-client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function UserMenu() {
  const { data: session } = useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  if (!session?.user) return null;

  const initials = (session.user.name || session.user.email || '?')
    .split(' ')
    .map((s: string) => s[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-medium hover:bg-blue-700 transition-colors"
        title={session.user.email}
      >
        {session.user.image ? (
          <img src={session.user.image} alt="" className="w-8 h-8 rounded-full" />
        ) : (
          initials
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-10 z-50 w-56 bg-neutral-900 border border-neutral-800 rounded-lg shadow-xl py-1">
            <div className="px-3 py-2 border-b border-neutral-800">
              <p className="text-xs font-medium truncate">{session.user.name}</p>
              <p className="text-[10px] text-neutral-500 truncate">{session.user.email}</p>
            </div>
            <button
              onClick={async () => {
                await signOut();
                router.push('/auth/signin');
              }}
              className="w-full text-left px-3 py-2 text-xs text-red-400 hover:bg-neutral-800 transition-colors"
            >
              Sign out
            </button>
          </div>
        </>
      )}
    </div>
  );
}
