import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Plus,
  RefreshCw,
  Star,
  GitFork,
  ExternalLink,
  FolderGit2,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { repositoriesApi } from '../services/api.js';
import { formatBytes, formatCompactNumber, formatRelativeTime } from '../utils/format.js';
import {
  Button,
  Card,
  EmptyState,
  Input,
  LanguagePill,
  Skeleton,
  StatusBadge,
} from '../components/ui/index.jsx';

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'completed', label: 'Indexed' },
  { id: 'active', label: 'In Progress' },
  { id: 'failed', label: 'Failed' },
];

export default function RepositoriesPage() {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [reindexingId, setReindexingId] = useState(null);

  const loadRepos = useCallback(async () => {
    try {
      const data = await repositoriesApi.list({ limit: 100, offset: 0 });
      setRepos(data.repositories || []);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRepos();
  }, [loadRepos]);

  useEffect(() => {
    const hasActive = repos.some((r) => ['queued', 'processing', 'pending'].includes(r.status));
    if (!hasActive) return;
    const timer = setInterval(loadRepos, 4000);
    return () => clearInterval(timer);
  }, [repos, loadRepos]);

  const handleReindex = async (repoId) => {
    setReindexingId(repoId);
    try {
      await repositoriesApi.reindex(repoId);
      toast.success('Reindexing scheduled');
      await loadRepos();
    } catch (err) {
      toast.error(err.message || 'Failed to schedule reindex');
    } finally {
      setReindexingId(null);
    }
  };

  const filtered = useMemo(() => {
    return repos.filter((r) => {
      if (statusFilter === 'completed' && r.status !== 'completed') return false;
      if (statusFilter === 'failed' && r.status !== 'failed') return false;
      if (
        statusFilter === 'active' &&
        !['queued', 'processing', 'pending'].includes(r.status)
      ) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          `${r.owner}/${r.name}`.toLowerCase().includes(q) ||
          (r.description || '').toLowerCase().includes(q) ||
          (r.language || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [repos, statusFilter, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5 fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            My Repositories
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Browse, filter, and manage repositories indexed in RepoLens.
          </p>
        </div>
        <Link to="/analyze">
          <Button variant="primary" size="sm">
            <Plus className="w-3.5 h-3.5" />
            Analyze Repository
          </Button>
        </Link>
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <Input
          icon={Search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by repository, owner, or language..."
          containerClassName="sm:max-w-sm"
        />

        <div
          className="inline-flex items-center p-1 rounded-md border self-start sm:self-auto"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            borderColor: 'var(--border-default)',
          }}
        >
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id)}
              className="px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: statusFilter === f.id ? 'var(--bg-card)' : 'transparent',
                color: statusFilter === f.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                boxShadow: statusFilter === f.id ? 'var(--shadow-sm)' : 'none',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <Card padding={false} className="overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : error ? (
          <EmptyState
            icon={AlertCircle}
            title="Failed to load repositories"
            description={error}
            action={
              <Button size="sm" variant="secondary" onClick={loadRepos}>
                Retry
              </Button>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={FolderGit2}
            title={repos.length === 0 ? 'No repositories yet' : 'No matching repositories'}
            description={
              repos.length === 0
                ? 'Analyze your first public GitHub repository to see it listed here.'
                : 'Try adjusting your search query or status filter.'
            }
            action={
              repos.length === 0 && (
                <Link to="/analyze">
                  <Button size="sm" variant="primary">
                    Analyze Repository
                  </Button>
                </Link>
              )
            }
          />
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--border-muted)' }}>
            {filtered.map((repo) => (
              <div
                key={repo.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-4 py-3.5 hover:bg-[var(--bg-hover)] transition-colors"
                style={{ borderColor: 'var(--border-muted)' }}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <Link
                      to={`/repositories/${repo.id}`}
                      className="text-sm font-semibold font-mono hover:underline break-all"
                      style={{ color: 'var(--accent)' }}
                    >
                      {repo.owner}/{repo.name}
                    </Link>
                    <StatusBadge status={repo.status} />
                  </div>
                  {repo.description && (
                    <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                      {repo.description}
                    </p>
                  )}
                  <div
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <LanguagePill language={repo.language} />
                    {repo.stars > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3 h-3" />
                        {formatCompactNumber(repo.stars)}
                      </span>
                    )}
                    {repo.forks > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="w-3 h-3" />
                        {formatCompactNumber(repo.forks)}
                      </span>
                    )}
                    <span>{repo.fileCount ? `${repo.fileCount.toLocaleString()} files` : '0 files'}</span>
                    {repo.totalSizeBytes > 0 && <span>{formatBytes(repo.totalSizeBytes)}</span>}
                    <span>Updated {formatRelativeTime(repo.indexedAt || repo.updatedAt)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {['completed', 'failed'].includes(repo.status) && (
                    <Button
                      size="xs"
                      variant="secondary"
                      loading={reindexingId === repo.id}
                      onClick={() => handleReindex(repo.id)}
                    >
                      <RefreshCw className="w-3 h-3" />
                      Reindex
                    </Button>
                  )}
                  <a
                    href={repo.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-md border hover:bg-[var(--bg-elevated)] transition-colors"
                    style={{
                      borderColor: 'var(--border-default)',
                      color: 'var(--text-secondary)',
                    }}
                    title="View on GitHub"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <Link to={`/repositories/${repo.id}`}>
                    <Button size="xs" variant="primary">
                      Open
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
