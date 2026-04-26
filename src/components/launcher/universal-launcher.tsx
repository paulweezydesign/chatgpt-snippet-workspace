'use client';

import Link from 'next/link';

export function UniversalLauncher() {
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
              <svg
                className="w-10 h-10 text-neutral-400 group-hover:text-neutral-300 transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2">New Chat</h2>
            <p className="text-neutral-400 text-sm">
              Start a conversation with ChatGPT
            </p>
          </div>
        </Link>

        <Link href="/snippets">
          <div className="group p-8 bg-neutral-900 border border-neutral-800 rounded-2xl hover:border-neutral-600 hover:bg-neutral-800 transition-all cursor-pointer h-full">
            <div className="mb-4">
              <svg
                className="w-10 h-10 text-neutral-400 group-hover:text-neutral-300 transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2">Open Snippet</h2>
            <p className="text-neutral-400 text-sm">
              Browse and edit saved snippets
            </p>
          </div>
        </Link>

        <button
          type="button"
          className="group p-8 bg-neutral-900 border border-neutral-800 rounded-2xl hover:border-neutral-600 hover:bg-neutral-800 transition-all cursor-pointer h-full text-left"
        >
          <div className="mb-4">
            <svg
              className="w-10 h-10 text-neutral-400 group-hover:text-neutral-300 transition-colors"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
              />
            </svg>
          </div>
          <span className="block text-xl font-semibold mb-2">Attach Project</span>
          <span className="block text-neutral-400 text-sm">
            Connect a real codebase so edits, runs, and snapshots stay in context.
          </span>
        </button>

        <button
          type="button"
          className="group p-8 bg-neutral-900 border border-neutral-800 rounded-2xl hover:border-neutral-600 hover:bg-neutral-800 transition-all cursor-pointer h-full text-left"
        >
          <div className="mb-4">
            <svg
              className="w-10 h-10 text-neutral-400 group-hover:text-neutral-300 transition-colors"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <span className="block text-xl font-semibold mb-2">Recent Workspaces</span>
          <span className="block text-neutral-400 text-sm">
            Resume where you left off
          </span>
        </button>
      </div>
    </div>
  );
}
