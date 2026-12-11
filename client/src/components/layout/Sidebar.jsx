import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  FolderGit2,
  History,
  Settings,
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import clsx from 'clsx';
import { GithubIcon } from '../ui/index.jsx';

const PRIMARY_NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/analyze', label: 'Analyze Repository', icon: PlusCircle },
  { to: '/repositories', label: 'My Repositories', icon: FolderGit2 },
  { to: '/history', label: 'Analysis History', icon: History },
];

const SECONDARY_NAV = [
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/docs', label: 'Help & Docs', icon: BookOpen },
];

function NavItem({ item, collapsed, onNavigate }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        clsx(
          'group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-150 relative',
          collapsed ? 'justify-center' : 'justify-start',
          isActive
            ? 'text-[var(--text-primary)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
        )
      }
      style={({ isActive }) =>
        isActive
          ? {
              backgroundColor: 'var(--accent-subtle)',
              color: 'var(--accent)',
            }
          : undefined
      }
    >
      {({ isActive }) => (
        <>
          {isActive && !collapsed && (
            <span
              className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r"
              style={{ backgroundColor: 'var(--accent)' }}
            />
          )}
          <Icon className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span className="truncate">{item.label}</span>}
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  recentRepos = [],
}) {
  const content = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed;
    return (
      <div className="flex flex-col h-full select-none">
        {/* Mobile header */}
        {isMobile && (
          <div
            className="flex items-center justify-between h-14 px-4 border-b flex-shrink-0"
            style={{ borderColor: 'var(--border-default)' }}
          >
            <div className="flex items-center gap-2.5">
              <div
                className="w-7 h-7 rounded-md flex items-center justify-center border"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-default)',
                }}
              >
                <GithubIcon className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              </div>
              <span className="font-semibold text-sm tracking-tight" style={{ color: 'var(--text-primary)' }}>
                RepoLens
              </span>
            </div>
            <button
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="p-1.5 rounded-md hover:bg-[var(--bg-hover)] cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Primary nav */}
        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
          <div className="space-y-0.5">
            {!isCollapsed && (
              <p
                className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                Workspace
              </p>
            )}
            {PRIMARY_NAV.map((item) => (
              <NavItem
                key={item.to}
                item={item}
                collapsed={isCollapsed}
                onNavigate={isMobile ? onCloseMobile : undefined}
              />
            ))}
          </div>

          {/* Recent repositories shortcut list */}
          {!isCollapsed && recentRepos.length > 0 && (
            <div className="space-y-0.5">
              <p
                className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                Recent Repositories
              </p>
              {recentRepos.slice(0, 5).map((repo) => (
                <NavLink
                  key={repo.id}
                  to={`/repositories/${repo.id}`}
                  onClick={isMobile ? onCloseMobile : undefined}
                  className={({ isActive }) =>
                    clsx(
                      'flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors',
                      isActive
                        ? 'font-medium text-[var(--accent)] bg-[var(--accent-subtle)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                    )
                  }
                >
                  <span className="truncate font-mono">
                    {repo.owner}/{repo.name}
                  </span>
                  <span
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{
                      backgroundColor:
                        repo.status === 'completed'
                          ? 'var(--success)'
                          : repo.status === 'failed'
                            ? 'var(--error)'
                            : 'var(--warning)',
                    }}
                  />
                </NavLink>
              ))}
            </div>
          )}

          {/* Secondary nav */}
          <div className="space-y-0.5">
            {!isCollapsed && (
              <p
                className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                System
              </p>
            )}
            {SECONDARY_NAV.map((item) => (
              <NavItem
                key={item.to}
                item={item}
                collapsed={isCollapsed}
                onNavigate={isMobile ? onCloseMobile : undefined}
              />
            ))}
          </div>
        </div>

        {/* Collapse toggle footer (desktop) */}
        {!isMobile && (
          <div
            className="p-2.5 border-t flex-shrink-0"
            style={{ borderColor: 'var(--border-default)' }}
          >
            <button
              onClick={onToggleCollapse}
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className={clsx(
                'w-full flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                'hover:bg-[var(--bg-hover)]',
                isCollapsed ? 'justify-center' : 'justify-between'
              )}
              style={{ color: 'var(--text-secondary)' }}
            >
              {!isCollapsed && <span>Collapse sidebar</span>}
              {isCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Desktop persistent collapsible sidebar */}
      <aside
        className={clsx(
          'hidden lg:flex flex-col flex-shrink-0 border-r transition-[width] duration-200 ease-out',
          collapsed ? 'w-[60px]' : 'w-[240px]'
        )}
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderColor: 'var(--border-default)',
        }}
      >
        {content(false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 transition-opacity"
            style={{ backgroundColor: 'rgba(1, 4, 9, 0.6)' }}
            onClick={onCloseMobile}
          />
          <aside
            className="relative z-10 w-[264px] max-w-[85vw] h-full border-r flex flex-col"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-default)',
              boxShadow: 'var(--shadow-lg)',
            }}
          >
            {content(true)}
          </aside>
        </div>
      )}
    </>
  );
}
