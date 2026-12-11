import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { History, RefreshCw, AlertCircle, GitCommit } from 'lucide-react';
import toast from 'react-hot-toast';
import { repositoriesApi } from '../services/api.js';
import { formatBytes, formatRelativeTime } from '../utils/format.js';
import {
  Button,
  Card,
  EmptyState,
  Skeleton,
  StatusBadge,
} from '../components/ui/index.jsx';

export default function HistoryPage() {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reindexingId, setReindexingId] = useState(null);

  const loadHistory = useCallback(async () => {
    try {
      const data = await repositoriesApi.list({ limit: 100, offset: 0 });
      const sorted = [...(data.repositories || [])].sort(
        (a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
      );
      setRepos(sorted);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleRetry = async (id) => {
    setReindexingId(id);
    try {
      await repositoriesApi.reindex(id);
      toast.success('Reindexing scheduled');
      await loadHistory();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setReindexingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5 fade-in">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Analysis History
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Audit log of repository indexing runs, commit snapshots, and ingestion status.
          </p>
        </div>
        <Button size="sm" variant="secondary" onClick={loadHistory}>
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </Button>
      </div>

      <Card padding={false} className="overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : error ? (
          <EmptyState
            icon={AlertCircle}
            title="Unable to load analysis history"
            description={error}
            action={
              <Button size="sm" variant="secondary" onClick={loadHistory}>
                Retry
              </Button>
            }
          />
        ) : repos.length === 0 ? (
          <EmptyState
            icon={History}
            title="No analysis runs recorded"
            description="Submit a GitHub repository to begin building your analysis history."
            action={
              <Link to="/analyze">
                <Button size="sm" variant="primary">
                  Analyze Repository
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr
                  className="border-b text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    borderColor: 'var(--border-default)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <th className="py-2.5 px-4">Repository</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 hidden md:table-cell">Branch / Commit</th>
                  <th className="py-2.5 px-4 hidden sm:table-cell">Files</th>
                  <th className="py-2.5 px-4 hidden lg:table-cell">Size</th>
                  <th className="py-2.5 px-4">Updated</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y text-xs" style={{ borderColor: 'var(--border-muted)' }}>
                {repos.map((repo) => (
                  <tr
                    key={repo.id}
                    className="hover:bg-[var(--bg-hover)] transition-colors"
                    style={{ borderColor: 'var(--border-muted)' }}
                  >
                    <td className="py-3 px-4">
                      <Link
                        to={`/repositories/${repo.id}`}
                        className="font-mono font-semibold hover:underline"
                        style={{ color: 'var(--accent)' }}
                      >
                        {repo.owner}/{repo.name}
                      </Link>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={repo.status} />
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell font-mono" style={{ color: 'var(--text-secondary)' }}>
                      <span className="inline-flex items-center gap-1.5">
                        <GitCommit className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
                        {repo.defaultBranch || 'main'}
                        {repo.indexedCommitSha && (
                          <span style={{ color: 'var(--text-muted)' }}>
                            @{repo.indexedCommitSha.slice(0, 7)}
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="py-3 px-4 hidden sm:table-cell tabular-nums" style={{ color: 'var(--text-primary)' }}>
                      {repo.fileCount ? repo.fileCount.toLocaleString() : '—'}
                    </td>
                    <td className="py-3 px-4 hidden lg:table-cell tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                      {repo.totalSizeBytes ? formatBytes(repo.totalSizeBytes) : '—'}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                      {formatRelativeTime(repo.indexedAt || repo.updatedAt || repo.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {repo.status === 'failed' && (
                          <Button
                            size="xs"
                            variant="danger"
                            loading={reindexingId === repo.id}
                            onClick={() => handleRetry(repo.id)}
                          >
                            Retry
                          </Button>
                        )}
                        <Link to={`/repositories/${repo.id}`}>
                          <Button size="xs" variant="secondary">
                            View
                          </Button>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
