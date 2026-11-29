import React from 'react';
import {
  Leaf,
  Calculator,
  History,
  Globe2,
  ShieldCheck,
  Sun,
  Moon,
  Monitor
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'assess', label: 'Check My Score', short: 'Score', icon: Calculator },
  { id: 'history', label: 'My Progress', short: 'Progress', icon: History },
  { id: 'radar', label: 'Country Radar', short: 'Radar', icon: Globe2 },
  { id: 'directory', label: 'Green Directory', short: 'Directory', icon: ShieldCheck }
];

const THEME_OPTIONS = [
  { id: 'light', icon: Sun, label: 'Light' },
  { id: 'dark', icon: Moon, label: 'Dark' },
  { id: 'auto', icon: Monitor, label: 'Auto' }
];

function ThemeToggle({ theme, setTheme, compact = false }) {
  return (
    <div
      className={`inline-flex items-center rounded-xl bg-white/10 p-0.5 ring-1 ring-white/10 ${compact ? '' : 'w-full'}`}
      role="group"
      aria-label="Theme mode"
    >
      {THEME_OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const active = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTheme(opt.id)}
            title={`${opt.label} theme`}
            className={`flex items-center justify-center gap-1 rounded-lg text-[11px] font-semibold transition-all ${
              compact ? 'p-1.5' : 'flex-1 py-1.5'
            } ${
              active
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {!compact && <span>{opt.label}</span>}
          </button>
        );
      })}
    </div>
  );
}

export default function Navbar({ activeTab, onTabChange, apiStatus, counts, theme, setTheme }) {
  const statusColor =
    apiStatus?.state === 'online' ? 'bg-emerald-400' :
    apiStatus?.state === 'offline' ? 'bg-slate-400' : 'bg-amber-400 animate-pulse';

  return (
    <>
      {/* ── Desktop sidebar ── */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-emerald-950/60 bg-[#0B1F1A] text-slate-200 md:flex xl:w-64">
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-6">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/30">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-bold leading-tight tracking-tight text-white">GreenBridge</div>
            <div className="text-[11px] font-medium text-emerald-400">Finance • SDG 12</div>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 space-y-0.5 px-3" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${
                  active
                    ? 'bg-emerald-500/15 text-white ring-1 ring-emerald-400/25'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 h-5 w-5 shrink-0 ${active ? 'text-emerald-300' : ''}`} />
                <span className="text-sm font-semibold">{item.label}</span>
                {counts[item.id] > 0 && (
                  <span className="ml-auto rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                    {counts[item.id]}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer strip */}
        <div className="space-y-3 border-t border-white/10 px-4 py-4">
          <ThemeToggle theme={theme} setTheme={setTheme} />
          <div className="flex items-center gap-2 px-1">
            <span className={`h-2 w-2 rounded-full ${statusColor}`} />
            <span className="text-xs text-slate-400">
              {apiStatus?.state === 'online' ? 'System online'
                : apiStatus?.state === 'offline' ? 'Offline mode'
                : 'Connecting…'}
            </span>
          </div>
          <p className="px-1 text-[10px] leading-snug text-slate-500">
            10Alytics Global Hackathon 2026 • Team 250
          </p>
        </div>
      </aside>

      {/* ── Mobile top bar ── */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-emerald-950/60 bg-[#0B1F1A] px-4 py-3 text-white shadow-sm md:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-slate-950">
            <Leaf className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold tracking-tight">GreenBridge</span>
        </div>
        <ThemeToggle theme={theme} setTheme={setTheme} compact />
      </header>

      {/* ── Mobile bottom nav ── */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0B1F1A]/95 md:hidden"
        aria-label="Mobile"
      >
        <div className="grid grid-cols-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex flex-col items-center gap-1 py-3 text-[11px] font-semibold transition-colors ${
                  active ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <span className="relative">
                  <Icon className="h-5 w-5" />
                  {counts[item.id] > 0 && (
                    <span className="absolute -right-3 -top-1.5 rounded-full bg-emerald-600 px-1.5 text-[10px] font-bold text-white dark:bg-emerald-500">
                      {counts[item.id]}
                    </span>
                  )}
                </span>
                {item.short}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
