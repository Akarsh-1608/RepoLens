import { useEffect } from 'react';
import clsx from 'clsx';
import { X } from 'lucide-react';
import { getLanguageColor } from '../../utils/format.js';

export function Spinner({ size = 'md', className }) {
  const sizes = {
    xs: 'w-3 h-3 border-[1.5px]',
    sm: 'w-3.5 h-3.5 border-2',
    md: 'w-5 h-5 border-2',
    lg: 'w-8 h-8 border-2',
    xl: 'w-12 h-12 border-[3px]',
  };
  return (
    <span
      role="status"
      aria-label="Loading"
      className={clsx('inline-block rounded-full animate-spin flex-shrink-0', sizes[size], className)}
      style={{
        borderColor: 'var(--border-default)',
        borderTopColor: 'var(--accent)',
      }}
    />
  );
}

export function StatusBadge({ status }) {
  const variants = {
    pending: {
      color: 'var(--text-secondary)',
      bg: 'var(--bg-elevated)',
      border: 'var(--border-default)',
      label: 'Pending',
    },
    queued: {
      color: 'var(--warning)',
      bg: 'var(--warning-subtle)',
      border: 'var(--warning-border)',
      label: 'Queued',
    },
    processing: {
      color: 'var(--accent)',
      bg: 'var(--accent-subtle)',
      border: 'var(--accent-border)',
      label: 'Analyzing',
    },
    completed: {
      color: 'var(--success)',
      bg: 'var(--success-subtle)',
      border: 'var(--success-border)',
      label: 'Indexed',
    },
    failed: {
      color: 'var(--error)',
      bg: 'var(--error-subtle)',
      border: 'var(--error-border)',
      label: 'Failed',
    },
  };
  const v = variants[status] || variants.pending;

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap"
      style={{
        color: v.color,
        backgroundColor: v.bg,
        border: `1px solid ${v.border}`,
      }}
    >
      <span
        className={clsx('w-1.5 h-1.5 rounded-full inline-block', status === 'processing' && 'animate-pulse')}
        style={{ backgroundColor: v.color }}
      />
      {v.label}
    </span>
  );
}

export function ProgressBar({ progress, className }) {
  const clamped = Math.max(0, Math.min(100, Number(progress) || 0));
  return (
    <div
      className={clsx('w-full h-1.5 rounded-full overflow-hidden', className)}
      style={{ backgroundColor: 'var(--border-muted)' }}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-all duration-300 ease-out"
        style={{
          width: `${clamped}%`,
          backgroundColor: 'var(--accent)',
        }}
      />
    </div>
  );
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  disabled,
  loading,
  type = 'button',
  ...props
}) {
  const sizes = {
    xs: 'h-7 px-2.5 text-xs gap-1.5',
    sm: 'h-8 px-3 text-xs gap-1.5',
    md: 'h-9 px-3.5 text-sm gap-2',
    lg: 'h-10 px-4 text-sm gap-2',
  };

  const variantStyles = {
    primary: {
      backgroundColor: 'var(--accent)',
      color: 'var(--accent-fg)',
      borderColor: 'var(--accent)',
    },
    secondary: {
      backgroundColor: 'var(--bg-elevated)',
      color: 'var(--text-primary)',
      borderColor: 'var(--border-default)',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: 'var(--text-secondary)',
      borderColor: 'transparent',
    },
    danger: {
      backgroundColor: 'var(--error-subtle)',
      color: 'var(--error)',
      borderColor: 'var(--error-border)',
    },
  };

  const hoverClasses = {
    primary: 'hover:brightness-110 active:brightness-95',
    secondary: 'hover:bg-[var(--bg-hover)] active:opacity-90',
    ghost: 'hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]',
    danger: 'hover:opacity-90 active:opacity-80',
  };

  return (
    <button
      type={type}
      className={clsx(
        'inline-flex items-center justify-center rounded-md border font-medium transition-all duration-150 cursor-pointer select-none whitespace-nowrap',
        'focus-ring disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
        sizes[size],
        hoverClasses[variant],
        className
      )}
      style={variantStyles[variant]}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Spinner size="xs" />}
      {children}
    </button>
  );
}

