import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider, useTheme } from './context/ThemeContext.jsx';
import AppShell from './components/layout/AppShell.jsx';
import LandingPage from './pages/LandingPage.jsx';
import AnalyzePage from './pages/AnalyzePage.jsx';
import RepositoriesPage from './pages/RepositoriesPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import DocsPage from './pages/DocsPage.jsx';
import RepositoryPage from './pages/RepositoryPage.jsx';

function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: isDark ? '#1C2128' : '#FFFFFF',
          color: isDark ? '#F0F6FC' : '#1F2328',
          border: `1px solid ${isDark ? '#30363D' : '#D1D9E0'}`,
          borderRadius: '8px',
          fontSize: '13px',
          boxShadow: isDark
            ? '0 8px 24px rgba(1, 4, 9, 0.5)'
            : '0 8px 24px rgba(31, 35, 40, 0.12)',
        },
        success: {
          iconTheme: {
            primary: isDark ? '#3FB950' : '#1A7F37',
            secondary: isDark ? '#1C2128' : '#FFFFFF',
          },
        },
        error: {
          iconTheme: {
            primary: isDark ? '#F85149' : '#D1242F',
            secondary: isDark ? '#1C2128' : '#FFFFFF',
          },
        },
      }}
    />
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <ThemedToaster />
        <AppShell>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/analyze" element={<AnalyzePage />} />
            <Route path="/repositories" element={<RepositoriesPage />} />
            <Route path="/repositories/:id" element={<RepositoryPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/docs" element={<DocsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </ThemeProvider>
  );
}
