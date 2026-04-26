'use client';

import { useState } from 'react';
import { CandidateBlock } from './candidate-block';

interface WorkspaceShellProps {
  workspaceId: string;
}

export function WorkspaceShell({ workspaceId }: WorkspaceShellProps) {
  const [activeTab, setActiveTab] = useState<'runs' | 'snippets'>('runs');
  const [editorContent, setEditorContent] = useState('');

  return (
    <div className="min-h-screen p-4">
      {/* Top bar */}
      <div className="mb-4 px-2">
        <div className="flex items-center justify-between">
          <div>
            <p className="mt-1 text-neutral-400">
              Active workspace: {workspaceId}
            </p>
            <p className="text-sm text-neutral-500">
              Project context can be attached to scope edits and runs.
            </p>
          </div>
          <a
            href="/"
            className="px-3 py-1.5 text-sm text-neutral-400 hover:text-neutral-200 transition-colors"
          >
            ← Launcher
          </a>
        </div>
      </div>

      <div className="flex gap-4 h-[calc(100vh-120px)]">
        {/* Left Panel — Chat */}
        <div className="w-80 bg-neutral-900 border border-neutral-800 rounded-xl flex flex-col flex-shrink-0">
          <div className="p-4 border-b border-neutral-800">
            <h2 className="font-semibold">Chat</h2>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="text-sm text-neutral-500 mb-4">
              Start a conversation…
            </div>

            {/* Example candidate block */}
            <CandidateBlock
              code={`function greet(name: string) {\n  return \`Hello, \${name}!\`;\n}`}
              language="TypeScript"
              onOpenInEditor={() =>
                setEditorContent(
                  `function greet(name: string) {\n  return \`Hello, \${name}!\`;\n}`,
                )
              }
              onSaveSnippet={() => alert('Saving snippet…')}
            />
          </div>

          <div className="p-4 border-t border-neutral-800">
            <input
              type="text"
              placeholder="Ask ChatGPT…"
              className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-neutral-500 transition-colors"
            />
          </div>
        </div>

        {/* Center Panel — Editor */}
        <div className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl flex flex-col min-w-0">
          <div className="p-2 border-b border-neutral-800 flex items-center gap-2">
            <div className="px-3 py-1.5 bg-neutral-800 rounded-md text-sm">
              untitled.ts
            </div>
          </div>

          <div className="flex-1 p-4">
            <textarea
              className="w-full h-full bg-neutral-950 text-green-400 font-mono text-sm resize-none focus:outline-none p-4 rounded-lg"
              placeholder="// Start coding…"
              spellCheck={false}
              value={editorContent}
              onChange={(e) => setEditorContent(e.target.value)}
            />
          </div>
        </div>

        {/* Right Panel — Activity */}
        <div className="w-72 bg-neutral-900 border border-neutral-800 rounded-xl flex flex-col flex-shrink-0">
          <div className="p-4 border-b border-neutral-800">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('runs')}
                className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                  activeTab === 'runs'
                    ? 'bg-neutral-800 text-neutral-100'
                    : 'text-neutral-400 hover:text-neutral-300'
                }`}
              >
                Runs
              </button>
              <button
                onClick={() => setActiveTab('snippets')}
                className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                  activeTab === 'snippets'
                    ? 'bg-neutral-800 text-neutral-100'
                    : 'text-neutral-400 hover:text-neutral-300'
                }`}
              >
                Snippets
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'runs' ? (
              <div className="space-y-3">
                <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">npm install</span>
                    <span className="px-2 py-0.5 bg-green-500/10 text-green-400 text-xs rounded">
                      success
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500">2 minutes ago</p>
                </div>

                <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">npm test</span>
                    <span className="px-2 py-0.5 bg-red-500/10 text-red-400 text-xs rounded">
                      failed
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500">5 minutes ago</p>
                </div>

                <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">npm build</span>
                    <span className="px-2 py-0.5 bg-yellow-500/10 text-yellow-400 text-xs rounded">
                      queued
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500">Just now</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <button className="w-full px-3 py-2 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-lg text-sm transition-colors">
                  Save to Snippets
                </button>

                <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-lg">
                  <h3 className="text-sm font-medium mb-1">API Handler</h3>
                  <p className="text-xs text-neutral-500">
                    TypeScript • 2 days ago
                  </p>
                </div>

                <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-lg">
                  <h3 className="text-sm font-medium mb-1">React Hook</h3>
                  <p className="text-xs text-neutral-500">
                    JavaScript • 3 days ago
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
