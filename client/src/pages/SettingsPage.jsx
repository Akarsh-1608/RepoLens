import { useState } from 'react';
import { Sun, Moon, Monitor, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext.jsx';
import { getPreferences, savePreferences } from '../utils/preferences.js';
import { Card } from '../components/ui/index.jsx';

const THEME_OPTIONS = [
  { id: 'light', label: 'Light', desc: 'Crisp high-contrast daylight theme', icon: Sun },
  { id: 'dark', label: 'Dark', desc: 'GitHub-inspired low-glare dark mode', icon: Moon },
  { id: 'system', label: 'System', desc: 'Follow OS appearance automatically', icon: Monitor },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [prefs, setPrefs] = useState(getPreferences);

  const updatePref = (key, value) => {
    const next = savePreferences({ [key]: value });
    setPrefs(next);
    toast.success('Preferences saved');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6 fade-in">
      <div>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
          Settings
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
          Configure interface appearance, code viewer behavior, and search defaults.
        </p>
      </div>

      {/* Appearance */}
      <Card className="space-y-4">
        <div>
          <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Appearance
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Choose how RepoLens looks. Saved automatically to local storage.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setTheme(opt.id);
                  toast.success(`Theme set to ${opt.label}`);
                }}
                className="flex flex-col items-start p-3.5 rounded-lg border text-left transition-all cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-subtle)' : 'var(--bg-secondary)',
                  borderColor: active ? 'var(--accent)' : 'var(--border-default)',
                }}
              >
                <div className="w-full flex items-center justify-between mb-2">
                  <Icon
                    className="w-4 h-4"
                    style={{ color: active ? 'var(--accent)' : 'var(--text-secondary)' }}
                  />
                  {active && <Check className="w-4 h-4" style={{ color: 'var(--accent)' }} />}
                </div>
                <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  {opt.label}
                </span>
                <span className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {opt.desc}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Code Viewer Preferences */}
      <Card className="space-y-4">
        <div>
          <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Code Explorer & Viewer
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Customize syntax highlighting layout inside the repository file previewer.
          </p>
        </div>

        <div className="divide-y" style={{ borderColor: 'var(--border-muted)' }}>
          <div className="flex items-center justify-between py-3 gap-4">
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                Show line numbers
              </p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Display line gutter numbers alongside source code
              </p>
            </div>
            <input
              type="checkbox"
              checked={prefs.showLineNumbers}
              onChange={(e) => updatePref('showLineNumbers', e.target.checked)}
              className="w-4 h-4 accent-[var(--accent)] cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between py-3 gap-4">
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                Wrap long lines
              </p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Wrap lines instead of horizontal scrolling in code previews
              </p>
            </div>
            <input
              type="checkbox"
              checked={prefs.codeWrapLines}
              onChange={(e) => updatePref('codeWrapLines', e.target.checked)}
              className="w-4 h-4 accent-[var(--accent)] cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between py-3 gap-4">
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                Code font size
              </p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Monospace text size in px
              </p>
            </div>
            <select
              value={prefs.codeFontSize}
              onChange={(e) => updatePref('codeFontSize', Number(e.target.value))}
              className="h-8 px-2.5 rounded-md border text-xs outline-none cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-main)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-primary)',
              }}
            >
              <option value={12}>12 px</option>
              <option value={13}>13 px (Default)</option>
              <option value={14}>14 px</option>
              <option value={15}>15 px</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Search Defaults */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Default Search Mode
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Initial retrieval strategy used in the repository search tab.
            </p>
          </div>
          <select
            value={prefs.defaultSearchMode}
            onChange={(e) => updatePref('defaultSearchMode', e.target.value)}
            className="h-8 px-2.5 rounded-md border text-xs outline-none cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-main)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="hybrid">Hybrid (Vector + Keyword)</option>
            <option value="vector">Semantic Vector</option>
            <option value="keyword">Full-Text Keyword</option>
          </select>
        </div>
      </Card>
    </div>
  );
}
