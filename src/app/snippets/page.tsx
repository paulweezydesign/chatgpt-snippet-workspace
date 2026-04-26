'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

interface Snippet {
  id: string;
  title: string;
  language: string;
  currentCode: string;
  tags: string;
  summary: string;
  workspaceId: string;
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
}

interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  _count: { artifacts: number; children: number };
}

interface FolderTree extends Folder {
  children: FolderTree[];
  snippets: Snippet[];
}

export default function SnippetsPage() {
  const [allSnippets, setAllSnippets] = useState<Snippet[]>([]);
  const [allFolders, setAllFolders] = useState<Folder[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedSnippet, setExpandedSnippet] = useState<string | null>(null);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderParent, setNewFolderParent] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const [snippetsRes, foldersRes] = await Promise.all([
        fetch('/api/snippets'),
        fetch('/api/folders'),
      ]);
      const snippets = await snippetsRes.json();
      const folders = await foldersRes.json();
      if (Array.isArray(snippets)) setAllSnippets(snippets);
      if (Array.isArray(folders)) setAllFolders(folders);
    } catch (err) {
      console.error('Failed to fetch:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  function buildTree(): { tree: FolderTree[]; rootSnippets: Snippet[] } {
    const folderMap = new Map<string, FolderTree>();
    for (const f of allFolders) {
      folderMap.set(f.id, { ...f, children: [], snippets: [] });
    }
    for (const s of allSnippets) {
      if (s.folderId && folderMap.has(s.folderId)) {
        folderMap.get(s.folderId)!.snippets.push(s);
      }
    }
    const roots: FolderTree[] = [];
    for (const f of folderMap.values()) {
      if (f.parentId && folderMap.has(f.parentId)) {
        folderMap.get(f.parentId)!.children.push(f);
      } else {
        roots.push(f);
      }
    }
    const rootSnippets = allSnippets.filter((s) => !s.folderId);
    return { tree: roots, rootSnippets };
  }

  function toggleFolder(id: string) {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  async function createFolder() {
    if (!newFolderName.trim()) return;
    await fetch('/api/folders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newFolderName.trim(),
        parentId: newFolderParent,
      }),
    });
    setNewFolderName('');
    setShowNewFolder(false);
    setNewFolderParent(null);
    fetchData();
  }

  async function moveToFolder(snippetId: string, folderId: string | null) {
    await fetch('/api/snippets', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ snippetId, folderId }),
    });
    fetchData();
  }

  const filtered = search.trim()
    ? allSnippets.filter(
        (s) =>
          s.title.toLowerCase().includes(search.toLowerCase()) ||
          s.currentCode.toLowerCase().includes(search.toLowerCase()) ||
          s.tags.toLowerCase().includes(search.toLowerCase()),
      )
    : null;

  const { tree, rootSnippets } = buildTree();

  function renderFolder(folder: FolderTree, depth: number) {
    const isOpen = expandedFolders.has(folder.id);
    const count = folder.snippets.length + folder.children.reduce(
      (acc, c) => acc + c.snippets.length, 0,
    );
    return (
      <div key={folder.id} style={{ marginLeft: depth * 16 }}>
        <button
          onClick={() => toggleFolder(folder.id)}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-neutral-800/50 transition-colors text-left group"
        >
          <svg
            className={`w-4 h-4 text-neutral-500 transition-transform ${isOpen ? 'rotate-90' : ''}`}
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <svg className="w-4 h-4 text-yellow-500/70" fill="currentColor" viewBox="0 0 24 24">
            <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          <span className="text-sm font-medium flex-1">{folder.name}</span>
          <span className="text-xs text-neutral-600">{count}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setNewFolderParent(folder.id);
              setShowNewFolder(true);
            }}
            className="opacity-0 group-hover:opacity-100 text-xs text-neutral-500 hover:text-neutral-300 px-1"
            title="Add subfolder"
          >
            +
          </button>
        </button>
        {isOpen && (
          <div className="mt-1 space-y-1">
            {folder.children.map((c) => renderFolder(c, depth + 1))}
            {folder.snippets.map((s) => renderSnippetRow(s, depth + 1))}
            {folder.snippets.length === 0 && folder.children.length === 0 && (
              <p className="text-xs text-neutral-600 pl-10" style={{ marginLeft: (depth + 1) * 16 }}>
                Empty folder
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  function renderSnippetRow(snippet: Snippet, depth: number = 0) {
    const isExpanded = expandedSnippet === snippet.id;
    return (
      <div key={snippet.id} style={{ marginLeft: depth * 16 }}>
        <button
          onClick={() => setExpandedSnippet(isExpanded ? null : snippet.id)}
          className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors ${
            isExpanded
              ? 'bg-neutral-800 border border-neutral-700'
              : 'hover:bg-neutral-800/50 border border-transparent'
          }`}
        >
          <div className="flex items-center gap-3">
            <svg className="w-4 h-4 text-neutral-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            <span className="text-sm font-medium flex-1 truncate">{snippet.title}</span>
            <span className="px-1.5 py-0.5 bg-neutral-800 text-neutral-500 text-[10px] rounded flex-shrink-0">
              {snippet.language}
            </span>
          </div>
        </button>

        {isExpanded && (
          <div className="mt-2 ml-7 mb-3 space-y-3">
            {snippet.summary && (
              <p className="text-xs text-neutral-400">{snippet.summary}</p>
            )}
            <pre className="bg-neutral-950 p-4 rounded-lg overflow-x-auto text-sm text-neutral-300 font-mono">
              {snippet.currentCode}
            </pre>
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                href={`/workspace/${snippet.workspaceId}?snippet=${snippet.id}`}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-md transition-colors"
              >
                Open in Workspace
              </Link>
              {snippet.tags && snippet.tags.split(',').filter(Boolean).map((tag) => (
                <span key={tag} className="px-1.5 py-0.5 bg-neutral-800 text-neutral-500 text-[10px] rounded">
                  {tag.trim()}
                </span>
              ))}
              <span className="text-[10px] text-neutral-600 ml-auto">
                {new Date(snippet.createdAt).toLocaleDateString()}
              </span>
            </div>
            {/* Move to folder */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-neutral-500">Move to:</span>
              <button
                onClick={() => moveToFolder(snippet.id, null)}
                className={`px-2 py-1 rounded text-neutral-400 hover:text-neutral-200 transition-colors ${
                  !snippet.folderId ? 'bg-neutral-800' : 'hover:bg-neutral-800/50'
                }`}
              >
                Root
              </button>
              {allFolders.map((f) => (
                <button
                  key={f.id}
                  onClick={() => moveToFolder(snippet.id, f.id)}
                  className={`px-2 py-1 rounded text-neutral-400 hover:text-neutral-200 transition-colors ${
                    snippet.folderId === f.id ? 'bg-neutral-800' : 'hover:bg-neutral-800/50'
                  }`}
                >
                  {f.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <div className="w-full max-w-2xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Snippets</h1>
            <p className="text-sm text-neutral-500 mt-1">
              {allSnippets.length} snippet{allSnippets.length !== 1 ? 's' : ''}
              {allFolders.length > 0 && ` · ${allFolders.length} folder${allFolders.length !== 1 ? 's' : ''}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setNewFolderParent(null); setShowNewFolder(true); }}
              className="px-3 py-1.5 border border-neutral-700 hover:border-neutral-600 hover:bg-neutral-800 text-xs rounded-lg transition-colors"
            >
              + Folder
            </button>
            <Link
              href="/"
              className="px-3 py-1.5 text-sm text-neutral-400 hover:text-neutral-200 transition-colors"
            >
              ← Launcher
            </Link>
          </div>
        </div>

        {/* Search */}
        <div className="mb-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search snippets…"
            className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-sm focus:outline-none focus:border-neutral-600 transition-colors"
          />
        </div>

        {/* New Folder Input */}
        {showNewFolder && (
          <div className="mb-4 flex items-center gap-2 bg-neutral-900 border border-neutral-800 rounded-lg p-3">
            <svg className="w-4 h-4 text-yellow-500/70 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && createFolder()}
              placeholder={newFolderParent ? 'Subfolder name…' : 'Folder name…'}
              className="flex-1 bg-transparent text-sm focus:outline-none"
              autoFocus
            />
            <button onClick={createFolder} className="text-xs text-blue-400 hover:text-blue-300">Create</button>
            <button onClick={() => { setShowNewFolder(false); setNewFolderParent(null); }} className="text-xs text-neutral-500 hover:text-neutral-300">Cancel</button>
          </div>
        )}

        {loading ? (
          <div className="text-center py-24">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-400" />
            <p className="mt-4 text-neutral-500 text-sm">Loading…</p>
          </div>
        ) : filtered ? (
          /* Search results */
          <div className="space-y-1">
            {filtered.length === 0 ? (
              <p className="text-sm text-neutral-500 py-8 text-center">No matching snippets</p>
            ) : (
              filtered.map((s) => renderSnippetRow(s))
            )}
          </div>
        ) : allSnippets.length === 0 && allFolders.length === 0 ? (
          <div className="text-center py-24">
            <svg className="w-16 h-16 text-neutral-700 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            <h2 className="text-xl font-semibold mb-2 text-neutral-400">No snippets yet</h2>
            <p className="text-neutral-500">Save code from your workspace to build your library.</p>
          </div>
        ) : (
          /* Folder tree + root snippets */
          <div className="space-y-1">
            {tree.map((f) => renderFolder(f, 0))}
            {rootSnippets.length > 0 && tree.length > 0 && (
              <div className="border-t border-neutral-800 my-3" />
            )}
            {rootSnippets.map((s) => renderSnippetRow(s))}
          </div>
        )}
      </div>
    </div>
  );
}
