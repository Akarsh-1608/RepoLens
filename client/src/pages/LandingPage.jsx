import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  FolderGit2,
  CheckCircle2,
  FileCode2,
  Activity,
  Star,
  GitFork,
  Clock,
  ExternalLink,
  Search,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { repositoriesApi } from '../services/api.js';
import {
  formatBytes,
  formatCompactNumber,
  formatRelativeTime,
  isValidGithubRepoUrl,
} from '../utils/format.js';
import {
  Button,
  Card,
  EmptyState,
  GithubIcon,
  Input,
  LanguagePill,
  Skeleton,
  StatusBadge,
} from '../components/ui/index.jsx';

const EXAMPLE_REPOS = [
  { url: 'https://github.com/expressjs/express', label: 'expressjs/express' },
  { url: 'https://github.com/facebook/react', label: 'facebook/react' },
  { url: 'https://github.com/sindresorhus/got', label: 'sindresorhus/got' },
  { url: 'https://github.com/fastify/fastify', label: 'fastify/fastify' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [urlError, setUrlError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [repos, setRepos] = useState([]);
  const [totalRepos, setTotalRepos] = useState(0);
  const [loadingRepos, setLoadingRepos] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const loadRepositories = useCallback(async () => {
    try {
      const data = await repositoriesApi.list({ limit: 50, offset: 0 });
      setRepos(data.repositories || []);
      setTotalRepos(data.total ?? (data.repositories || []).length);
      setFetchError(null);
    } catch (err) {
      setFetchError(err.message);
    } finally {
      setLoadingRepos(false);
    }
  }, []);

  useEffect(() => {
    loadRepositories();
  }, [loadRepositories]);

  // Poll automatically when any repository is queued or processing
  useEffect(() => {
    const hasActive = repos.some((r) => ['queued', 'processing', 'pending'].includes(r.status));
    if (!hasActive) return;
    const timer = setInterval(loadRepositories, 4000);
    return () => clearInterval(timer);
  }, [repos, loadRepositories]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      setUrlError('Please enter a GitHub repository URL.');
      return;
    }
    if (!isValidGithubRepoUrl(trimmed)) {
      setUrlError('Invalid URL. Expected format: https://github.com/owner/repository');
      return;
    }

    setUrlError('');
    setSubmitting(true);
    try {
      const data = await repositoriesApi.create(trimmed);
      toast.success(
        data.alreadyIndexing
          ? 'Repository found — indexing in progress'
          : 'Repository queued for analysis'
      );
      navigate(`/repositories/${data.repository.id}`);
    } catch (err) {
      setUrlError(err.message || 'Failed to add repository');
      toast.error(err.message || 'Failed to add repository');
    } finally {
      setSubmitting(false);
    }
  };

  const indexedCount = repos.filter((r) => r.status === 'completed').length;
  const activeCount = repos.filter((r) => ['queued', 'processing', 'pending'].includes(r.status)).length;
  const totalFiles = repos.reduce((sum, r) => sum + (r.fileCount || 0), 0);

  const recentRepos = repos.slice(0, 6);
  const recentActivity = [...repos]
    .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
    .slice(0, 6);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 fade-in">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Dashboard
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Index public GitHub repositories, inspect source trees, and run grounded semantic code intelligence.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/repositories">
            <Button variant="secondary" size="sm">
              <FolderGit2 className="w-3.5 h-3.5" />
              All Repositories
            </Button>
          </Link>
          <Link to="/docs">
            <Button variant="ghost" size="sm">
              <BookOpen className="w-3.5 h-3.5" />
              Docs
            </Button>
          </Link>
        </div>
      </div>

      {/* Prominent Repository Analysis Input */}
      <Card>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Analyze a GitHub Repository
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                Paste any public GitHub URL to fetch files, build vector + full-text indexes, and enable AI Q&A.
              </p>
            </div>
            <span
              className="text-[11px] font-mono px-2 py-0.5 rounded border self-start sm:self-auto"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-muted)',
              }}
            >
              Public repositories only
            </span>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-start gap-2.5">
            <Input
              id="repo-url-input"
              type="url"
              icon={GithubIcon}
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (urlError) setUrlError('');
              }}
              placeholder="https://github.com/owner/repository"
              error={urlError}
              disabled={submitting}
              containerClassName="flex-1"
            />
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={submitting}
              className="sm:w-auto w-full h-9"
            >
              Analyze Repository
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-xs mr-1" style={{ color: 'var(--text-muted)' }}>
              Quick try:
            </span>
            {EXAMPLE_REPOS.map((item) => (
              <button
                key={item.url}
                type="button"
                onClick={() => {
                  setUrl(item.url);
                  setUrlError('');
                }}
                className="px-2 py-1 rounded-md text-xs font-mono border transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
                style={{
                  borderColor: 'var(--border-default)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-secondary)',
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Statistics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="Repositories"
          value={loadingRepos ? null : totalRepos.toLocaleString()}
          icon={FolderGit2}
          hint="Tracked in workspace"
        />
        <StatCard
          label="Indexed & Ready"
          value={loadingRepos ? null : indexedCount.toLocaleString()}
          icon={CheckCircle2}
          accent="var(--success)"
          hint="Available for search & Q&A"
        />
        <StatCard
          label="Source Files Indexed"
          value={loadingRepos ? null : formatCompactNumber(totalFiles)}
          icon={FileCode2}
          accent="var(--accent)"
          hint="Across indexed repositories"
        />
        <StatCard
          label="Active Jobs"
          value={loadingRepos ? null : activeCount.toLocaleString()}
          icon={Activity}
          accent={activeCount > 0 ? 'var(--warning)' : 'var(--text-secondary)'}
          hint={activeCount > 0 ? 'Currently indexing' : 'Queue idle'}
        />
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recently Analyzed Repositories (2/3 width on xl) */}
        <div className="xl:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Recently Analyzed Repositories
            </h2>
            {repos.length > 0 && (
              <Link
                to="/repositories"
                className="text-xs font-medium hover:underline"
                style={{ color: 'var(--accent)' }}
              >
                View all ({totalRepos})
              </Link>
            )}
          </div>

          <Card padding={false} className="overflow-hidden">
            {loadingRepos ? (
              <div className="p-4 space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between gap-4 py-2">
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-48" />
                      <Skeleton className="h-3 w-72" />
                    </div>
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </div>
                ))}
              </div>
            ) : fetchError ? (
              <EmptyState
                compact
                icon={AlertCircle}
                title="Unable to load repositories"
                description={fetchError}
                action={
                  <Button size="sm" variant="secondary" onClick={loadRepositories}>
                    Retry
                  </Button>
                }
              />
            ) : recentRepos.length === 0 ? (
              <EmptyState
                icon={FolderGit2}
                title="No repositories analyzed yet"
                description="Paste a public GitHub repository URL above to index its source code and explore it with RepoLens."
              />
            ) : (
              <div className="divide-y" style={{ borderColor: 'var(--border-muted)' }}>
                {recentRepos.map((repo) => (
                  <div
                    key={repo.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-[var(--bg-hover)] transition-colors"
                    style={{ borderColor: 'var(--border-muted)' }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <Link
                          to={`/repositories/${repo.id}`}
                          className="text-sm font-semibold font-mono hover:underline truncate max-w-full"
                          style={{ color: 'var(--accent)' }}
                        >
                          {repo.owner}/{repo.name}
                        </Link>
                        <StatusBadge status={repo.status} />
                      </div>
                      {repo.description && (
                        <p
                          className="text-xs mt-1 line-clamp-1"
                          style={{ color: 'var(--text-secondary)' }}
                        >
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
                        {repo.fileCount > 0 && (
                          <span>{repo.fileCount.toLocaleString()} files</span>
                        )}
                        {repo.totalSizeBytes > 0 && (
                          <span>{formatBytes(repo.totalSizeBytes)}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <a
                        href={repo.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${repo.owner}/${repo.name} on GitHub`}
                        className="p-1.5 rounded-md border hover:bg-[var(--bg-elevated)] transition-colors"
                        style={{
                          borderColor: 'var(--border-default)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <Link to={`/repositories/${repo.id}`}>
                        <Button size="xs" variant="secondary">
                          {repo.status === 'completed' ? 'Explore' : 'Inspect'}
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right column: Recent Activity & Quick Access */}
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Recent Activity
              </h2>
              <Link
                to="/history"
                className="text-xs font-medium hover:underline"
                style={{ color: 'var(--accent)' }}
              >
                Full history
              </Link>
            </div>

            <Card padding={false} className="overflow-hidden">
              {loadingRepos ? (
                <div className="p-4 space-y-3">
                  {[...Array(4)].map((_, i) => (
                    <Skeleton key={i} className="h-9 w-full" />
                  ))}
                </div>
              ) : recentActivity.length === 0 ? (
                <EmptyState
                  compact
                  icon={Clock}
                  title="No activity yet"
                  description="Indexing events and status updates will appear here."
                />
              ) : (
                <div className="divide-y" style={{ borderColor: 'var(--border-muted)' }}>
                  {recentActivity.map((repo) => (
                    <Link
                      key={repo.id}
                      to={`/repositories/${repo.id}`}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[var(--bg-hover)] transition-colors"
                      style={{ borderColor: 'var(--border-muted)' }}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium font-mono truncate" style={{ color: 'var(--text-primary)' }}>
                          {repo.owner}/{repo.name}
                        </p>
                        <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          {repo.status === 'completed'
                            ? `Indexed ${repo.fileCount || 0} files`
                            : repo.status === 'failed'
                              ? 'Indexing failed'
                              : `Status: ${repo.status}`}
                        </p>
                      </div>
                      <span className="text-[11px] flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
                        {formatRelativeTime(repo.indexedAt || repo.updatedAt || repo.createdAt)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Quick Jump to Indexed Repo */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Quick Access
            </h2>
            <Card className="space-y-2.5">
              <Link
                to="/analyze"
                className="flex items-center justify-between p-2.5 rounded-md border hover:bg-[var(--bg-hover)] transition-colors"
                style={{ borderColor: 'var(--border-default)' }}
              >
                <span className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                  <GithubIcon className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                  Index a new GitHub repository
                </span>
                <ArrowRight className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
              </Link>
              {repos.find((r) => r.status === 'completed') && (
                <Link
                  to={`/repositories/${repos.find((r) => r.status === 'completed').id}?tab=search`}
                  className="flex items-center justify-between p-2.5 rounded-md border hover:bg-[var(--bg-hover)] transition-colors"
                  style={{ borderColor: 'var(--border-default)' }}
                >
                  <span className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                    <Search className="w-3.5 h-3.5" style={{ color: 'var(--success)' }} />
                    Search latest indexed codebase
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
                </Link>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, accent, hint }) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
          {label}
        </span>
        <Icon className="w-4 h-4 flex-shrink-0" style={{ color: accent || 'var(--text-muted)' }} />
      </div>
      {value === null ? (
        <Skeleton className="h-7 w-16 mb-1" />
      ) : (
        <p className="text-2xl font-semibold tracking-tight tabular-nums" style={{ color: 'var(--text-primary)' }}>
          {value}
        </p>
      )}
      {hint && (
        <p className="text-[11px] mt-1" style={{ color: 'var(--text-muted)' }}>
          {hint}
        </p>
      )}
    </Card>
  );
}
