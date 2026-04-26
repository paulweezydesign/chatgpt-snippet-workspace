'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function NewWorkspacePage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function createWorkspace() {
      try {
        const response = await fetch('/api/workspaces', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'Untitled Workspace' }),
        });

        if (!response.ok) throw new Error('Failed to create workspace');

        const data = await response.json();
        router.push(`/workspace/${data.id}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      }
    }

    createWorkspace();
  }, [router]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="mb-4">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-400" />
        </div>
        <p className="text-neutral-400">Creating workspace…</p>
      </div>
    </div>
  );
}
