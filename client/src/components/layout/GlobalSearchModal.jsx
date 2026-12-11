import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, FolderGit2, ArrowRight, PlusCircle } from 'lucide-react';
import { Modal, StatusBadge, LanguagePill } from '../ui/index.jsx';

export default function GlobalSearchModal({ open, onClose, repositories = [], onOpenAnalyze }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const handleClose = () => {
    setQuery('');
    onClose();
  };

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return repositories.slice(0, 8);
    return repositories.filter(
      (r) =>
        `${r.owner}/${r.name}`.toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q) ||
        (r.language || '').toLowerCase().includes(q)
    );
  }, [repositories, query]);

  const handleSelect = (repoId) => {
    handleClose();
    navigate(`/repositories/${repoId}`);
  };

  return (
    <Modal open={open} onClose={handleClose} maxWidth="max-w-xl">
      <div className="-m-4">
        {/* Search bar */}
        <div
          className="flex items-center gap-2.5 px-4 py-3 border-b"
          style={{ borderColor: 'var(--border-default)' }}
        >
          <Search className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a repository by name, owner, or language..."
            autoFocus
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--text-muted)]"
            style={{ color: 'var(--text-primary)' }}
          />
          <kbd
            className="px-1.5 py-0.5 rounded text-[10px] font-mono border"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-muted)',
            }}
          >
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto p-2">
          {matches.length > 0 ? (
            <div className="space-y-0.5">
              {matches.map((repo) => (
                <button
                  key={repo.id}
                  onClick={() => handleSelect(repo.id)}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-md hover:bg-[var(--bg-hover)] transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FolderGit2 className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--text-secondary)' }} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium font-mono truncate" style={{ color: 'var(--text-primary)' }}>
                        {repo.owner}/{repo.name}
                      </p>
                      {repo.description && (
                        <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                          {repo.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 flex-shrink-0">
                    <LanguagePill language={repo.language} />
                    <StatusBadge status={repo.status} />
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center px-4">
              <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>
                No matching repositories
              </p>
              <p className="text-xs mb-4" style={{ color: 'var(--text-secondary)' }}>
                Analyze a new GitHub repository to add it to your workspace.
              </p>
              <button
                onClick={() => {
                  handleClose();
                  onOpenAnalyze();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border cursor-pointer hover:bg-[var(--bg-hover)]"
                style={{
                  borderColor: 'var(--border-default)',
                  color: 'var(--accent)',
                }}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Analyze a repository
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
