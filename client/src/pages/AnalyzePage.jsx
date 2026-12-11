import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Cpu, FileCode2, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { repositoriesApi } from '../services/api.js';
import { isValidGithubRepoUrl } from '../utils/format.js';
import { Button, Card, GithubIcon, Input } from '../components/ui/index.jsx';

const EXAMPLES = [
  { url: 'https://github.com/expressjs/express', desc: 'Minimalist web framework for Node.js' },
  { url: 'https://github.com/fastify/fastify', desc: 'Fast and low overhead web framework' },
  { url: 'https://github.com/sindresorhus/got', desc: 'Human-friendly HTTP request library' },
  { url: 'https://github.com/facebook/react', desc: 'Declarative UI library' },
];

const PIPELINE_STEPS = [
  {
    icon: FileCode2,
    title: '1. Tree & Source Ingestion',
    desc: 'Fetches repository metadata, resolves the default branch, filters lockfiles/binaries/dependencies, and stores source files.',
  },
  {
    icon: Cpu,
    title: '2. Semantic Chunking & Embeddings',
    desc: 'Splits functions, classes, and modules along structural boundaries with SHA-256 deduplication and pgvector embeddings.',
  },
  {
    icon: ShieldCheck,
    title: '3. Hybrid Search & Grounded Q&A',
    desc: 'Combines cosine vector similarity with PostgreSQL full-text search so every AI insight cites real files and line ranges.',
  },
];

export default function AnalyzePage() {
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      setError('Please enter a GitHub repository URL.');
      return;
    }
    if (!isValidGithubRepoUrl(trimmed)) {
      setError('Invalid format. Use https://github.com/owner/repository');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const data = await repositoriesApi.create(trimmed);
      toast.success(
        data.alreadyIndexing
          ? 'Repository found — continuing indexing'
          : 'Repository accepted for indexing'
      );
      navigate(`/repositories/${data.repository.id}`);
    } catch (err) {
      setError(err.message || 'Failed to queue repository');
      toast.error(err.message || 'Failed to queue repository');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6 fade-in">
      <div>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
          Analyze Repository
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
          Submit a public GitHub repository URL to start indexing and codebase analysis.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="analyze-page-url"
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              GitHub Repository URL
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-start">
              <Input
                id="analyze-page-url"
                type="url"
                icon={GithubIcon}
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (error) setError('');
                }}
                placeholder="https://github.com/owner/repository"
                error={error}
                disabled={loading}
                containerClassName="flex-1"
              />
              <Button type="submit" variant="primary" loading={loading} className="h-9">
                Start Analysis
                {!loading && <ArrowRight className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          <div
            className="flex items-start gap-2 rounded-md p-3 border text-xs"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-muted)',
              color: 'var(--text-secondary)',
            }}
          >
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: 'var(--success)' }} />
            <span>
              If the repository has already been indexed, submitting its URL re-runs or resumes analysis cleanly without duplicating records.
            </span>
          </div>
        </form>
      </Card>

      {/* Examples */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          Sample Public Repositories
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {EXAMPLES.map((ex) => (
            <button
              key={ex.url}
              type="button"
              onClick={() => {
                setUrl(ex.url);
                setError('');
              }}
              className="text-left p-3.5 rounded-lg border transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-default)',
              }}
            >
              <p className="text-sm font-semibold font-mono" style={{ color: 'var(--accent)' }}>
                {ex.url.replace('https://github.com/', '')}
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                {ex.desc}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Pipeline overview */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          Indexing Pipeline
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {PIPELINE_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <Card key={step.title} className="p-4">
                <Icon className="w-4 h-4 mb-2.5" style={{ color: 'var(--accent)' }} />
                <h3 className="text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                  {step.title}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {step.desc}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
