'use client';

interface CandidateBlockProps {
  code: string;
  language: string;
  onSaveSnippet: () => void;
  onOpenInEditor: () => void;
}

export function CandidateBlock({
  code,
  language,
  onSaveSnippet,
  onOpenInEditor,
}: CandidateBlockProps) {
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 bg-neutral-950 border-b border-neutral-800">
        <span className="text-xs text-neutral-400 font-medium">{language}</span>
        <div className="flex gap-2">
          <button
            onClick={onOpenInEditor}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-md transition-colors"
          >
            Open in Editor
          </button>
          <button
            onClick={onSaveSnippet}
            className="px-3 py-1.5 border border-neutral-700 hover:border-neutral-600 hover:bg-neutral-800 text-xs rounded-md transition-colors"
          >
            Save to Snippets
          </button>
        </div>
      </div>
      <pre className="p-4 overflow-x-auto">
        <code className="text-sm font-mono text-neutral-200">{code}</code>
      </pre>
    </div>
  );
}
