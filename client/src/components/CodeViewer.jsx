import { useState, useEffect } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { ExternalLink, Copy, Check, AlertCircle, FileCode2, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { filesApi } from '../services/api.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { formatBytes, getSyntaxLanguage } from '../utils/format.js';
import { getPreferences } from '../utils/preferences.js';
import { Skeleton, Tag } from './ui/index.jsx';

export default function CodeViewer({ file, repo, onFolderClick }) {
  const { resolvedTheme } = useTheme();
  const [fetched, setFetched] = useState({ path: null, content: null, meta: null, error: null });
  const [copied, setCopied] = useState(false);

  const prefs = getPreferences();
  const hasInlineContent = Boolean(file?.content);
  const filePath = file?.path;
  const repoId = repo?.id;

  useEffect(() => {
    if (!filePath || hasInlineContent || !repoId) return;

    let cancelled = false;
    filesApi
      .get(repoId, filePath)
      .then((data) => {
        if (!cancelled) {
          setFetched({
            path: filePath,
            content: data.file?.content ?? '',
            meta: data.file || null,
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setFetched({ path: filePath, content: null, meta: null, error: err.message });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [filePath, hasInlineContent, repoId]);

  const loading = Boolean(filePath && !hasInlineContent && repoId && fetched.path !== filePath);
  const content = hasInlineContent ? file.content : fetched.path === filePath ? fetched.content : null;
  const meta = hasInlineContent ? file : fetched.path === filePath ? fetched.meta || file : file;
  const error = !hasInlineContent && fetched.path === filePath ? fetched.error : null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content || '');
      setCopied(true);
      toast.success('Copied source code');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const githubUrl =
    repo?.indexedCommitSha && file?.path
      ? `${repo.githubUrl}/blob/${repo.indexedCommitSha}/${file.path}`
      : repo?.githubUrl && file?.path
        ? `${repo.githubUrl}/blob/${repo.defaultBranch || 'main'}/${file.path}`
        : null;

  const lang = getSyntaxLanguage(meta?.language || file?.language, file?.path);
  const lineCount = content ? content.split('\n').length : 0;
  const pathSegments = (file?.path || '').split('/').filter(Boolean);

  return (
    <div
      className="flex flex-col h-full rounded-lg border overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-default)',
      }}
    >
      {/* Breadcrumb & actions bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b flex-shrink-0"
        style={{
          borderColor: 'var(--border-default)',
          backgroundColor: 'var(--bg-secondary)',
        }}
      >
        {/* Breadcrumb */}
        <div className="flex items-center gap-1 min-w-0 flex-wrap text-xs font-mono">
          <FileCode2 className="w-3.5 h-3.5 mr-1 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
          <span style={{ color: 'var(--text-secondary)' }}>{repo?.name}</span>
          {pathSegments.map((seg, idx) => {
            const isLast = idx === pathSegments.length - 1;
            const dirPath = pathSegments.slice(0, idx + 1).join('/');
            return (
              <span key={dirPath} className="inline-flex items-center gap-1 min-w-0">
                <ChevronRight className="w-3 h-3 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
                {isLast ? (
                  <span className="font-semibold break-all" style={{ color: 'var(--text-primary)' }}>
                    {seg}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onFolderClick?.(dirPath)}
                    className="hover:underline truncate cursor-pointer"
                    style={{ color: 'var(--accent)' }}
                  >
                    {seg}
                  </button>
                )}
              </span>
            );
          })}
        </div>

        {/* Metadata + Buttons */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {(meta?.language || file?.language) && (
            <Tag>{meta?.language || file?.language}</Tag>
          )}
          {content !== null && !loading && (
            <span className="hidden sm:inline text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
              {lineCount} lines{(meta?.size_bytes || file?.size_bytes) ? ` · ${formatBytes(meta?.size_bytes || file?.size_bytes)}` : ''}
            </span>
          )}
          {content !== null && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 h-7 px-2 rounded border text-xs transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
              style={{
                borderColor: 'var(--border-default)',
                color: 'var(--text-secondary)',
                backgroundColor: 'var(--bg-card)',
              }}
            >
              {copied ? <Check className="w-3 h-3" style={{ color: 'var(--success)' }} /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          )}
          {githubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 h-7 px-2 rounded border text-xs transition-colors hover:bg-[var(--bg-hover)]"
              style={{
                borderColor: 'var(--border-default)',
                color: 'var(--text-secondary)',
                backgroundColor: 'var(--bg-card)',
              }}
            >
              <ExternalLink className="w-3 h-3" />
              <span className="hidden sm:inline">GitHub</span>
            </a>
          )}
        </div>
      </div>

      {/* Code viewport */}
      <div
        className="flex-1 overflow-auto"
        style={{ backgroundColor: 'var(--code-bg)' }}
      >
        {loading && (
          <div className="p-5 space-y-2.5">
            {[...Array(14)].map((_, i) => (
              <Skeleton
                key={i}
                className={`h-3.5 ${i % 4 === 0 ? 'w-2/3' : i % 3 === 0 ? 'w-full' : 'w-4/5'}`}
              />
            ))}
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2.5 p-6">
            <AlertCircle className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--error)' }} />
            <p className="text-xs" style={{ color: 'var(--error)' }}>
              {error}
            </p>
          </div>
        )}

        {!loading && !error && content !== null && (
          <SyntaxHighlighter
            language={lang}
            style={resolvedTheme === 'dark' ? vscDarkPlus : oneLight}
            showLineNumbers={prefs.showLineNumbers}
            wrapLongLines={prefs.codeWrapLines}
            customStyle={{
              margin: 0,
              padding: '14px 16px',
              background: 'transparent',
              fontSize: `${prefs.codeFontSize}px`,
              lineHeight: '1.6',
              minWidth: '100%',
            }}
            codeTagProps={{
              style: {
                fontFamily: 'var(--font-mono)',
                background: 'transparent',
              },
            }}
            lineNumberStyle={{
              color: 'var(--code-gutter)',
              userSelect: 'none',
              paddingRight: '16px',
              minWidth: '3em',
            }}
          >
            {content}
          </SyntaxHighlighter>
        )}
      </div>
    </div>
  );
}
