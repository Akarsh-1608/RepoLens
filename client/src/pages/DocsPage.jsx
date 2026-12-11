import { BookOpen, Code2, Cpu, Search, MessageSquare, Terminal } from 'lucide-react';
import { Card } from '../components/ui/index.jsx';

const API_ENDPOINTS = [
  { method: 'POST', path: '/api/repositories', desc: 'Validate a public GitHub URL and enqueue indexing' },
  { method: 'GET', path: '/api/repositories', desc: 'List tracked repositories with pagination' },
  { method: 'GET', path: '/api/repositories/:id', desc: 'Fetch repository metadata and latest indexing job' },
  { method: 'POST', path: '/api/repositories/:id/reindex', desc: 'Schedule a fresh indexing pass' },
  { method: 'GET', path: '/api/repositories/:id/files', desc: 'List indexed source files for a repository' },
  { method: 'GET', path: '/api/repositories/:id/files/*', desc: 'Retrieve raw file content and language metadata' },
  { method: 'POST', path: '/api/repositories/:id/search', desc: 'Execute hybrid, semantic vector, or keyword code search' },
  { method: 'POST', path: '/api/repositories/:id/ask', desc: 'Ask a natural-language question grounded with citations' },
  { method: 'GET', path: '/api/repositories/:id/ask/sessions', desc: 'List persisted Q&A chat sessions' },
];

export default function DocsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6 fade-in">
      <div>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
          Documentation
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
          Architecture guide, indexing pipeline reference, and keyboard shortcuts for RepoLens.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="space-y-2">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              1. Repository Ingestion
            </h2>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            RepoLens accepts public GitHub repository URLs, validates repository accessibility via the GitHub API, filters out lockfiles, binaries, and dependency directories (such as <code className="font-mono">node_modules</code>), and stores clean source files with SHA-256 content hashes.
          </p>
        </Card>

        <Card className="space-y-2">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              2. Semantic Chunking & Vectors
            </h2>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Source files are split along function and class boundaries while preserving exact start and end line numbers. Embeddings are stored in PostgreSQL with <code className="font-mono">pgvector</code> IVFFlat indexing.
          </p>
        </Card>

        <Card className="space-y-2">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              3. Hybrid Code Search
            </h2>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Switch between <strong>Hybrid</strong>, <strong>Semantic</strong> (cosine similarity), and <strong>Keyword</strong> (PostgreSQL <code className="font-mono">ts_rank</code>) retrieval modes to locate implementations or exact identifiers.
          </p>
        </Card>

        <Card className="space-y-2">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              4. Grounded AI Insights & Q&A
            </h2>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Questions and structured audits retrieve top-ranked chunks strictly scoped to the active repository, producing answers grounded in actual code with clickable line-level citations.
          </p>
        </Card>
      </div>

      {/* Shortcuts */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Keyboard Shortcuts
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <div
            className="flex items-center justify-between p-2.5 rounded-md border"
            style={{ borderColor: 'var(--border-muted)', backgroundColor: 'var(--bg-secondary)' }}
          >
            <span style={{ color: 'var(--text-secondary)' }}>Open global repository search</span>
            <kbd
              className="px-2 py-0.5 rounded border font-mono text-[11px]"
              style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-card)' }}
            >
              Ctrl + K
            </kbd>
          </div>
          <div
            className="flex items-center justify-between p-2.5 rounded-md border"
            style={{ borderColor: 'var(--border-muted)', backgroundColor: 'var(--bg-secondary)' }}
          >
            <span style={{ color: 'var(--text-secondary)' }}>Send AI Q&A message</span>
            <kbd
              className="px-2 py-0.5 rounded border font-mono text-[11px]"
              style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-card)' }}
            >
              Enter
            </kbd>
          </div>
        </div>
      </Card>

      {/* API Reference */}
      <Card padding={false} className="overflow-hidden">
        <div
          className="px-4 py-3 border-b flex items-center gap-2"
          style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-secondary)' }}
        >
          <BookOpen className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Backend API Reference
          </h2>
        </div>
        <div className="divide-y" style={{ borderColor: 'var(--border-muted)' }}>
          {API_ENDPOINTS.map((ep) => (
            <div
              key={`${ep.method}-${ep.path}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-2.5 text-xs"
              style={{ borderColor: 'var(--border-muted)' }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="px-1.5 py-0.5 rounded font-mono font-semibold text-[11px] flex-shrink-0"
                  style={{
                    backgroundColor: ep.method === 'POST' ? 'var(--accent-subtle)' : 'var(--success-subtle)',
                    color: ep.method === 'POST' ? 'var(--accent)' : 'var(--success)',
                  }}
                >
                  {ep.method}
                </span>
                <code className="font-mono truncate" style={{ color: 'var(--text-primary)' }}>
                  {ep.path}
                </code>
              </div>
              <span className="sm:text-right" style={{ color: 'var(--text-secondary)' }}>
                {ep.desc}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
