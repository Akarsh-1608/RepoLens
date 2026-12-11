import { useState, useEffect, useCallback } from 'react';
import { repositoriesApi } from '../../services/api.js';
import TopNavbar from './TopNavbar.jsx';
import Sidebar from './Sidebar.jsx';
import QuickAnalyzeModal from './QuickAnalyzeModal.jsx';
import GlobalSearchModal from './GlobalSearchModal.jsx';

const SIDEBAR_STORAGE_KEY = 'repolens-sidebar-collapsed';

export default function AppShell({ children }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [analyzeOpen, setAnalyzeOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [repositories, setRepositories] = useState([]);

  const refreshRepositories = useCallback(async () => {
    try {
      const data = await repositoriesApi.list({ limit: 50, offset: 0 });
      setRepositories(data.repositories || []);
    } catch {
      // Non-blocking background sync
    }
  }, []);

  useEffect(() => {
    refreshRepositories();
  }, [refreshRepositories]);

  // Ctrl+K / Cmd+K global search shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const activeJobsCount = repositories.filter((r) =>
    ['queued', 'processing', 'pending'].includes(r.status)
  ).length;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-primary)' }}
    >
      <TopNavbar
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenAnalyze={() => setAnalyzeOpen(true)}
        activeJobsCount={activeJobsCount}
      />

      <div className="flex flex-1 min-h-0">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={toggleCollapse}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          recentRepos={repositories}
        />

        <main className="flex-1 min-w-0">
          {children}
        </main>
      </div>

      <QuickAnalyzeModal
        open={analyzeOpen}
        onClose={() => setAnalyzeOpen(false)}
        onRepositoryCreated={refreshRepositories}
      />

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        repositories={repositories}
        onOpenAnalyze={() => setAnalyzeOpen(true)}
      />
    </div>
  );
}
