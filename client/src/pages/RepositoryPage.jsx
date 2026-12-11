import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  GitFork,
  GitBranch,
  RefreshCw,
  Search,
  MessageSquare,
  Folder,
  File,
  Code2,
  AlertCircle,
  ExternalLink,
  Layers,
  ShieldAlert,
  CheckCircle2,
  Lightbulb,
  Sparkles,
  ChevronDown,
  ChevronRight,
  GitCommit,
  FolderTree,
  PanelLeft,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';
import { repositoriesApi, filesApi, askApi } from '../services/api.js';
import {
  formatBytes,
  formatCompactNumber,
  formatRelativeTime,
  getLanguageColor,
} from '../utils/format.js';
import {
  StatusBadge,
  ProgressBar,
  Button,
  Card,
  Skeleton,
  EmptyState,
  LanguagePill,
  Tag,
  Spinner,
} from '../components/ui/index.jsx';
import FileTree from '../components/FileTree.jsx';
import SearchPanel from '../components/SearchPanel.jsx';
import ChatPanel from '../components/ChatPanel.jsx';
import CodeViewer from '../components/CodeViewer.jsx';

const TABS = [
  { id: 'overview', label: 'Overview', icon: Code2 },
  { id: 'files', label: 'Files', icon: Folder },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'ask', label: 'Ask AI', icon: MessageSquare },
];

const INSIGHT_SECTIONS = [
  {
    id: 'architecture',
    title: 'Architecture & Module Flow',
    icon: Layers,
    tone: 'accent',
    prompt:
      'Provide a concise, structured architectural overview of this repository: main entry points, core modules/layers, data flow, and key external dependencies. Cite specific files and line numbers.',
  },
  {
    id: 'quality',
    title: 'Code Quality & Patterns',
    icon: CheckCircle2,
    tone: 'success',
    prompt:
      'Evaluate the code quality and engineering patterns in this repository: separation of concerns, error handling consistency, input validation, and maintainability. Cite specific files and line numbers.',
  },
  {
    id: 'issues',
    title: 'Potential Issues & Risks',
    icon: ShieldAlert,
    tone: 'warning',
    prompt:
      'Identify potential technical issues, edge cases, error-handling gaps, security considerations, or performance bottlenecks visible in the indexed source code. Cite specific files and line numbers.',
  },
  {
    id: 'recommendations',
    title: 'Engineering Recommendations',
    icon: Lightbulb,
    tone: 'accent',
    prompt:
      'Based strictly on the indexed source code, provide prioritized, actionable engineering recommendations to improve reliability, clarity, or performance. Cite specific files and line numbers.',
  },
];

function getInsightsCacheKey(repoId, commitSha) {
  return `repolens-insights:${repoId}:${commitSha || 'latest'}`;
}

