import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Navbar, { NAV_ITEMS } from './components/Navbar';
import { WorkspaceNavBar, PageHero, Footer } from './components/Layout';
import AssessScreen from './components/AssessScreen';
import HistoryScreen from './components/HistoryScreen';
import AnalyticsScreen from './components/AnalyticsScreen';
import DirectoryScreen from './components/DirectoryScreen';
import { checkApiHealth, fetchCountryAnalytics, fetchDirectory } from './services/api';
import {
  loadHistory,
  saveToHistory,
  removeFromHistory,
  loadBookmarks,
  toggleBookmark
} from './utils/storage';
import { useTheme } from './hooks/useTheme';

const HEROES = {
  assess: {
    title: 'Check your score. Unlock greener, cheaper finance.',
    subtitle:
      'Find out how ready you are for a loan, how well you cut fuel, power and waste costs, and exactly what to change to qualify for better terms.'
  },
  history: {
    title: 'My Progress',
    subtitle:
      'Every score you check is saved on this device. Come back, improve, and watch your numbers climb.'
  },
  radar: {
    title: 'Country Radar',
    subtitle:
      'For lenders, funds and NGOs: explore all 152 Global Findex 2024 economies, simulate green finance upgrades, and pinpoint high-impact markets.'
  },
  directory: {
    title: 'Green Directory',
    subtitle:
      'Trusted, low-waste businesses and people, verified by their score. Spend and support responsibly.'
  }
};

export default function App() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [navHistory, setNavHistory] = useState({ stack: ['assess'], index: 0 });
  const activeTab = navHistory.stack[navHistory.index];
  const canGoBack = navHistory.index > 0;
  const canGoForward = navHistory.index < navHistory.stack.length - 1;

  const navigateTo = useCallback((nextTab) => {
    setNavHistory((prev) => {
      if (prev.stack[prev.index] === nextTab) return prev;
      const truncated = prev.stack.slice(0, prev.index + 1);
      return { stack: [...truncated, nextTab], index: truncated.length };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goBack = useCallback(() => {
    setNavHistory((prev) =>
      prev.index > 0 ? { ...prev, index: prev.index - 1 } : prev
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goForward = useCallback(() => {
    setNavHistory((prev) =>
      prev.index < prev.stack.length - 1 ? { ...prev, index: prev.index + 1 } : prev
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const [apiStatus, setApiStatus] = useState({ state: 'waking', dbStatus: '' });
  const [countries, setCountries] = useState([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [businesses, setBusinesses] = useState([]);
  const [directoryLoading, setDirectoryLoading] = useState(true);
  const [history, setHistory] = useState(() => loadHistory());
  const [bookmarks, setBookmarks] = useState(() => loadBookmarks());
  const [prefill, setPrefill] = useState(null);

  const loadDirectory = useCallback(async () => {
    setDirectoryLoading(true);
    const res = await fetchDirectory();
    setBusinesses((prev) => {
      const localOnly = prev.filter((b) => String(b.id).startsWith('local-'));
      const ids = new Set(res.businesses.map((b) => b.id));
      return [...localOnly.filter((b) => !ids.has(b.id)), ...res.businesses];
    });
    setDirectoryLoading(false);
    return res.source;
  }, []);

  const loadAnalytics = useCallback(async () => {
    setAnalyticsLoading(true);
    const res = await fetchCountryAnalytics();
    setCountries(res.countries);
    setAnalyticsLoading(false);
    return res.source;
  }, []);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      const [health, dirSrc, anaSrc] = await Promise.all([
        checkApiHealth(),
        loadDirectory(),
        loadAnalytics()
      ]);
      if (!mounted) return;
      setApiStatus({ state: health.online ? 'online' : 'offline', dbStatus: health.dbStatus });
      // If Render woke up mid-flight and either endpoint fell back, re-fetch live data immediately
      if (health.online && (dirSrc === 'fallback' || anaSrc === 'fallback')) {
        if (dirSrc === 'fallback') loadDirectory();
        if (anaSrc === 'fallback') loadAnalytics();
      }
    };
    init();
    return () => {
      mounted = false;
    };
  }, [loadDirectory, loadAnalytics]);

  const handleAssessed = (assessment, inputs) => {
    setHistory(
      saveToHistory({ id: assessment.id, saved_at: new Date().toISOString(), assessment, inputs })
    );
  };

  const handlePublished = (assessment, inputs) => {
    setHistory(
      saveToHistory({ id: assessment.id, saved_at: new Date().toISOString(), assessment, inputs })
    );
    setBusinesses((prev) =>
      prev.some((b) => b.id === assessment.id)
        ? prev.map((b) => (b.id === assessment.id ? assessment : b))
        : [assessment, ...prev]
    );
  };

  const loadFromHistory = (entry) => {
    setPrefill({ ...entry, nonce: Date.now() });
    navigateTo('assess');
  };

  const stats = useMemo(() => {
    const count = businesses.length;
    const avg = count
      ? Math.round(businesses.reduce((a, b) => a + Number(b.green_score || 0), 0) / count)
      : 0;
    return { count, avg };
  }, [businesses]);

  const hero = HEROES[activeTab];
  const sectionLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Overview';
  const chips = [
    { value: stats.count, label: 'verified in directory' },
    { value: `${stats.avg}/100`, label: 'average eco score' },
    { value: '152', label: 'economies analysed (Findex 2024)' },
    { value: '83.9%', label: 'ML readiness accuracy' }
  ];

  return (
    <div className="min-h-screen bg-[#EEF5F2] text-slate-900 transition-colors duration-200 dark:bg-[#071411] dark:text-slate-100">
      <Navbar
        activeTab={activeTab}
        onTabChange={navigateTo}
        apiStatus={apiStatus}
        counts={{ directory: stats.count, history: history.length }}
        theme={theme}
        setTheme={setTheme}
      />
      <div className="pb-24 md:pb-8 md:pl-60 xl:pl-64">
        <main className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6 lg:px-8">
          <WorkspaceNavBar
            sectionLabel={sectionLabel}
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            onBack={goBack}
            onForward={goForward}
          />

          <PageHero
            title={hero.title}
            subtitle={hero.subtitle}
            chips={chips}
            roleBanner={activeTab === 'assess'}
            activeTab={activeTab}
            onTabChange={navigateTo}
          />

          {activeTab === 'assess' && (
            <AssessScreen
              prefill={prefill}
              onAssessed={handleAssessed}
              onPublished={handlePublished}
              onJumpToDirectory={() => navigateTo('directory')}
            />
          )}
          {activeTab === 'history' && (
            <HistoryScreen
              history={history}
              onLoad={loadFromHistory}
              onRemove={(id) => setHistory(removeFromHistory(id))}
              onGoAssess={() => navigateTo('assess')}
              resolvedTheme={resolvedTheme}
            />
          )}
          {activeTab === 'radar' && (
            <AnalyticsScreen
              countries={countries}
              loading={analyticsLoading}
              resolvedTheme={resolvedTheme}
            />
          )}
          {activeTab === 'directory' && (
            <DirectoryScreen
              businesses={businesses}
              loading={directoryLoading}
              onRefresh={loadDirectory}
              bookmarks={bookmarks}
              onToggleBookmark={(id) => setBookmarks(toggleBookmark(id))}
              onGetListed={() => navigateTo('assess')}
            />
          )}

          <Footer />
        </main>
      </div>
    </div>
  );
}
