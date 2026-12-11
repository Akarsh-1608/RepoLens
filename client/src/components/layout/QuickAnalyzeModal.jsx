import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { repositoriesApi } from '../../services/api.js';
import { isValidGithubRepoUrl } from '../../utils/format.js';
import { Button, GithubIcon, Input, Modal } from '../ui/index.jsx';

const QUICK_EXAMPLES = [
  'https://github.com/expressjs/express',
  'https://github.com/fastify/fastify',
  'https://github.com/sindresorhus/got',
];

export default function QuickAnalyzeModal({ open, onClose, onRepositoryCreated }) {
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      setError('Enter a public GitHub repository URL.');
      return;
    }
    if (!isValidGithubRepoUrl(trimmed)) {
      setError('Expected format: https://github.com/owner/repository');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const data = await repositoriesApi.create(trimmed);
      toast.success(
        data.alreadyIndexing
          ? 'Repository is already indexing'
          : 'Repository queued for analysis'
      );
      setUrl('');
      onRepositoryCreated?.();
      onClose();
      navigate(`/repositories/${data.repository.id}`);
    } catch (err) {
      setError(err.message || 'Failed to queue repository');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Analyze GitHub Repository"
      subtitle="Index source files, generate semantic embeddings, and unlock codebase Q&A."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="quick-analyze-url"
            className="block text-xs font-medium mb-1.5"
            style={{ color: 'var(--text-secondary)' }}
          >
            Repository URL
          </label>
          <Input
            id="quick-analyze-url"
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
            autoFocus
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs mr-1" style={{ color: 'var(--text-muted)' }}>
            Examples:
          </span>
          {QUICK_EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setUrl(ex);
                setError('');
              }}
              className="px-2 py-1 rounded text-xs font-mono border transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
              style={{
                borderColor: 'var(--border-default)',
                color: 'var(--text-secondary)',
                backgroundColor: 'var(--bg-elevated)',
              }}
            >
              {ex.replace('https://github.com/', '')}
            </button>
          ))}
        </div>

        <div
          className="flex items-center justify-end gap-2 pt-3 border-t"
          style={{ borderColor: 'var(--border-muted)' }}
        >
          <Button variant="secondary" size="sm" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" loading={loading}>
            Analyze Repository
            {!loading && <ArrowRight className="w-3.5 h-3.5" />}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