export function Card({ children, className, padding = true, ...props }) {
  return (
    <div
      className={clsx(
        'rounded-lg border transition-colors duration-150',
        padding && 'p-5',
        className
      )}
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-sm)',
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export function Input({
  icon: Icon,
  error,
  className,
  containerClassName,
  ...props
}) {
  return (
    <div className={clsx('w-full', containerClassName)}>
      <div
        className={clsx(
          'flex items-center gap-2 rounded-md border px-3 transition-colors duration-150',
          'focus-within:ring-2',
          className
        )}
        style={{
          backgroundColor: 'var(--bg-main)',
          borderColor: error ? 'var(--error)' : 'var(--border-default)',
          '--tw-ring-color': error ? 'var(--error-subtle)' : 'var(--accent-subtle)',
        }}
      >
        {Icon && (
          <Icon
            className="w-4 h-4 flex-shrink-0"
            style={{ color: error ? 'var(--error)' : 'var(--text-muted)' }}
          />
        )}
        <input
          className="w-full h-9 bg-transparent text-sm outline-none placeholder:text-[var(--text-muted)]"
          style={{ color: 'var(--text-primary)' }}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1.5 text-xs" style={{ color: 'var(--error)' }}>
          {error}
        </p>
      )}
    </div>
  );
}

export function Skeleton({ className }) {
  return <div className={clsx('skeleton h-4', className)} />;
}

export function EmptyState({ icon: Icon, title, description, action, compact = false }) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center text-center px-6',
        compact ? 'py-10' : 'py-14'
      )}
    >
      {Icon && (
        <div
          className="w-11 h-11 rounded-lg flex items-center justify-center mb-3 border"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-default)',
          }}
        >
          <Icon className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
        </div>
      )}
      <h3 className="text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
        {title}
      </h3>
      {description && (
        <p className="text-xs max-w-md mb-4 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {description}
        </p>
      )}
      {action}
    </div>
  );
}

export function Tag({ children, tone = 'default', className }) {
  const tones = {
    default: {
      bg: 'var(--bg-elevated)',
      color: 'var(--text-secondary)',
      border: 'var(--border-default)',
    },
    accent: {
      bg: 'var(--accent-subtle)',
      color: 'var(--accent)',
      border: 'var(--accent-border)',
    },
    success: {
      bg: 'var(--success-subtle)',
      color: 'var(--success)',
      border: 'var(--success-border)',
    },
    warning: {
      bg: 'var(--warning-subtle)',
      color: 'var(--warning)',
      border: 'var(--warning-border)',
    },
    error: {
      bg: 'var(--error-subtle)',
      color: 'var(--error)',
      border: 'var(--error-border)',
    },
  };
  const t = tones[tone] || tones.default;

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium whitespace-nowrap',
        className
      )}
      style={{
        backgroundColor: t.bg,
        color: t.color,
        border: `1px solid ${t.border}`,
      }}
    >
      {children}
    </span>
  );
}

export function LanguagePill({ language }) {
  if (!language) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
      <span
        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
        style={{ backgroundColor: getLanguageColor(language) }}
      />
      <span>{language}</span>
    </span>
  );
}

export function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 fade-in"
      style={{ backgroundColor: 'rgba(1, 4, 9, 0.65)', backdropFilter: 'blur(2px)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={clsx('w-full rounded-lg border overflow-hidden', maxWidth)}
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-default)',
          boxShadow: 'var(--shadow-lg)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || onClose) && (
          <div
            className="flex items-start justify-between gap-3 px-4 py-3 border-b"
            style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-secondary)' }}
          >
            <div>
              {title && (
                <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {subtitle}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="p-1 rounded hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

export function GithubIcon({ className = 'w-4 h-4', ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}
