import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Navbar from './components/Navbar';
import { PageHero, Footer } from './components/Layout';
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
      'For lenders, funds and NGOs: see where people lack financial access, where climate risk is highest, and where green funding can do the most good.'
  },
  directory: {
    title: 'Green Directory',
    subtitle:
      'Trusted, low-waste businesses and people, verified by their score. Spend and support responsibly.'
  }
};

export default function App() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('assess');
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
    setActiveTab('assess');
  };

  const stats = useMemo(() => {
    const count = businesses.length;
    const avg = count
      ? Math.round(businesses.reduce((a, b) => a + Number(b.green_score || 0), 0) / count)
      : 0;
    return { count, avg };
  }, [businesses]);

  const hero = HEROES[activeTab];
  const chips = [
    { value: stats.count, label: 'verified in directory' },
    { value: `${stats.avg}/100`, label: 'average eco score' },
    { value: '152', label: 'countries analysed (Findex 2024)' },
    { value: '83.9%', label: 'ML readiness accuracy' }
  ];

  return (
    <div className="min-h-screen bg-[#EEF5F2] text-slate-900 transition-colors duration-200 dark:bg-[#071411] dark:text-slate-100">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        apiStatus={apiStatus}
        counts={{ directory: stats.count, history: history.length }}
        theme={theme}
        setTheme={setTheme}
      />
      <div className="pb-24 md:pb-8 md:pl-60 xl:pl-64">
        <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <PageHero
            title={hero.title}
            subtitle={hero.subtitle}
            chips={chips}
            roleBanner={activeTab === 'assess'}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />

          {activeTab === 'assess' && (
            <AssessScreen
              prefill={prefill}
              onAssessed={handleAssessed}
              onPublished={handlePublished}
              onJumpToDirectory={() => setActiveTab('directory')}
            />
          )}
          {activeTab === 'history' && (
            <HistoryScreen
              history={history}
              onLoad={loadFromHistory}
              onRemove={(id) => setHistory(removeFromHistory(id))}
              onGoAssess={() => setActiveTab('assess')}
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
              onGetListed={() => setActiveTab('assess')}
            />
          )}

          <Footer />
        </main>
      </div>
    </div>
  );
}
