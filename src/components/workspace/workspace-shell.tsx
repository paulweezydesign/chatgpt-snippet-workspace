'use client';

import { useEffect, useState, useRef } from 'react';
import { CandidateBlock } from './candidate-block';

interface WorkspaceShellProps {
  workspaceId: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  codeBlocks?: { code: string; language: string }[];
}

interface SavedSnippet {
  id: string;
  title: string;
  language: string;
  currentCode: string;
  createdAt: string;
}

interface RunEntry {
  id: string;
  command: string;
  status: string;
  stdout: string;
  stderr: string;
  createdAt: string;
}

interface WorkspaceData {
  id: string;
  name: string;
  projectLabel: string | null;
  projectRootPath: string | null;
}

function extractCodeBlocks(text: string): { code: string; language: string }[] {
  const blocks: { code: string; language: string }[] = [];
  const regex = /```(\w*)\n([\s\S]*?)```/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    blocks.push({ language: match[1] || 'plaintext', code: match[2].trim() });
  }
  return blocks;
}

function stripCodeBlocks(text: string): string {
  return text.replace(/```\w*\n[\s\S]*?```/g, '').trim();
}

function timeAgo(dateStr: string) {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function WorkspaceShell({ workspaceId }: WorkspaceShellProps) {
  const [activeTab, setActiveTab] = useState<'runs' | 'snippets'>('runs');
  const [editorContent, setEditorContent] = useState('');
  const [editorFilename, setEditorFilename] = useState('untitled.ts');
  const [editorLanguage, setEditorLanguage] = useState('typescript');

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [sending, setSending] = useState(false);

  const [snippets, setSnippets] = useState<SavedSnippet[]>([]);
  const [runs, setRuns] = useState<RunEntry[]>([]);
  const [workspace, setWorkspace] = useState<WorkspaceData | null>(null);

  const [savingSnippet, setSavingSnippet] = useState(false);
  const [snippetModal, setSnippetModal] = useState<{
    code: string;
    language: string;
  } | null>(null);
  const [snippetTitle, setSnippetTitle] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load workspace data, snippets, and runs
  useEffect(() => {
    fetch(`/api/workspaces/${workspaceId}`)
      .then((r) => r.json())
      .then((data) => { if (data.id) setWorkspace(data); })
      .catch(() => {});

    fetch(`/api/workspaces/${workspaceId}/artifacts?type=snippet`)
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setSnippets(data); })
      .catch(() => {});

    // Check for ?snippet= query param to auto-load a snippet
    const params = new URLSearchParams(window.location.search);
    const snippetId = params.get('snippet');
    if (snippetId) {
      fetch(`/api/artifacts/${snippetId}`)
        .then((r) => r.json())
        .then((data) => {
          if (data?.currentCode) {
            setEditorContent(data.currentCode);
            setEditorLanguage(data.language || 'typescript');
            const ext = data.language === 'javascript' ? 'js' : data.language === 'python' ? 'py' : 'ts';
            setEditorFilename(`${data.title || 'snippet'}.${ext}`);
          }
        })
        .catch(() => {});
    }
  }, [workspaceId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSendMessage() {
    const text = chatInput.trim();
    if (!text || sending) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setSending(true);

    // Simulate an AI response with code generation
    setTimeout(() => {
      const response = generateResponse(text);
      const codeBlocks = extractCodeBlocks(response);
      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response,
        codeBlocks,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setSending(false);
    }, 800 + Math.random() * 1200);
  }

  function generateResponse(prompt: string): string {
    const lower = prompt.toLowerCase();
    if (lower.includes('hello') || lower.includes('hi')) {
      return 'Hello! I\'m ready to help you code. What would you like to build?';
    }
    if (lower.includes('fetch') || lower.includes('api') || lower.includes('http')) {
      return `Here's a fetch helper:\n\n\`\`\`typescript\nasync function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {\n  const response = await fetch(url, {\n    headers: { 'Content-Type': 'application/json' },\n    ...options,\n  });\n  if (!response.ok) {\n    throw new Error(\`HTTP \${response.status}: \${response.statusText}\`);\n  }\n  return response.json();\n}\n\`\`\`\n\nYou can use **Open in Editor** to start working with it, or **Save to Snippets** to keep it for later.`;
    }
    if (lower.includes('sort') || lower.includes('array')) {
      return `Here's a typed sort utility:\n\n\`\`\`typescript\nfunction sortBy<T>(arr: T[], key: keyof T, order: 'asc' | 'desc' = 'asc'): T[] {\n  return [...arr].sort((a, b) => {\n    const valA = a[key], valB = b[key];\n    if (valA < valB) return order === 'asc' ? -1 : 1;\n    if (valA > valB) return order === 'asc' ? 1 : -1;\n    return 0;\n  });\n}\n\`\`\`\n\nThis creates a new sorted array without mutating the original.`;
    }
    if (lower.includes('react') || lower.includes('hook') || lower.includes('component')) {
      return `Here's a custom React hook:\n\n\`\`\`typescript\nimport { useState, useEffect } from 'react';\n\nfunction useLocalStorage<T>(key: string, initial: T) {\n  const [value, setValue] = useState<T>(() => {\n    if (typeof window === 'undefined') return initial;\n    const stored = localStorage.getItem(key);\n    return stored ? JSON.parse(stored) : initial;\n  });\n\n  useEffect(() => {\n    localStorage.setItem(key, JSON.stringify(value));\n  }, [key, value]);\n\n  return [value, setValue] as const;\n}\n\`\`\`\n\nUse it just like \`useState\` but with persistence.`;
    }
    if (lower.includes('test') || lower.includes('vitest') || lower.includes('jest')) {
      return `Here's a test template:\n\n\`\`\`typescript\nimport { describe, expect, it } from 'vitest';\n\ndescribe('myFunction', () => {\n  it('should return expected result', () => {\n    const result = myFunction('input');\n    expect(result).toBe('expected');\n  });\n\n  it('should handle edge cases', () => {\n    expect(() => myFunction('')).toThrow();\n  });\n});\n\`\`\`\n\nUpdate the function name and assertions for your use case.`;
    }
    // Default: generate a generic helper
    return `Here's something based on your request:\n\n\`\`\`typescript\n// ${prompt}\nfunction helper(input: string): string {\n  // TODO: implement your logic here\n  return input.trim().toLowerCase();\n}\n\nexport default helper;\n\`\`\`\n\nClick **Open in Editor** to customize this, or **Save to Snippets** to keep it.`;
  }

  function handleSaveSnippet(code: string, language: string) {
    setSnippetTitle(`snippet-${snippets.length + 1}`);
    setSnippetModal({ code, language });
  }

  async function confirmSaveSnippet() {
    if (!snippetModal || !snippetTitle.trim()) return;
    setSavingSnippet(true);
    try {
      const res = await fetch(`/api/workspaces/${workspaceId}/artifacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'snippet',
          title: snippetTitle.trim(),
          language: snippetModal.language || 'typescript',
          code: snippetModal.code,
        }),
      });

      if (!res.ok) throw new Error('Failed to save');
      const saved = await res.json();
      setSnippets((prev) => [saved, ...prev]);
      setActiveTab('snippets');
      setSnippetModal(null);
    } catch {
      alert('Failed to save snippet');
    } finally {
      setSavingSnippet(false);
    }
  }

  function handleOpenInEditor(code: string, language: string) {
    setEditorContent(code);
    setEditorLanguage(language || 'typescript');
    const ext = language === 'javascript' ? 'js' : language === 'python' ? 'py' : 'ts';
    setEditorFilename(`snippet.${ext}`);
  }

  async function handleRunCode() {
    if (!editorContent.trim()) return;

    // First save as a file artifact to get a version
    const artRes = await fetch(`/api/workspaces/${workspaceId}/artifacts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'file',
        title: editorFilename,
        language: editorLanguage,
        code: editorContent,
      }),
    });

    if (!artRes.ok) { alert('Failed to save before run'); return; }
    const artifact = await artRes.json();
    const versionId = artifact.versions?.[0]?.id;
    if (!versionId) return;

    // Queue a run
    const runRes = await fetch(`/api/artifacts/${artifact.id}/runs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        artifactVersionId: versionId,
        language: editorLanguage,
        command: `run ${editorFilename}`,
      }),
    });

    if (!runRes.ok) { alert('Failed to queue run'); return; }
    const run = await runRes.json();

    // Simulate execution
    const newRun: RunEntry = {
      id: run.id,
      command: `run ${editorFilename}`,
      status: 'running',
      stdout: '',
      stderr: '',
      createdAt: run.createdAt,
    };
    setRuns((prev) => [newRun, ...prev]);
    setActiveTab('runs');

    // Simulate completion after a delay
    setTimeout(async () => {
      const success = Math.random() > 0.3;
      const result = {
        stdout: success ? `[output] Executed ${editorFilename} successfully\n> Done in 0.${Math.floor(Math.random() * 900) + 100}s` : '',
        stderr: success ? '' : `Error: Unexpected token at line ${Math.floor(Math.random() * 20) + 1}`,
        exitCode: success ? 0 : 1,
        status: success ? 'success' : 'failed',
        durationMs: Math.floor(Math.random() * 3000) + 200,
      };

      await fetch(`/api/runs/${run.id}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result),
      }).catch(() => {});

      setRuns((prev) =>
        prev.map((r) =>
          r.id === run.id
            ? { ...r, status: result.status, stdout: result.stdout, stderr: result.stderr }
            : r,
        ),
      );
    }, 1500 + Math.random() * 2000);
  }

  async function handleSaveEditorAsSnippet() {
    if (!editorContent.trim()) return;
    await handleSaveSnippet(editorContent, editorLanguage);
  }

  return (
    <div className="min-h-screen p-4">
      {/* Top bar */}
      <div className="mb-4 px-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold">
              {workspace?.name || 'Workspace'}
            </h1>
            <p className="text-sm text-neutral-500">
              {workspace?.projectLabel
                ? `📁 ${workspace.projectLabel} — ${workspace.projectRootPath}`
                : 'No project attached'}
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

      <div className="flex gap-4 h-[calc(100vh-100px)]">
        {/* Left Panel — Chat */}
        <div className="w-80 bg-neutral-900 border border-neutral-800 rounded-xl flex flex-col flex-shrink-0">
          <div className="p-4 border-b border-neutral-800">
            <h2 className="font-semibold">Chat</h2>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="text-sm text-neutral-500">
                Ask me to write code — try “fetch helper”, “sort utility”, or “react hook”
              </div>
            )}

            {messages.map((msg) => (
              <div key={msg.id}>
                {msg.role === 'user' ? (
                  <div className="flex justify-end">
                    <div className="bg-blue-600/20 border border-blue-500/30 rounded-xl px-3 py-2 max-w-[90%]">
                      <p className="text-sm">{msg.content}</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {stripCodeBlocks(msg.content) && (
                      <div className="bg-neutral-800/50 rounded-xl px-3 py-2">
                        <p className="text-sm text-neutral-300">
                          {stripCodeBlocks(msg.content)}
                        </p>
                      </div>
                    )}
                    {msg.codeBlocks?.map((block, i) => (
                      <CandidateBlock
                        key={`${msg.id}-${i}`}
                        code={block.code}
                        language={block.language}
                        onOpenInEditor={() => handleOpenInEditor(block.code, block.language)}
                        onSaveSnippet={() => handleSaveSnippet(block.code, block.language)}
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-center gap-2 text-sm text-neutral-500">
                <div className="animate-pulse">●●●</div>
                Thinking…
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="p-4 border-t border-neutral-800">
            <div className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ask ChatGPT…"
                className="flex-1 px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-neutral-500 transition-colors"
                disabled={sending}
              />
              <button
                onClick={handleSendMessage}
                disabled={sending || !chatInput.trim()}
                className="px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-sm rounded-lg transition-colors"
              >
                ↑
              </button>
            </div>
          </div>
        </div>

        {/* Center Panel — Editor */}
        <div className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl flex flex-col min-w-0">
          <div className="p-2 border-b border-neutral-800 flex items-center justify-between">
            <div className="px-3 py-1.5 bg-neutral-800 rounded-md text-sm">
              {editorFilename}
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleRunCode}
                disabled={!editorContent.trim()}
                className="px-3 py-1.5 bg-green-600 hover:bg-green-700 disabled:opacity-40 text-white text-xs rounded-md transition-colors"
              >
                ▶ Run
              </button>
              <button
                onClick={handleSaveEditorAsSnippet}
                disabled={!editorContent.trim() || savingSnippet}
                className="px-3 py-1.5 border border-neutral-700 hover:border-neutral-600 hover:bg-neutral-800 disabled:opacity-40 text-xs rounded-md transition-colors"
              >
                Save as Snippet
              </button>
            </div>
          </div>

          <div className="flex-1 p-4">
            <textarea
              className="w-full h-full bg-neutral-950 text-green-400 font-mono text-sm resize-none focus:outline-none p-4 rounded-lg"
              placeholder="// Start coding, or use the chat to generate code…"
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
                Runs{runs.length > 0 && ` (${runs.length})`}
              </button>
              <button
                onClick={() => setActiveTab('snippets')}
                className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                  activeTab === 'snippets'
                    ? 'bg-neutral-800 text-neutral-100'
                    : 'text-neutral-400 hover:text-neutral-300'
                }`}
              >
                Snippets{snippets.length > 0 && ` (${snippets.length})`}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'runs' ? (
              <div className="space-y-3">
                {runs.length === 0 && (
                  <p className="text-sm text-neutral-500">
                    No runs yet. Write code and click ▶ Run.
                  </p>
                )}
                {runs.map((run) => (
                  <div
                    key={run.id}
                    className="p-3 bg-neutral-950 border border-neutral-800 rounded-lg"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium truncate">
                        {run.command}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-xs rounded ${
                          run.status === 'success'
                            ? 'bg-green-500/10 text-green-400'
                            : run.status === 'failed'
                              ? 'bg-red-500/10 text-red-400'
                              : run.status === 'running'
                                ? 'bg-blue-500/10 text-blue-400'
                                : 'bg-yellow-500/10 text-yellow-400'
                        }`}
                      >
                        {run.status}
                      </span>
                    </div>
                    {run.stdout && (
                      <pre className="text-xs text-green-400/70 mt-1 overflow-x-auto">
                        {run.stdout}
                      </pre>
                    )}
                    {run.stderr && (
                      <pre className="text-xs text-red-400/70 mt-1 overflow-x-auto">
                        {run.stderr}
                      </pre>
                    )}
                    <p className="text-xs text-neutral-500 mt-1">
                      {timeAgo(run.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {snippets.length === 0 && (
                  <p className="text-sm text-neutral-500">
                    No snippets yet. Save code from the chat or editor.
                  </p>
                )}
                {snippets.map((snippet) => (
                  <div
                    key={snippet.id}
                    className="p-3 bg-neutral-950 border border-neutral-800 rounded-lg cursor-pointer hover:border-neutral-600 transition-colors"
                    onClick={() =>
                      handleOpenInEditor(snippet.currentCode, snippet.language)
                    }
                  >
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-sm font-medium truncate">
                        {snippet.title}
                      </h3>
                      <span className="px-1.5 py-0.5 bg-neutral-800 text-neutral-400 text-[10px] rounded">
                        {snippet.language}
                      </span>
                    </div>
                    <pre className="text-xs text-neutral-500 overflow-hidden max-h-12">
                      {snippet.currentCode.split('\n').slice(0, 2).join('\n')}
                    </pre>
                    <p className="text-xs text-neutral-600 mt-1">
                      {timeAgo(snippet.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Save Snippet Modal */}
      {snippetModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
          onClick={() => setSnippetModal(null)}
        >
          <div
            className="bg-neutral-900 border border-neutral-700 rounded-2xl p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold mb-4">Save Snippet</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-neutral-400 mb-1">
                  Snippet Title
                </label>
                <input
                  type="text"
                  value={snippetTitle}
                  onChange={(e) => setSnippetTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && confirmSaveSnippet()}
                  placeholder="My snippet"
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-neutral-500"
                  autoFocus
                />
              </div>
              <pre className="bg-neutral-950 p-3 rounded-lg text-xs text-neutral-400 font-mono max-h-32 overflow-auto">
                {snippetModal.code.split('\n').slice(0, 5).join('\n')}
                {snippetModal.code.split('\n').length > 5 && '\n...'}
              </pre>
              <div className="flex gap-3 justify-end pt-2">
                <button
                  onClick={() => setSnippetModal(null)}
                  className="px-4 py-2 text-sm text-neutral-400 hover:text-neutral-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmSaveSnippet}
                  disabled={!snippetTitle.trim() || savingSnippet}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm rounded-lg transition-colors"
                >
                  {savingSnippet ? 'Saving…' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