export default function RepositoryPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get('tab');
  const activeTab = TABS.some((t) => t.id === tabParam) ? tabParam : 'overview';

  const setActiveTab = (tabId) => {
    setSearchParams(tabId === 'overview' ? {} : { tab: tabId }, { replace: true });
  };

  const [repo, setRepo] = useState(null);
  const [job, setJob] = useState(null);
  const [files, setFiles] = useState([]);
  const [filesTotal, setFilesTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [reindexing, setReindexing] = useState(false);
  const [mobileTreeOpen, setMobileTreeOpen] = useState(true);

  const fetchRepo = useCallback(async () => {
    try {
      const data = await repositoriesApi.get(id);
      setRepo(data.repository);
      setJob(data.job);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchRepo();
  }, [fetchRepo]);

  const repoStatus = repo?.status;
  const commitSha = repo?.indexedCommitSha;

  // Poll while indexing
  useEffect(() => {
    if (!repoStatus || !['queued', 'processing', 'pending'].includes(repoStatus)) return;
    const interval = setInterval(fetchRepo, 3000);
    return () => clearInterval(interval);
  }, [repoStatus, fetchRepo]);

  // Fetch file list once completed
  useEffect(() => {
    if (repoStatus !== 'completed') return;
    let cancelled = false;
    filesApi
      .list(id, { limit: 500, offset: 0 })
      .then((data) => {
        if (!cancelled) {
          setFiles(data.files || []);
          setFilesTotal(data.total ?? (data.files || []).length);
        }
      })
      .catch(() => {
        // Non-blocking
      });
    return () => {
      cancelled = true;
    };
  }, [id, repoStatus, commitSha]);

  const handleReindex = async () => {
    setReindexing(true);
    try {
      await repositoriesApi.reindex(id);
      toast.success('Reindexing scheduled');
      await fetchRepo();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setReindexing(false);
    }
  };

  const handleOpenFile = (fileObj) => {
    setSelectedFile(fileObj);
    setMobileTreeOpen(false);
    setActiveTab('files');
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-4 w-96" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !repo) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <Card>
          <EmptyState
            icon={AlertCircle}
            title="Repository not found"
            description={error || 'This repository does not exist or could not be loaded.'}
            action={
              <Button variant="secondary" size="sm" onClick={() => navigate('/')}>
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Dashboard
              </Button>
            }
          />
        </Card>
      </div>
    );
  }

  const isIndexing = ['queued', 'processing', 'pending'].includes(repo.status);
  const isCompleted = repo.status === 'completed';
  const isFailed = repo.status === 'failed';

  return (
    <div className="min-h-full flex flex-col fade-in">
      {/* Repository Header */}
      <div
        className="border-b px-4 sm:px-6 py-5"
        style={{
          borderColor: 'var(--border-default)',
          backgroundColor: 'var(--bg-secondary)',
        }}
      >
        <div className="max-w-7xl mx-auto space-y-3">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <Link to="/repositories" className="hover:underline inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              Repositories
            </Link>
            <span>/</span>
            <span className="font-mono truncate" style={{ color: 'var(--text-primary)' }}>
              {repo.owner}/{repo.name}
            </span>
          </div>

          {/* Title + Actions */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="min-w-0 space-y-2">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-lg sm:text-xl font-semibold font-mono break-all" style={{ color: 'var(--text-primary)' }}>
                  <a
                    href={repo.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                    style={{ color: 'var(--accent)' }}
                  >
                    {repo.owner}/{repo.name}
                  </a>
                </h1>
                <StatusBadge status={repo.status} />
              </div>

              {repo.description && (
                <p className="text-sm max-w-3xl leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {repo.description}
                </p>
              )}

              <div
                className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs pt-0.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                <LanguagePill language={repo.language} />
                {repo.stars > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
                    {formatCompactNumber(repo.stars)} stars
                  </span>
                )}
                {repo.forks > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <GitFork className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
                    {formatCompactNumber(repo.forks)} forks
                  </span>
                )}
                {repo.defaultBranch && (
                  <span className="inline-flex items-center gap-1 font-mono">
                    <GitBranch className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
                    {repo.defaultBranch}
                  </span>
                )}
                {repo.indexedCommitSha && (
                  <span className="inline-flex items-center gap-1 font-mono">
                    <GitCommit className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
                    {repo.indexedCommitSha.slice(0, 7)}
                  </span>
                )}
                {repo.indexedAt && (
                  <span style={{ color: 'var(--text-muted)' }}>
                    Indexed {formatRelativeTime(repo.indexedAt)}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              {(isCompleted || isFailed) && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleReindex}
                  loading={reindexing}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reindex
                </Button>
              )}
              <a href={repo.githubUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="secondary" size="sm">
                  <ExternalLink className="w-3.5 h-3.5" />
                  GitHub
                </Button>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Indexing Progress Banner */}
      {isIndexing && (
        <div
          className="border-b px-4 sm:px-6 py-3.5"
          style={{
            borderColor: 'var(--border-default)',
            backgroundColor: 'var(--accent-subtle)',
          }}
        >
          <div className="max-w-7xl mx-auto flex items-center gap-3.5">
            <Spinner size="md" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {repo.status === 'queued'
                    ? 'Queued for indexing...'
                    : repo.status === 'pending'
                      ? 'Preparing indexing pipeline...'
                      : 'Fetching source files and generating embeddings...'}
                </p>
                <span className="text-xs font-mono font-semibold" style={{ color: 'var(--accent)' }}>
                  {job?.progress || 0}%
                </span>
              </div>
              <ProgressBar progress={job?.progress || 0} />
              {job?.total_files > 0 && (
                <p className="text-[11px] mt-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {job.processed_files || 0} / {job.total_files} files processed
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Failed Banner */}
      {isFailed && (
        <div
          className="border-b px-4 sm:px-6 py-3.5"
          style={{
            borderColor: 'var(--error-border)',
            backgroundColor: 'var(--error-subtle)',
          }}
        >
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'var(--error)' }} />
              <div>
                <p className="text-xs font-semibold" style={{ color: 'var(--error)' }}>
                  Repository indexing failed
                </p>
                {job?.error_message && (
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {job.error_message}
                  </p>
                )}
              </div>
            </div>
            <Button variant="danger" size="sm" onClick={handleReindex} loading={reindexing}>
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Indexing
            </Button>
          </div>
        </div>
      )}

      {/* GitHub-style Underline Tabs */}
      <div
        className="border-b px-4 sm:px-6 sticky top-14 z-30"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderColor: 'var(--border-default)',
        }}
      >
        <div className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto">
          {TABS.map((tab) => {
            const disabled = !isCompleted && ['files', 'search', 'ask'].includes(tab.id);
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => !disabled && setActiveTab(tab.id)}
                disabled={disabled}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  borderColor: active ? 'var(--accent)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                }}
              >
                <Icon className="w-4 h-4" style={{ color: active ? 'var(--accent)' : undefined }} />
                <span>{tab.label}</span>
                {tab.id === 'files' && isCompleted && filesTotal > 0 && (
                  <span
                    className="px-1.5 py-0.5 rounded-full text-[10px] font-mono"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {filesTotal}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'overview' && (
          <OverviewTab
            key={getInsightsCacheKey(repo.id, repo.indexedCommitSha)}
            repo={repo}
            job={job}
            files={files}
            filesTotal={filesTotal}
            onTabChange={setActiveTab}
            onOpenFile={handleOpenFile}
          />
        )}

        {activeTab === 'files' && isCompleted && (
          <div className="space-y-3 fade-in">
            {/* Mobile toggle */}
            <div className="flex lg:hidden items-center justify-between">
              <Button
                size="xs"
                variant="secondary"
                onClick={() => setMobileTreeOpen((v) => !v)}
              >
                <PanelLeft className="w-3.5 h-3.5" />
                {mobileTreeOpen ? 'Hide File Tree' : 'Browse Files'}
              </Button>
              {selectedFile && (
                <span className="text-xs font-mono truncate max-w-[60%]" style={{ color: 'var(--text-secondary)' }}>
                  {selectedFile.path}
                </span>
              )}
            </div>

            <div className="flex flex-col lg:flex-row gap-4 lg:h-[72vh]">
              <FileTree
                repoId={id}
                files={files.length > 0 ? files : undefined}
                totalCount={filesTotal || undefined}
                onFileSelect={(f) => {
                  setSelectedFile(f);
                  setMobileTreeOpen(false);
                }}
                selectedFile={selectedFile}
                className={`${mobileTreeOpen ? 'h-72' : 'hidden'} lg:flex lg:h-full lg:w-72 flex-shrink-0`}
              />

              <div className="flex-1 min-w-0 min-h-[420px] lg:h-full">
                {selectedFile ? (
                  <CodeViewer file={selectedFile} repo={repo} />
                ) : (
                  <Card className="h-full flex items-center justify-center">
                    <EmptyState
                      icon={File}
                      title="Select a file to inspect"
                      description="Choose a file from the repository tree or use the filter input to jump directly to any path."
                    />
                  </Card>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'search' && isCompleted && (
          <SearchPanel repoId={id} repo={repo} onOpenFile={handleOpenFile} />
        )}

        {activeTab === 'ask' && isCompleted && (
          <ChatPanel repoId={id} repo={repo} onOpenFile={handleOpenFile} />
        )}
      </div>
    </div>
  );
}

function OverviewTab({ repo, job, files, filesTotal, onTabChange, onOpenFile }) {
  const isCompleted = repo.status === 'completed';

  // Derive real language distribution & top directories from indexed files
  const languageStats = useMemo(() => {
    if (!files || files.length === 0) return [];
    const counts = new Map();
    for (const f of files) {
      const lang = f.language || 'Other';
      const current = counts.get(lang) || { language: lang, count: 0, bytes: 0 };
      current.count += 1;
      current.bytes += f.size_bytes || 0;
      counts.set(lang, current);
    }
    const totalCount = files.length;
    return Array.from(counts.values())
      .sort((a, b) => b.count - a.count)
      .map((item) => ({
        ...item,
        pct: Math.round((item.count / totalCount) * 1000) / 10,
      }));
  }, [files]);

  const topDirectories = useMemo(() => {
    if (!files || files.length === 0) return [];
    const dirs = new Map();
    for (const f of files) {
      const parts = f.path.split('/');
      const top = parts.length > 1 ? parts[0] : '(root)';
      dirs.set(top, (dirs.get(top) || 0) + 1);
    }
    return Array.from(dirs.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [files]);

  const keyFiles = useMemo(() => {
    if (!files || files.length === 0) return [];
    const priorityNames = ['package.json', 'README.md', 'tsconfig.json', 'pyproject.toml', 'Cargo.toml', 'go.mod'];
    const sorted = [...files].sort((a, b) => {
      const aPri = priorityNames.includes(a.path) ? 0 : 1;
      const bPri = priorityNames.includes(b.path) ? 0 : 1;
      if (aPri !== bPri) return aPri - bPri;
      return (b.size_bytes || 0) - (a.size_bytes || 0);
    });
    return sorted.slice(0, 6);
  }, [files]);

  // Structured AI Insights state (backed by real askApi.ask)
  const cacheKey = getInsightsCacheKey(repo.id, repo.indexedCommitSha);
  const [insights, setInsights] = useState(() => {
    try {
      const cached = localStorage.getItem(cacheKey);
      return cached ? JSON.parse(cached) : {};
    } catch {
      return {};
    }
  });
  const [generatingId, setGeneratingId] = useState(null);
  const [expandedSections, setExpandedSections] = useState({
    architecture: true,
    quality: true,
    issues: true,
    recommendations: true,
  });

  const saveInsight = (sectionId, data) => {
    setInsights((prev) => {
      const next = { ...prev, [sectionId]: data };
      try {
        localStorage.setItem(cacheKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const generateSection = async (section) => {
    setGeneratingId(section.id);
    try {
      const res = await askApi.ask(repo.id, section.prompt);
      saveInsight(section.id, {
        answer: res.answer,
        citations: res.citations || [],
        generatedAt: new Date().toISOString(),
        warning: res.warning,
      });
      setExpandedSections((prev) => ({ ...prev, [section.id]: true }));
    } catch (err) {
      toast.error(`Failed to analyze ${section.title}: ${err.message}`);
    } finally {
      setGeneratingId(null);
    }
  };

  const generateAllInsights = async () => {
    for (const section of INSIGHT_SECTIONS) {
      await generateSection(section);
    }
    toast.success('Structured AI analysis complete');
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Summary KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="p-4">
          <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Files Indexed
          </p>
          <p className="text-xl font-semibold mt-1 tabular-nums" style={{ color: 'var(--text-primary)' }}>
            {(repo.fileCount || filesTotal || 0).toLocaleString()}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Indexed Size
          </p>
          <p className="text-xl font-semibold mt-1 tabular-nums" style={{ color: 'var(--text-primary)' }}>
            {repo.totalSizeBytes ? formatBytes(repo.totalSizeBytes) : '—'}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Primary Language
          </p>
          <p className="text-xl font-semibold mt-1 truncate" style={{ color: 'var(--text-primary)' }}>
            {repo.language || (languageStats[0]?.language ?? 'Mixed')}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Snapshot Commit
          </p>
          <p className="text-xl font-semibold font-mono mt-1" style={{ color: 'var(--text-primary)' }}>
            {repo.indexedCommitSha ? repo.indexedCommitSha.slice(0, 7) : '—'}
          </p>
        </Card>
      </div>

      {/* Quick tools */}
      {isCompleted && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => onTabChange('files')}
            className="p-4 rounded-lg border text-left transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)' }}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <FolderTree className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Repository Explorer
              </span>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Browse the file hierarchy with syntax-highlighted previews.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('search')}
            className="p-4 rounded-lg border text-left transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)' }}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <Search className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Hybrid Code Search
              </span>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Run vector semantic and keyword queries across all chunks.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('ask')}
            className="p-4 rounded-lg border text-left transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)' }}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <MessageSquare className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Ask AI Q&A
              </span>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Ask technical questions grounded with file and line citations.
            </p>
          </button>
        </div>
      )}

      {/* Language composition & structure (from real indexed files) */}
      {isCompleted && files.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Language & Technology Breakdown
              </h2>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Based on {files.length.toLocaleString()} indexed files
              </span>
            </div>

            {/* Stacked GitHub language bar */}
            <div className="h-2.5 w-full rounded-full overflow-hidden flex gap-0.5">
              {languageStats.slice(0, 8).map((item) => (
                <div
                  key={item.language}
                  style={{
                    width: `${Math.max(item.pct, 1.5)}%`,
                    backgroundColor: getLanguageColor(item.language),
                  }}
                  title={`${item.language}: ${item.pct}% (${item.count} files)`}
                />
              ))}
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {languageStats.slice(0, 8).map((item) => (
                <div key={item.language} className="flex items-center gap-1.5 text-xs">
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: getLanguageColor(item.language) }}
                  />
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                    {item.language}
                  </span>
                  <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {item.pct}% ({item.count})
                  </span>
                </div>
              ))}
            </div>

            {topDirectories.length > 0 && (
              <div className="pt-3 border-t" style={{ borderColor: 'var(--border-muted)' }}>
                <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                  Top Directories
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {topDirectories.map(([dir, count]) => (
                    <Tag key={dir}>
                      <span className="font-mono">{dir}</span>
                      <span style={{ color: 'var(--text-muted)' }}>· {count}</span>
                    </Tag>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Key files quick jump */}
          <Card padding={false} className="overflow-hidden">
            <div
              className="px-4 py-3 border-b"
              style={{
                borderColor: 'var(--border-default)',
                backgroundColor: 'var(--bg-secondary)',
              }}
            >
              <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Notable Files
              </h2>
            </div>
            <div className="divide-y" style={{ borderColor: 'var(--border-muted)' }}>
              {keyFiles.map((file) => (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => onOpenFile(file)}
                  className="w-full flex items-center justify-between gap-2 px-4 py-2.5 text-xs hover:bg-[var(--bg-hover)] transition-colors text-left cursor-pointer"
                  style={{ borderColor: 'var(--border-muted)' }}
                >
                  <span className="font-mono truncate" style={{ color: 'var(--accent)' }}>
                    {file.path}
                  </span>
                  <span className="flex-shrink-0 tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {formatBytes(file.size_bytes)}
                  </span>
                </button>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Structured AI-Generated Insights */}
      {isCompleted && (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Structured AI Repository Insights
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                Generate grounded analysis reports directly from the indexed source code via the backend Q&A engine.
              </p>
            </div>
            <Button
              size="sm"
              variant="primary"
              onClick={generateAllInsights}
              loading={generatingId !== null}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {Object.keys(insights).length > 0 ? 'Refresh All Insights' : 'Generate AI Insights'}
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {INSIGHT_SECTIONS.map((section) => {
              const Icon = section.icon;
              const entry = insights[section.id];
              const isExpanded = expandedSections[section.id];
              const isBusy = generatingId === section.id;

              return (
                <Card key={section.id} padding={false} className="overflow-hidden">
                  <div
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b"
                    style={{
                      borderColor: isExpanded && entry ? 'var(--border-default)' : 'transparent',
                      backgroundColor: 'var(--bg-secondary)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSections((prev) => ({
                          ...prev,
                          [section.id]: !prev[section.id],
                        }))
                      }
                      className="flex items-center gap-2.5 text-left cursor-pointer"
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                      ) : (
                        <ChevronRight className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                      )}
                      <Icon className="w-4 h-4" style={{ color: `var(--${section.tone})` }} />
                      <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {section.title}
                      </span>
                      {entry?.generatedAt && (
                        <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          · Generated {formatRelativeTime(entry.generatedAt)}
                        </span>
                      )}
                    </button>

                    <Button
                      size="xs"
                      variant="secondary"
                      loading={isBusy}
                      disabled={generatingId !== null && !isBusy}
                      onClick={() => generateSection(section)}
                    >
                      {entry ? 'Regenerate' : 'Analyze'}
                    </Button>
                  </div>

                  {isExpanded && (
                    <div className="p-4">
                      {isBusy ? (
                        <div className="flex items-center gap-2.5 text-xs py-3" style={{ color: 'var(--text-secondary)' }}>
                          <Spinner size="xs" />
                          <span>Analyzing indexed code for {section.title.toLowerCase()}...</span>
                        </div>
                      ) : entry ? (
                        <div className="space-y-3">
                          <div className="rl-markdown">
                            <ReactMarkdown>{entry.answer}</ReactMarkdown>
                          </div>
                          {entry.citations?.length > 0 && (
                            <div
                              className="pt-3 border-t flex flex-wrap gap-1.5"
                              style={{ borderColor: 'var(--border-muted)' }}
                            >
                              <span className="text-[11px] mr-1 self-center" style={{ color: 'var(--text-muted)' }}>
                                Sources:
                              </span>
                              {entry.citations.map((c, idx) => (
                                <button
                                  key={`${c.filePath}-${c.startLine}-${idx}`}
                                  type="button"
                                  onClick={() => onOpenFile({ path: c.filePath })}
                                  className="px-2 py-0.5 rounded border text-[11px] font-mono hover:bg-[var(--bg-hover)] cursor-pointer"
                                  style={{
                                    borderColor: 'var(--border-default)',
                                    backgroundColor: 'var(--bg-secondary)',
                                    color: 'var(--accent)',
                                  }}
                                >
                                  {c.filePath}:{c.startLine}–{c.endLine}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          Click <strong>Analyze</strong> to run a grounded AI inspection for {section.title.toLowerCase()}.
                        </p>
                      )}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Indexing Job Details */}
      {job && (
        <Card className="space-y-3">
          <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Latest Indexing Job
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <p style={{ color: 'var(--text-muted)' }}>Status</p>
              <p className="font-medium mt-0.5 capitalize" style={{ color: 'var(--text-primary)' }}>
                {job.status}
              </p>
            </div>
            <div>
              <p style={{ color: 'var(--text-muted)' }}>Progress</p>
              <p className="font-medium font-mono mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {job.progress}%
              </p>
            </div>
            <div>
              <p style={{ color: 'var(--text-muted)' }}>Total Files</p>
              <p className="font-medium tabular-nums mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {job.total_files ?? '—'}
              </p>
            </div>
            <div>
              <p style={{ color: 'var(--text-muted)' }}>Processed</p>
              <p className="font-medium tabular-nums mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {job.processed_files ?? '—'}
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
