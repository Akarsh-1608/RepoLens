const PREFS_KEY = 'repolens-preferences';

const DEFAULT_PREFS = {
  codeFontSize: 13,
  codeWrapLines: false,
  showLineNumbers: true,
  defaultSearchMode: 'hybrid',
};

export function getPreferences() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePreferences(updates) {
  const next = { ...getPreferences(), ...updates };
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}
