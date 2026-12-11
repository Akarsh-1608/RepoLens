import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Send,
  MessageSquare,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Bot,
  User,
  Plus,
  History,
  FileCode2,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import clsx from 'clsx';
import { askApi } from '../services/api.js';
import { formatRelativeTime } from '../utils/format.js';
import { Button, Card, Spinner } from './ui/index.jsx';

function Citation({ citation, index, onOpenFile }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="rounded-md border overflow-hidden"
      style={{
        borderColor: 'var(--border-default)',
        backgroundColor: 'var(--bg-secondary)',
      }}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => setExpanded((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setExpanded((v) => !v);
          }
        }}
        className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-[var(--bg-hover)] transition-colors text-left cursor-pointer"
      >
        <span
          className="flex-shrink-0 w-4 h-4 rounded flex items-center justify-center text-[10px] font-semibold"
          style={{
            backgroundColor: 'var(--accent-subtle)',
            color: 'var(--accent)',
          }}
        >
          {index}
        </span>
        <span className="text-xs font-mono truncate flex-1" style={{ color: 'var(--accent)' }}>
          {citation.filePath}
        </span>
        <span className="text-[11px] font-mono flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
          L{citation.startLine}–{citation.endLine}
        </span>
        {onOpenFile && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenFile({ path: citation.filePath });
            }}
            className="p-0.5 rounded hover:bg-[var(--bg-card)] flex-shrink-0 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
            title="Open in file explorer"
          >
            <FileCode2 className="w-3 h-3" />
          </button>
        )}
        {citation.githubUrl && (
          <a
            href={citation.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="p-0.5 rounded hover:bg-[var(--bg-card)] flex-shrink-0"
            style={{ color: 'var(--text-secondary)' }}
            title="View on GitHub"
          >
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
        {expanded ? (
          <ChevronDown className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
        )}
      </div>

      {expanded && citation.snippet && (
        <div
          className="border-t overflow-x-auto"
          style={{
            borderColor: 'var(--border-muted)',
            backgroundColor: 'var(--code-bg)',
          }}
        >
          <pre
            className="text-xs p-3 font-mono overflow-x-auto m-0"
            style={{ color: 'var(--text-primary)', lineHeight: 1.6 }}
          >
            {citation.snippet}
          </pre>
        </div>
      )}
    </div>
  );
}

function Message({ message, onOpenFile }) {
  const isUser = message.role === 'user';
  const citations = message.citations || [];

  return (
    <div className={clsx('flex gap-3', isUser ? 'justify-end' : 'justify-start')}>
      {!isUser && (
        <div
          className="flex-shrink-0 w-7 h-7 rounded-md border flex items-center justify-center mt-0.5"
          style={{
            backgroundColor: 'var(--accent-subtle)',
            borderColor: 'var(--accent-border)',
            color: 'var(--accent)',
          }}
        >
          <Bot className="w-4 h-4" />
        </div>
      )}

      <div className={clsx('max-w-[88%] sm:max-w-[80%] space-y-2', isUser ? 'items-end' : 'items-start')}>
        <div
          className="rounded-lg px-4 py-3 text-sm border"
          style={
            isUser
              ? {
                  backgroundColor: 'var(--accent)',
                  borderColor: 'var(--accent)',
                  color: 'var(--accent-fg)',
                }
              : {
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }
          }
        >
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className="rl-markdown">
              <ReactMarkdown
                components={{
                  code({ inline, className, children, ...props }) {
                    const isInline = inline || (!className && !String(children).includes('\n'));
                    return isInline ? (
                      <code
                        className="px-1.5 py-0.5 rounded text-xs font-mono"
                        style={{
                          backgroundColor: 'var(--accent-subtle)',
                          color: 'var(--accent)',
                        }}
                        {...props}
                      >
                        {children}
                      </code>
                    ) : (
                      <pre
                        className="p-3 rounded-md border overflow-x-auto my-2"
                        style={{
                          backgroundColor: 'var(--code-bg)',
                          borderColor: 'var(--border-default)',
                        }}
                      >
                        <code className="text-xs font-mono" style={{ color: 'var(--text-primary)' }} {...props}>
                          {children}
                        </code>
                      </pre>
                    );
                  },
                  a({ children, href, ...props }) {
                    return (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                        style={{ color: 'var(--accent)' }}
                        {...props}
                      >
                        {children}
                      </a>
                    );
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {citations.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium px-0.5" style={{ color: 'var(--text-muted)' }}>
              Citations ({citations.length})
            </p>
            {citations.map((c, i) => (
              <Citation
                key={`${c.filePath}-${c.startLine}-${i}`}
                citation={c}
                index={c.index || i + 1}
                onOpenFile={onOpenFile}
              />
            ))}
          </div>
        )}
      </div>

      {isUser && (
        <div
          className="flex-shrink-0 w-7 h-7 rounded-md border flex items-center justify-center mt-0.5"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-default)',
            color: 'var(--text-secondary)',
          }}
        >
          <User className="w-4 h-4" />
        </div>
      )}
    </div>
  );
}

const SUGGESTED_QUESTIONS = [
  'How does authentication or authorization work in this repository?',
  'Where is error handling implemented?',
  'Explain the main entry point and request lifecycle',
  'How is input validation enforced?',
  'Describe the core modules and how they depend on each other',
  'What potential edge cases or architectural risks exist?',
];

