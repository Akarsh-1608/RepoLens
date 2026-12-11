import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Plus,
  Sun,
  Moon,
  ChevronDown,
  Settings,
  BookOpen,
  ExternalLink,
  Terminal,
  Activity,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';
import { Button, GithubIcon } from '../ui/index.jsx';

export default function TopNavbar({
  onOpenMobileMenu,
  onOpenSearch,
  onOpenAnalyze,
  activeJobsCount = 0,
}) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { to: '/', label: 'Dashboard' },
    { to: '/repositories', label: 'Repositories' },
    { to: '/history', label: 'History' },
  ];

  return (
    <header
      className="sticky top-0 z-40 h-14 flex items-center justify-between gap-3 px-4 border-b flex-shrink-0"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderColor: 'var(--border-default)',
      }}
    >
      {/* Left: Mobile drawer trigger + Brand + Main nav */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-1.5 rounded-md border hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
          style={{
            borderColor: 'var(--border-default)',
            color: 'var(--text-secondary)',
          }}
        >
          <Menu className="w-4 h-4" />
        </button>

        <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
          <div
            className="w-7 h-7 rounded-md flex items-center justify-center border transition-colors"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-default)',
            }}
          >
            <Terminal className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
          </div>
          <span
            className="font-semibold text-sm tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            RepoLens
          </span>
        </Link>

        {/* Top nav links (desktop) */}
        <nav className="hidden md:flex items-center gap-1 ml-3 pl-3 border-l" style={{ borderColor: 'var(--border-default)' }}>
          {navLinks.map((link) => {
            const active =
              link.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                className="px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors"
                style={{
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  backgroundColor: active ? 'var(--bg-hover)' : 'transparent',
                }}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Center/Right: Global search + Actions + Theme + Profile */}
      <div className="flex items-center gap-2">
        {/* Global search trigger */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2 h-8 px-2.5 sm:px-3 rounded-md border text-xs transition-colors cursor-pointer hover:border-[var(--accent-border)]"
          style={{
            backgroundColor: 'var(--bg-main)',
            borderColor: 'var(--border-default)',
            color: 'var(--text-muted)',
          }}
        >
          <Search className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="hidden sm:inline w-36 md:w-48 text-left truncate">
            Search repositories...
          </span>
          <kbd
            className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono border"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-secondary)',
            }}
          >
            Ctrl K
          </kbd>
        </button>

        {/* Active indexing queue badge (only shown when real jobs are active) */}
        {activeJobsCount > 0 && (
          <Link
            to="/history"
            className="hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border text-xs font-medium"
            style={{
              backgroundColor: 'var(--accent-subtle)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent)',
            }}
            title="Active indexing jobs"
          >
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            <span>{activeJobsCount} indexing</span>
          </Link>
        )}

        {/* Quick Analyze */}
        <Button size="sm" variant="primary" onClick={onOpenAnalyze}>
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Analyze</span>
        </Button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
          className="h-8 w-8 flex items-center justify-center rounded-md border transition-colors cursor-pointer hover:bg-[var(--bg-hover)]"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-default)',
            color: 'var(--text-secondary)',
          }}
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>

        {/* Workspace / Profile Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Workspace menu"
            className="h-8 flex items-center gap-1.5 px-2 rounded-md border transition-colors cursor-pointer hover:bg-[var(--bg-hover)]"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-primary)',
            }}
          >
            <span
              className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold"
              style={{
                backgroundColor: 'var(--accent-subtle)',
                color: 'var(--accent)',
              }}
            >
              RL
            </span>
            <ChevronDown className="w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
          </button>

          {menuOpen && (
            <div
              className="absolute right-0 mt-1.5 w-56 rounded-lg border py-1 z-50 fade-in"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-default)',
                boxShadow: 'var(--shadow-lg)',
              }}
            >
              <div
                className="px-3 py-2 border-b"
                style={{ borderColor: 'var(--border-muted)' }}
              >
                <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                  RepoLens Workspace
                </p>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Public GitHub Intelligence
                </p>
              </div>

              <div className="py-1">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/settings');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-1.5 text-xs hover:bg-[var(--bg-hover)] transition-colors text-left cursor-pointer"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <Settings className="w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                  Settings & Preferences
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/docs');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-1.5 text-xs hover:bg-[var(--bg-hover)] transition-colors text-left cursor-pointer"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <BookOpen className="w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                  Documentation
                </button>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-xs hover:bg-[var(--bg-hover)] transition-colors"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <span className="flex items-center gap-2.5">
                    <GithubIcon className="w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                    GitHub
                  </span>
                  <ExternalLink className="w-3 h-3" style={{ color: 'var(--text-muted)' }} />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
