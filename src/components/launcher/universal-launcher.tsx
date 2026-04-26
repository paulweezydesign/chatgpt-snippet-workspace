'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Workspace {
  id: string;
  name: string;
  projectLabel: string | null;
  projectRootPath: string | null;
  createdAt: string;
}

function timeAgo(dateStr: string) {
  const seconds = Math.floor(
    (Date.now() - new Date(dateStr).getTime()) / 1000,
  );
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function UniversalLauncher() {
  const router = useRouter();
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [projectLabel, setProjectLabel] = useState('');
  const [projectRootPath, setProjectRootPath] = useState('');
  const [creating, setCreating] = useState(false);

  const [showRecent, setShowRecent] = useState(false);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(false);

  useEffect(() => {
    if (showRecent && workspaces.length === 0) {
      setLoadingRecent(true);
      fetch('/api/workspaces')
        .then((r) => r.json())
        .then((data) => setWorkspaces(data))
        .catch(() => {})
        .finally(() => setLoadingRecent(false));
    }
  }, [showRecent]);

  async function handleCreateProject() {
    if (!projectLabel.trim()) return;
    setCreating(true);
    try {
      const res = await fetch('/api/workspaces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: projectLabel.trim(),
          projectContext: {
            label: projectLabel.trim(),
            rootPath: projectRootPath.trim() || '/project',
          },
        }),
      });
      if (!res.ok) throw new Error('Failed');
      const ws = await res.json();
      router.push(`/workspace/${ws.id}`);
    } catch {
      alert('Failed to create project workspace');
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="w-full max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-2">Snippet Workspace</h1>
        <p className="text-neutral-400 text-sm">
          Generate, refine, run, and save — one continuous loop.
        </p>
      </div>

      <div className="mb-8">
        <div className="relative">
          <input
            type="text"
            placeholder="Search or jump to..."
            className="w-full px-4 py-3 bg-neutral-900 border border-neutral-800 rounded-lg text-sm focus:outline-none focus:border-neutral-600 transition-colors"
            readOnly
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500 text-xs">
            ⌘K
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Link href="/workspace/new">
          <div className="group p-8 bg-neutral-900 border border-neutral-800 rounded-2xl hover:border-neutral-600 hover:bg-neutral-800 transition-all cursor-pointer h-full">
            <div className="mb-4">
              <svg className="w-10 h-10 text-neutral-400 group-hover:text-neutral-300 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2">New Chat</h2>
            <p className="text-neutral-400 text-sm">Start a conversation with ChatGPT</p>
          </div>
        </Link>

        <Link href="/snippets">
          <div className="group p-8 bg-neutral-900 border border-neutral-800 rounded-2xl hover:border-neutral-600 hover:bg-neutral-800 transition-all cursor-pointer h-full">
            <div className="mb-4">
              <svg className="w-10 h-10 text-neutral-400 group-hover:text-neutral-300 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2">Open Snippet</h2>
            <p className="text-neutral-400 text-sm">Browse and edit saved snippets</p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setShowProjectModal(true)}
          className="group p-8 bg-neutral-900 border border-neutral-800 rounded-2xl hover:border-neutral-600 hover:bg-neutral-800 transition-all cursor-pointer h-full text-left"
        >
          <div className="mb-4">
            <svg className="w-10 h-10 text-neutral-400 group-hover:text-neutral-300 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
          </div>
          <span className="block text-xl font-semibold mb-2">Attach Project</span>
          <span className="block text-neutral-400 text-sm">
            Connect a real codebase so edits, runs, and snapshots stay in context.
          </span>
        </button>

        <button
          type="button"
          onClick={() => setShowRecent(!showRecent)}
          className="group p-8 bg-neutral-900 border border-neutral-800 rounded-2xl hover:border-neutral-600 hover:bg-neutral-800 transition-all cursor-pointer h-full text-left"
        >
          <div className="mb-4">
            <svg className="w-10 h-10 text-neutral-400 group-hover:text-neutral-300 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <span className="block text-xl font-semibold mb-2">Recent Workspaces</span>
          <span className="block text-neutral-400 text-sm">Resume where you left off</span>
        </button>
      </div>

      {/* Recent Workspaces List */}
      {showRecent && (
        <div className="mt-4 bg-neutral-900 border border-neutral-800 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-neutral-300 mb-3">Recent Workspaces</h3>
          {loadingRecent ? (
            <p className="text-sm text-neutral-500">Loading…</p>
          ) : workspaces.length === 0 ? (
            <p className="text-sm text-neutral-500">No workspaces yet. Create one above.</p>
          ) : (
            <div className="space-y-2">
              {workspaces.map((ws) => (
                <Link
                  key={ws.id}
                  href={`/workspace/${ws.id}`}
                  className="flex items-center justify-between p-3 bg-neutral-950 border border-neutral-800 rounded-lg hover:border-neutral-600 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium">{ws.name}</p>
                    {ws.projectLabel && (
                      <p className="text-xs text-neutral-500 mt-0.5">
                        📁 {ws.projectLabel}
                      </p>
                    )}
                  </div>
                  <span className="text-xs text-neutral-500">
                    {timeAgo(ws.createdAt)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Attach Project Modal */}
      {showProjectModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
          onClick={() => setShowProjectModal(false)}
        >
          <div
            className="bg-neutral-900 border border-neutral-700 rounded-2xl p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold mb-4">Attach Project</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-neutral-400 mb-1">Project Name</label>
                <input
                  type="text"
                  value={projectLabel}
                  onChange={(e) => setProjectLabel(e.target.value)}
                  placeholder="my-project"
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-neutral-500"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm text-neutral-400 mb-1">Root Path</label>
                <input
                  type="text"
                  value={projectRootPath}
                  onChange={(e) => setProjectRootPath(e.target.value)}
                  placeholder="/Users/you/code/my-project"
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-neutral-500"
                />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button
                  onClick={() => setShowProjectModal(false)}
                  className="px-4 py-2 text-sm text-neutral-400 hover:text-neutral-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateProject}
                  disabled={!projectLabel.trim() || creating}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm rounded-lg transition-colors"
                >
                  {creating ? 'Creating…' : 'Create Workspace'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