export default function ChatPanel({ repoId, onOpenFile }) {
  const [messages, setMessages] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingSession, setLoadingSession] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [showSessions, setShowSessions] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const loadSessions = useCallback(async () => {
    try {
      const data = await askApi.listSessions(repoId);
      setSessions(data.sessions || []);
    } catch {
      // Non-blocking
    }
  }, [repoId]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const selectSession = async (sid) => {
    setLoadingSession(true);
    setShowSessions(false);
    try {
      const data = await askApi.getMessages(repoId, sid);
      setSessionId(sid);
      setMessages(
        (data.messages || []).map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          citations: m.citations || [],
        }))
      );
    } catch {
      // Ignore
    } finally {
      setLoadingSession(false);
    }
  };

  const startNewThread = () => {
    setSessionId(null);
    setMessages([]);
    setShowSessions(false);
    inputRef.current?.focus();
  };

  const handleSend = async (questionText) => {
    const q = (questionText || question).trim();
    if (!q || loading) return;

    const userMessage = { role: 'user', content: q, id: Date.now() };
    setMessages((prev) => [...prev, userMessage]);
    setQuestion('');
    setLoading(true);

    try {
      const data = await askApi.ask(repoId, q, sessionId || undefined);
      setSessionId(data.sessionId);

      const assistantMessage = {
        role: 'assistant',
        content: data.answer,
        citations: data.citations || [],
        id: data.messageId || Date.now() + 1,
      };
      setMessages((prev) => [...prev, assistantMessage]);
      loadSessions();
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Request failed: ${err.message}. Please try again.`,
          citations: [],
          id: Date.now() + 1,
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Card padding={false} className="flex flex-col overflow-hidden fade-in" style={{ height: '72vh', minHeight: '460px' }}>
      {/* Top toolbar */}
      <div
        className="flex items-center justify-between gap-2 px-4 py-2.5 border-b flex-shrink-0"
        style={{
          borderColor: 'var(--border-default)',
          backgroundColor: 'var(--bg-secondary)',
        }}
      >
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
            Grounded Codebase Q&A
          </span>
        </div>

        <div className="flex items-center gap-2 relative">
          {sessions.length > 0 && (
            <Button
              size="xs"
              variant="secondary"
              onClick={() => setShowSessions((v) => !v)}
            >
              <History className="w-3 h-3" />
              History ({sessions.length})
            </Button>
          )}
          {messages.length > 0 && (
            <Button size="xs" variant="secondary" onClick={startNewThread}>
              <Plus className="w-3 h-3" />
              New thread
            </Button>
          )}

          {showSessions && (
            <div
              className="absolute right-0 top-9 w-72 max-h-64 overflow-y-auto rounded-lg border py-1 z-20"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-default)',
                boxShadow: 'var(--shadow-lg)',
              }}
            >
              <p
                className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider border-b"
                style={{ color: 'var(--text-muted)', borderColor: 'var(--border-muted)' }}
              >
                Past Sessions
              </p>
              {sessions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => selectSession(s.id)}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                  style={{
                    backgroundColor: s.id === sessionId ? 'var(--accent-subtle)' : undefined,
                    color: 'var(--text-primary)',
                  }}
                >
                  <p className="truncate font-medium">{s.title || 'Untitled session'}</p>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {formatRelativeTime(s.created_at)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
        {loadingSession ? (
          <div className="flex items-center justify-center py-12">
            <Spinner size="md" />
          </div>
        ) : messages.length === 0 ? (
          <div className="max-w-2xl mx-auto py-8 text-center">
            <h3 className="text-sm font-semibold mb-1.5" style={{ color: 'var(--text-primary)' }}>
              Ask anything about the indexed source code
            </h3>
            <p className="text-xs mb-6" style={{ color: 'var(--text-secondary)' }}>
              Every answer is generated exclusively from retrieved repository chunks with file and line citations.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="p-3 rounded-md border text-xs transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
                  style={{
                    borderColor: 'var(--border-default)',
                    backgroundColor: 'var(--bg-secondary)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <Message key={msg.id} message={msg} onOpenFile={onOpenFile} />
          ))
        )}

        {loading && (
          <div className="flex gap-3 justify-start">
            <div
              className="flex-shrink-0 w-7 h-7 rounded-md border flex items-center justify-center"
              style={{
                backgroundColor: 'var(--accent-subtle)',
                borderColor: 'var(--accent-border)',
                color: 'var(--accent)',
              }}
            >
              <Bot className="w-4 h-4" />
            </div>
            <div
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-xs"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-secondary)',
              }}
            >
              <Spinner size="xs" />
              <span>Retrieving code chunks and synthesizing answer...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div
        className="p-3 border-t flex-shrink-0"
        style={{
          borderColor: 'var(--border-default)',
          backgroundColor: 'var(--bg-secondary)',
        }}
      >
        <div
          className="flex items-end gap-2 p-2 rounded-md border focus-within:ring-2"
          style={{
            backgroundColor: 'var(--bg-main)',
            borderColor: 'var(--border-default)',
            '--tw-ring-color': 'var(--accent-subtle)',
          }}
        >
          <textarea
            ref={inputRef}
            id="chat-input"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a technical question (minimum 5 characters, Enter to send)..."
            rows={1}
            className="flex-1 bg-transparent text-sm outline-none resize-none px-1.5 py-1 placeholder:text-[var(--text-muted)]"
            style={{
              color: 'var(--text-primary)',
              maxHeight: '120px',
              lineHeight: '1.5',
            }}
            disabled={loading}
          />
          <Button
            onClick={() => handleSend()}
            loading={loading}
            disabled={question.trim().length < 5 || loading}
            size="sm"
            variant="primary"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Send</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
