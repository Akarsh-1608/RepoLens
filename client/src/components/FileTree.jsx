import { useState, useEffect, useMemo } from 'react';
import {
  ChevronRight,
  ChevronDown,
  File,
  Folder,
  FolderOpen,
  Search,
  X,
  ChevronsUpDown,
} from 'lucide-react';
import clsx from 'clsx';
import { filesApi } from '../services/api.js';
import { getLanguageColor } from '../utils/format.js';
import { Skeleton } from './ui/index.jsx';

function buildTree(files) {
  const root = { children: {} };
  for (const file of files) {
    const parts = file.path.split('/');
    let node = root;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!node.children[parts[i]]) {
        node.children[parts[i]] = {
          name: parts[i],
          isDir: true,
          children: {},
          path: parts.slice(0, i + 1).join('/'),
        };
      }
      node = node.children[parts[i]];
    }
    const filename = parts[parts.length - 1];
    node.children[filename] = {
      name: filename,
      isDir: false,
      path: file.path,
      language: file.language,
      size_bytes: file.size_bytes,
    };
  }
  return root;
}

function sortNodes(nodes) {
  return Object.values(nodes).sort((a, b) => {
    if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

function TreeNode({ node, depth, onFileSelect, selectedFile, expandedDirs, toggleDir }) {
  const isExpanded = expandedDirs.has(node.path);
  const isSelected = selectedFile?.path === node.path;
  const children = node.children ? sortNodes(node.children) : [];

  if (node.isDir) {
    return (
      <div>
        <button
          type="button"
          onClick={() => toggleDir(node.path)}
          className="w-full flex items-center gap-1.5 py-1 pr-2 rounded-md text-xs hover:bg-[var(--bg-hover)] transition-colors text-left cursor-pointer"
          style={{
            paddingLeft: `${depth * 14 + 8}px`,
            color: 'var(--text-primary)',
          }}
        >
          {isExpanded ? (
            <ChevronDown className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
          )}
          {isExpanded ? (
            <FolderOpen className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--accent)' }} />
          ) : (
            <Folder className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--text-secondary)' }} />
          )}
          <span className="truncate font-medium">{node.name}</span>
        </button>
        {isExpanded && (
          <div>
            {children.map((child) => (
              <TreeNode
                key={child.path}
                node={child}
                depth={depth + 1}
                onFileSelect={onFileSelect}
                selectedFile={selectedFile}
                expandedDirs={expandedDirs}
                toggleDir={toggleDir}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onFileSelect(node)}
      className={clsx(
        'w-full flex items-center gap-1.5 py-1 pr-2 rounded-md text-xs transition-colors text-left cursor-pointer',
        isSelected ? 'font-medium' : 'hover:bg-[var(--bg-hover)]'
      )}
      style={{
        paddingLeft: `${depth * 14 + 22}px`,
        backgroundColor: isSelected ? 'var(--accent-subtle)' : undefined,
        color: isSelected ? 'var(--accent)' : 'var(--text-secondary)',
      }}
    >
      <File className="w-3.5 h-3.5 flex-shrink-0" />
      <span className="truncate flex-1 font-mono text-[12px]">{node.name}</span>
      {node.language && (
        <span
          className="w-2 h-2 rounded-full flex-shrink-0"
          title={node.language}
          style={{ backgroundColor: getLanguageColor(node.language) }}
        />
      )}
    </button>
  );
}

export default function FileTree({
  repoId,
  files: externalFiles,
  totalCount: externalTotal,
  onFileSelect,
  selectedFile,
  className,
}) {
  const [internalFiles, setInternalFiles] = useState([]);
  const [internalTotal, setInternalTotal] = useState(0);
  const [loading, setLoading] = useState(!externalFiles);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [expandedDirs, setExpandedDirs] = useState(new Set());

  useEffect(() => {
    if (externalFiles) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const data = await filesApi.list(repoId, { limit: 500, offset: 0 });
        if (!cancelled) {
          setInternalFiles(data.files || []);
          setInternalTotal(data.total ?? (data.files || []).length);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [repoId, externalFiles]);

  const files = externalFiles || internalFiles;
  const total = externalTotal ?? internalTotal;

  // Auto-expand parent directories of selectedFile
  useEffect(() => {
    if (!selectedFile?.path) return;
    const parts = selectedFile.path.split('/');
    if (parts.length <= 1) return;
    setExpandedDirs((prev) => {
      const next = new Set(prev);
      for (let i = 1; i < parts.length; i++) {
        next.add(parts.slice(0, i).join('/'));
      }
      return next;
    });
  }, [selectedFile?.path]);

  const tree = useMemo(() => buildTree(files), [files]);

  const filteredFiles = useMemo(() => {
    if (!search.trim()) return [];
    const q = search.trim().toLowerCase();
    return files.filter((f) => f.path.toLowerCase().includes(q)).slice(0, 50);
  }, [files, search]);

  const toggleDir = (path) => {
    setExpandedDirs((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const collapseAll = () => setExpandedDirs(new Set());

  if (loading) {
    return (
      <div
        className={clsx('flex flex-col gap-2 p-3 rounded-lg border', className)}
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-default)',
        }}
      >
        {[...Array(10)].map((_, i) => (
          <Skeleton key={i} className={`h-4 ${i % 3 === 0 ? 'w-3/4' : 'w-full'}`} />
        ))}
      </div>
    );
  }

  return (
    <div
      className={clsx('flex flex-col overflow-hidden rounded-lg border', className)}
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-default)',
      }}
    >
      {/* Search within repo */}
      <div
        className="p-2.5 border-b flex-shrink-0"
        style={{
          borderColor: 'var(--border-default)',
          backgroundColor: 'var(--bg-secondary)',
        }}
      >
        <div
          className="relative flex items-center rounded-md border px-2.5 h-8 focus-within:ring-2"
          style={{
            backgroundColor: 'var(--bg-main)',
            borderColor: 'var(--border-default)',
            '--tw-ring-color': 'var(--accent-subtle)',
          }}
        >
          <Search className="w-3.5 h-3.5 flex-shrink-0 mr-2" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Go to file..."
            className="w-full bg-transparent text-xs outline-none placeholder:text-[var(--text-muted)]"
            style={{ color: 'var(--text-primary)' }}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear file filter"
              className="ml-1 cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* File count header */}
      <div
        className="flex items-center justify-between px-3 py-1.5 text-[11px] border-b flex-shrink-0"
        style={{
          borderColor: 'var(--border-muted)',
          color: 'var(--text-muted)',
        }}
      >
        <span>
          {total > files.length
            ? `${files.length} of ${total.toLocaleString()} files`
            : `${files.length.toLocaleString()} files`}
        </span>
        {expandedDirs.size > 0 && !search && (
          <button
            type="button"
            onClick={collapseAll}
            className="inline-flex items-center gap-1 hover:underline cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ChevronsUpDown className="w-3 h-3" />
            Collapse
          </button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 text-xs" style={{ color: 'var(--error)' }}>
          {error}
        </div>
      )}

      {/* Tree or Search results */}
      <div className="flex-1 overflow-y-auto p-1.5">
        {search ? (
          filteredFiles.length > 0 ? (
            filteredFiles.map((f) => {
              const isSelected = selectedFile?.path === f.path;
              return (
                <button
                  key={f.path}
                  type="button"
                  onClick={() => onFileSelect(f)}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-left transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent-subtle)' : undefined,
                    color: isSelected ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                >
                  <File className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate font-mono flex-1">{f.path}</span>
                  {f.language && (
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: getLanguageColor(f.language) }}
                    />
                  )}
                </button>
              );
            })
          ) : (
            <p className="text-center text-xs py-6 px-3" style={{ color: 'var(--text-muted)' }}>
              No files match &ldquo;{search}&rdquo;
            </p>
          )
        ) : (
          sortNodes(tree.children).map((node) => (
            <TreeNode
              key={node.path}
              node={node}
              depth={0}
              onFileSelect={onFileSelect}
              selectedFile={selectedFile}
              expandedDirs={expandedDirs}
              toggleDir={toggleDir}
            />
          ))
        )}
      </div>
    </div>
  );
}
