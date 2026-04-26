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
  const [selectedSnippet, setSelectedSnippet] = useState<Snippet | null>(null);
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

  function countFolder(folder: FolderTree): number {
    return folder.snippets.length + folder.children.reduce((acc, c) => acc + countFolder(c), 0);
  }

  function renderFolder(folder: FolderTree, depth: number) {
    const isOpen = expandedFolders.has(folder.id);
    const count = countFolder(folder);
    return (
      <div key={folder.id}>
        <button
          onClick={() => toggleFolder(folder.id)}
          className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md hover:bg-neutral-800/50 transition-colors text-left group"
          style={{ paddingLeft: 8 + depth * 14 }}
        >
          <svg
            className={`w-3 h-3 text-neutral-500 transition-transform flex-shrink-0 ${isOpen ? 'rotate-90' : ''}`}
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <svg className="w-3.5 h-3.5 text-yellow-500/70 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
            <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          <span className="text-xs font-medium flex-1 truncate">{folder.name}</span>
          <span className="text-[10px] text-neutral-600 flex-shrink-0">{count}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setNewFolderParent(folder.id);
              setShowNewFolder(true);
            }}
            className="opacity-0 group-hover:opacity-100 text-[10px] text-neutral-500 hover:text-neutral-300 px-0.5 flex-shrink-0"
            title="Add subfolder"
          >
            +
          </button>
        </button>
        {isOpen && (
          <div>
            {folder.children.map((c) => renderFolder(c, depth + 1))}
            {folder.snippets.map((s) => renderSnippetRow(s, depth + 1))}
            {folder.snippets.length === 0 && folder.children.length === 0 && (
              <p className="text-[10px] text-neutral-600 py-1" style={{ paddingLeft: 8 + (depth + 1) * 14 + 18 }}>
                Empty
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  function renderSnippetRow(snippet: Snippet, depth: number = 0) {
    const isSelected = selectedSnippet?.id === snippet.id;
    return (
      <button
        key={snippet.id}
        onClick={() => setSelectedSnippet(snippet)}
        className={`w-full text-left flex items-center gap-1.5 px-2 py-1.5 rounded-md transition-colors ${
          isSelected
            ? 'bg-blue-600/20 text-blue-300'
            : 'hover:bg-neutral-800/50 text-neutral-300'
        }`}
        style={{ paddingLeft: 8 + depth * 14 + 18 }}
      >
        <svg className="w-3.5 h-3.5 text-neutral-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
        <span className="text-xs font-medium flex-1 truncate">{snippet.title}</span>
        <span className="px-1 py-0.5 bg-neutral-800/70 text-neutral-500 text-[9px] rounded flex-shrink-0">
          {snippet.language}
        </span>
      </button>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-neutral-950">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-800 bg-neutral-900/50 flex-shrink-0">
        <h1 className="text-sm font-semibold">Snippets</h1>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-neutral-500">
            {allSnippets.length} snippet{allSnippets.length !== 1 ? 's' : ''}
            {allFolders.length > 0 && ` · ${allFolders.length} folder${allFolders.length !== 1 ? 's' : ''}`}
          </span>
          <button
            onClick={() => { setNewFolderParent(null); setShowNewFolder(true); }}
            className="px-2 py-1 border border-neutral-700 hover:border-neutral-600 hover:bg-neutral-800 text-[10px] rounded transition-colors"
          >
            + Folder
          </button>
          <Link
            href="/"
            className="px-2 py-1 text-[10px] text-neutral-400 hover:text-neutral-200 transition-colors"
          >
            ← Launcher
          </Link>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar — file tree */}
        <div className="w-64 flex-shrink-0 border-r border-neutral-800 flex flex-col bg-neutral-900/30">
          {/* Search */}
          <div className="p-2 border-b border-neutral-800">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search…"
              className="w-full px-2 py-1.5 bg-neutral-900 border border-neutral-800 rounded text-xs focus:outline-none focus:border-neutral-600 transition-colors"
            />
          </div>

          {/* New Folder Input */}
          {showNewFolder && (
            <div className="p-2 border-b border-neutral-800 flex items-center gap-1.5 bg-neutral-900/50">
              <svg className="w-3.5 h-3.5 text-yellow-500/70 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') createFolder();
                  if (e.key === 'Escape') { setShowNewFolder(false); setNewFolderParent(null); }
                }}
                placeholder={newFolderParent ? 'Subfolder…' : 'Folder name…'}
                className="flex-1 bg-transparent text-xs focus:outline-none min-w-0"
                autoFocus
              />
              <button onClick={createFolder} className="text-[10px] text-blue-400 hover:text-blue-300 flex-shrink-0">OK</button>
              <button onClick={() => { setShowNewFolder(false); setNewFolderParent(null); }} className="text-[10px] text-neutral-500 hover:text-neutral-300 flex-shrink-0">✕</button>
            </div>
          )}

          {/* Tree */}
          <div className="flex-1 overflow-y-auto py-1">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-neutral-400" />
              </div>
            ) : filtered ? (
              <div>
                {filtered.length === 0 ? (
                  <p className="text-[10px] text-neutral-500 py-6 text-center">No matches</p>
                ) : (
                  filtered.map((s) => renderSnippetRow(s))
                )}
              </div>
            ) : allSnippets.length === 0 && allFolders.length === 0 ? (
              <div className="text-center py-12 px-4">
                <svg className="w-8 h-8 text-neutral-700 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
                <p className="text-[10px] text-neutral-500">No snippets yet</p>
              </div>
            ) : (
              <div>
                {tree.map((f) => renderFolder(f, 0))}
                {rootSnippets.length > 0 && tree.length > 0 && (
                  <div className="border-t border-neutral-800 my-1 mx-2" />
                )}
                {rootSnippets.map((s) => renderSnippetRow(s))}
              </div>
            )}
          </div>
        </div>

        {/* Main content — selected snippet */}
        <div className="flex-1 overflow-y-auto">
          {selectedSnippet ? (
            <div className="max-w-4xl mx-auto p-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg font-semibold truncate">{selectedSnippet.title}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="px-1.5 py-0.5 bg-neutral-800 text-neutral-400 text-[10px] rounded">
                      {selectedSnippet.language}
                    </span>
                    {selectedSnippet.tags && selectedSnippet.tags.split(',').filter(Boolean).map((tag) => (
                      <span key={tag} className="px-1.5 py-0.5 bg-neutral-800 text-neutral-500 text-[10px] rounded">
                        {tag.trim()}
                      </span>
                    ))}
                    <span className="text-[10px] text-neutral-600">
                      {new Date(selectedSnippet.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {selectedSnippet.summary && (
                    <p className="text-xs text-neutral-400 mt-2">{selectedSnippet.summary}</p>
                  )}
                </div>
                <Link
                  href={`/workspace/${selectedSnippet.workspaceId}?snippet=${selectedSnippet.id}`}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-md transition-colors flex-shrink-0 ml-4"
                >
                  Open in Workspace
                </Link>
              </div>

              {/* Code */}
              <pre className="bg-neutral-900 border border-neutral-800 p-5 rounded-lg overflow-x-auto text-sm text-neutral-300 font-mono leading-relaxed">
                {selectedSnippet.currentCode}
              </pre>

              {/* Move to folder */}
              <div className="mt-4 flex items-center gap-2 text-xs">
                <span className="text-neutral-500">Move to:</span>
                <button
                  onClick={() => moveToFolder(selectedSnippet.id, null)}
                  className={`px-2 py-1 rounded transition-colors ${
                    !selectedSnippet.folderId
                      ? 'bg-neutral-800 text-neutral-200'
                      : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
                  }`}
                >
                  Root
                </button>
                {allFolders.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => moveToFolder(selectedSnippet.id, f.id)}
                    className={`px-2 py-1 rounded transition-colors ${
                      selectedSnippet.folderId === f.id
                        ? 'bg-neutral-800 text-neutral-200'
                        : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
                    }`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-neutral-600">
              <div className="text-center">
                <svg className="w-12 h-12 mx-auto mb-3 text-neutral-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
                <p className="text-sm">Select a snippet to view</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
