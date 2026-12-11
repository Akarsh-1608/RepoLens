export const LANG_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Ruby: '#701516',
  Java: '#b07219',
  Go: '#00ADD8',
  Rust: '#dea584',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  PHP: '#4F5D95',
  Swift: '#F05138',
  Kotlin: '#A97BFF',
  HTML: '#e34c26',
  CSS: '#563d7c',
  SQL: '#e38c00',
  Markdown: '#083fa1',
  JSON: '#6e7781',
  YAML: '#cb171e',
  Shell: '#89e051',
  Dockerfile: '#384d54',
  GraphQL: '#e10098',
};

export function getLanguageColor(language) {
  return LANG_COLORS[language] || 'var(--accent)';
}

const SYNTAX_LANG_MAP = {
  JavaScript: 'javascript',
  TypeScript: 'typescript',
  Python: 'python',
  Ruby: 'ruby',
  Java: 'java',
  Go: 'go',
  Rust: 'rust',
  'C++': 'cpp',
  C: 'c',
  'C#': 'csharp',
  PHP: 'php',
  Swift: 'swift',
  Kotlin: 'kotlin',
  SQL: 'sql',
  HTML: 'html',
  CSS: 'css',
  JSON: 'json',
  YAML: 'yaml',
  Shell: 'bash',
  Markdown: 'markdown',
  GraphQL: 'graphql',
  Dockerfile: 'docker',
};

export function getSyntaxLanguage(language, filePath) {
  if (language && SYNTAX_LANG_MAP[language]) {
    return SYNTAX_LANG_MAP[language];
  }
  if (filePath) {
    const ext = filePath.split('.').pop()?.toLowerCase();
    const extMap = {
      js: 'javascript',
      mjs: 'javascript',
      cjs: 'javascript',
      jsx: 'jsx',
      ts: 'typescript',
      tsx: 'tsx',
      py: 'python',
      rb: 'ruby',
      go: 'go',
      rs: 'rust',
      java: 'java',
      json: 'json',
      yml: 'yaml',
      yaml: 'yaml',
      md: 'markdown',
      sql: 'sql',
      sh: 'bash',
      css: 'css',
      html: 'html',
    };
    if (ext && extMap[ext]) return extMap[ext];
  }
  return 'text';
}

export function formatCompactNumber(num) {
  if (num === null || num === undefined) return '0';
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}m`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return num.toLocaleString();
}

export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 10 || idx === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`;
}

export function formatRelativeTime(dateInput) {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '—';
  const diffMs = Date.now() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return date.toLocaleDateString();
}

export function isValidGithubRepoUrl(value) {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  return /^https?:\/\/(www\.)?github\.com\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+(\.git)?(\/)?$/.test(trimmed);
}
