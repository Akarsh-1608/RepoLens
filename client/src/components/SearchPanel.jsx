import { useState } from 'react';
import {
  Search,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  FileCode2,
  AlertCircle,
} from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { searchApi } from '../services/api.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { getSyntaxLanguage } from '../utils/format.js';
import { getPreferences } from '../utils/preferences.js';
import { Button, Card, EmptyState, Spinner, Tag } from './ui/index.jsx';

const SEARCH_MODES = [
  { id: 'hybrid', label: 'Hybrid' },
  { id: 'vector', label: 'Semantic' },
  { id: 'keyword', label: 'Keyword' },
];

function ResultCard({ result, repo, index, resolvedTheme, onOpenFile }) {
  const [expanded, setExpanded] = useState(true);

  const githubUrl =
    result.githubUrl ||
    (repo?.indexedCommitSha && result.filePath
      ? `${repo.githubUrl}/blob/${repo.indexedCommitSha}/${result.filePath}#L${result.startLine}-L${result.endLine}`
      : null);

  return (
    <Card padding={false} className="overflow-hidden">
      <div
        className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b cursor-pointer hover:bg-[var(--bg-hover)] transition-colors"
        style={{
          borderColor: expanded ? 'var(--border-default)' : 'transparent',
          backgroundColor: 'var(--bg-secondary)',
        }}
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span
            className="text-[11px] font-mono w-5 text-right flex-shrink-0"
            style={{ color: 'var(--text-muted)' }}
          >
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <p
              className="text-xs font-semibold font-mono truncate"
              style={{ color: 'var(--accent)' }}
            >
              {result.filePath}
            </p>
            <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Lines {result.startLine}–{result.endLine}
              {result.language ? ` · ${result.language}` : ''}
              {result.score ? ` · ${(result.score * 100).toFixed(0)}% relevance` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <Tag tone={result.source === 'vector' ? 'accent' : 'default'}>
            {result.source === 'vector' ? 'Semantic' : 'Keyword'}
          </Tag>
          {onOpenFile && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenFile({ path: result.filePath, language: result.language });
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-medium hover:bg-[var(--bg-card)] cursor-pointer"
              style={{
                borderColor: 'var(--border-default)',
                color: 'var(--text-secondary)',
              }}
              title="Open file in explorer"
            >
              <FileCode2 className="w-3 h-3" />
              <span className="hidden sm:inline">Open</span>
            </button>
          )}
          {githubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-1 rounded hover:bg-[var(--bg-card)]"
              style={{ color: 'var(--text-muted)' }}
              title="View on GitHub"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          {expanded ? (
            <ChevronDown className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
          ) : (
            <ChevronRight className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
          )}
        </div>
      </div>

      {expanded && (
        <div className="overflow-x-auto" style={{ backgroundColor: 'var(--code-bg)' }}>
          <SyntaxHighlighter
            language={getSyntaxLanguage(result.language, result.filePath)}
            style={resolvedTheme === 'dark' ? vscDarkPlus : oneLight}
            showLineNumbers
            startingLineNumber={result.startLine}
            wrapLongLines={false}
            customStyle={{
              margin: 0,
              padding: '12px 14px',
              background: 'transparent',
              fontSize: '12.5px',
              lineHeight: '1.6',
              maxHeight: '360px',
              overflow: 'auto',
            }}
            codeTagProps={{
              style: { fontFamily: 'var(--font-mono)', background: 'transparent' },
            }}
            lineNumberStyle={{
              color: 'var(--code-gutter)',
              userSelect: 'none',
              paddingRight: '14px',
            }}
          >
            {result.content}
          </SyntaxHighlighter>
        </div>
      )}
    </Card>
  );
}

export default function SearchPanel({ repoId, repo, onOpenFile }) {
  const { resolvedTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState(() => getPreferences().defaultSearchMode || 'hybrid');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [latency, setLatency] = useState(null);

  const runSearch = async (searchQuery, searchMode) => {
    const q = searchQuery.trim();
    if (q.length < 2) return;

    setLoading(true);
    setError(null);
    try {
      const data = await searchApi.search(repoId, q, searchMode, 15);
      setResults(data.results || []);
      setLatency(data.latencyMs);
    } catch (err) {
      setError(err.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(query, mode);
  };

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    if (query.trim().length >= 2) {
      runSearch(query, nextMode);
    }
  };

  return (
    <div className="space-y-4 fade-in">
      {/* Search Bar */}
      <form onSubmit={handleSubmit}>
        <Card className="p-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div
              className="flex-1 flex items-center gap-2.5 px-3 h-9 rounded-md border focus-within:ring-2"
              style={{
                backgroundColor: 'var(--bg-main)',
                borderColor: 'var(--border-default)',
                '--tw-ring-color': 'var(--accent-subtle)',
              }}
            >
              <Search className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
              <input
                id="search-query-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search concepts or identifiers (e.g. "authentication middleware", "pool")'
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--text-muted)]"
                style={{ color: 'var(--text-primary)' }}
              />
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2">
              <div
                className="inline-flex p-0.5 rounded-md border"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-default)',
                }}
              >
                {SEARCH_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleModeChange(m.id)}
                    className="px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer"
                    style={{
                      backgroundColor: mode === m.id ? 'var(--bg-card)' : 'transparent',
                      color: mode === m.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                      boxShadow: mode === m.id ? 'var(--shadow-sm)' : 'none',
                    }}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <Button type="submit" variant="primary" size="sm" loading={loading} className="h-9">
                Search
              </Button>
            </div>
          </div>
        </Card>
      </form>

      {/* Results Metadata */}
      {results !== null && !loading && (
        <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-secondary)' }}>
          <span>
            {results.length === 0
              ? 'No matching chunks found'
              : `Showing ${results.length} result${results.length === 1 ? '' : 's'} (${mode} mode)`}
            {latency !== null && <span style={{ color: 'var(--text-muted)' }}> · {latency} ms</span>}
          </span>
        </div>
      )}

      {/* Error */}
      {error && (
        <div
          className="flex items-center gap-2.5 p-3.5 rounded-lg border text-xs"
          style={{
            backgroundColor: 'var(--error-subtle)',
            borderColor: 'var(--error-border)',
            color: 'var(--error)',
          }}
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-14 gap-3">
          <Spinner size="lg" />
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Running {mode} code search...
          </p>
        </div>
      )}

      {/* Results */}
      {!loading && results !== null && (
        results.length === 0 ? (
          <Card>
            <EmptyState
              icon={Search}
              title="No matching code chunks"
              description={`No indexed code matched "${query}". Try broader concepts or switch between Hybrid, Semantic, and Keyword modes.`}
            />
          </Card>
        ) : (
          <div className="space-y-3">
            {results.map((result, i) => (
              <ResultCard
                key={result.chunkId}
                result={result}
                repo={repo}
                index={i}
                resolvedTheme={resolvedTheme}
                onOpenFile={onOpenFile}
              />
            ))}
          </div>
        )
      )}

      {/* Initial empty state */}
      {results === null && !loading && (
        <Card>
          <EmptyState
            icon={Search}
            title="Search across the codebase"
            description="Combine semantic vector embeddings with PostgreSQL full-text search to locate architecture patterns, handlers, and symbols."
            action={
              <div className="flex flex-wrap justify-center gap-1.5 mt-1">
                {[
                  'authentication middleware',
                  'database connection pool',
                  'error handling',
                  'rate limiting',
                  'request validation',
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setQuery(sample);
                      runSearch(sample, mode);
                    }}
                    className="px-2.5 py-1 rounded-md text-xs border transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
                    style={{
                      borderColor: 'var(--border-default)',
                      backgroundColor: 'var(--bg-secondary)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {sample}
                  </button>
                ))}
              </div>
            }
          />
        </Card>
      )}
    </div>
  );
}
