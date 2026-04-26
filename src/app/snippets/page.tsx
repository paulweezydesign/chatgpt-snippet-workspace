'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Snippet {
  id: string;
  title: string;
  language: string;
  currentCode: string;
  tags: string;
  summary: string;
  workspaceId: string;
  createdAt: string;
  updatedAt: string;
}

export default function SnippetsPage() {
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/snippets')
      .then((res) => res.json())
      .then((data) => {
        setSnippets(data);
      })
      .catch((err) => {
        console.error('Failed to fetch snippets:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Saved Snippets</h1>
            <input
              type="text"
              placeholder="Search snippets…"
              className="w-full max-w-md px-4 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-sm focus:outline-none focus:border-neutral-600 transition-colors"
            />
          </div>
          <Link
            href="/"
            className="px-3 py-1.5 text-sm text-neutral-400 hover:text-neutral-200 transition-colors"
          >
            ← Launcher
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-24">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-400" />
            <p className="mt-4 text-neutral-500 text-sm">Loading snippets…</p>
          </div>
        ) : snippets.length === 0 ? (
          <div className="text-center py-24">
            <svg
              className="w-16 h-16 text-neutral-700 mx-auto mb-4"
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
            <h2 className="text-xl font-semibold mb-2 text-neutral-400">
              No snippets yet
            </h2>
            <p className="text-neutral-500">
              Save code from your workspace to build your library.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {snippets.map((snippet) => (
              <div
                key={snippet.id}
                className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl hover:border-neutral-600 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold">{snippet.title}</h3>
                  <span className="px-2 py-0.5 bg-neutral-800 text-neutral-400 text-xs rounded">
                    {snippet.language}
                  </span>
                </div>
                {snippet.summary && (
                  <p className="text-xs text-neutral-400 mb-2">{snippet.summary}</p>
                )}
                <pre className="bg-neutral-950 p-3 rounded-lg overflow-hidden mb-2">
                  <code className="text-xs text-neutral-400 font-mono">
                    {snippet.currentCode.split('\n').slice(0, 3).join('\n')}
                  </code>
                </pre>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-neutral-500">
                    {new Date(snippet.createdAt).toLocaleDateString()}
                  </p>
                  {snippet.tags && (
                    <div className="flex gap-1">
                      {snippet.tags.split(',').filter(Boolean).map((tag) => (
                        <span
                          key={tag}
                          className="px-1.5 py-0.5 bg-neutral-800 text-neutral-500 text-[10px] rounded"
                        >
                          {tag.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
