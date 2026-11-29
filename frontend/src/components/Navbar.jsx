import React from 'react';
import {
  Leaf,
  Home,
  TrendingUp,
  Globe,
  BookOpen
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'assess', label: 'Home', short: 'Home', icon: Home },
  { id: 'history', label: 'Progress', short: 'Progress', icon: TrendingUp },
  { id: 'radar', label: 'Countries', short: 'Countries', icon: Globe },
  { id: 'directory', label: 'Directory', short: 'Directory', icon: BookOpen }
];

export default function Navbar({ activeTab, onTabChange, apiStatus, counts = {} }) {
  const statusColor =
    apiStatus?.state === 'online' ? 'bg-[#3ecfbe]' : 'bg-neutral-500';

  return (
    <>
      {/* ── Desktop sidebar ── */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-[#2A2B2A] bg-[#141514] text-neutral-400 md:flex xl:w-64">
        {/* Logo — left-aligned, Agrave Pro */}
        <div className="flex items-center gap-2.5 px-5 py-6">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#2A2B2A] bg-[#1C1D1C] text-[#3ecfbe]">
            <Leaf className="h-5 w-5" />
          </div>
          <span
            style={{ fontFamily: "'Agrave Pro', 'Jost', 'Geist Variable', sans-serif", letterSpacing: '-0.025em' }}
            className="text-lg font-bold text-[#3ecfbe]"
          >
            GreenBridge
          </span>
        </div>

        {/* Nav items */}
        <nav className="flex-1 space-y-1 px-3" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm ${
                  active
                    ? 'bg-[#1C1D1C] font-medium text-[#3ecfbe]'
                    : 'text-neutral-400 hover:bg-[#1C1D1C] hover:text-neutral-100'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#3ecfbe]' : 'text-neutral-400'}`} />
                <span>{item.label}</span>
                {counts[item.id] > 0 && (
                  <span className="ml-auto inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#3ecfbe] px-1.5 text-[10px] font-semibold leading-none tabular-nums text-[#141514]">
                    {counts[item.id]}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer strip */}
        <div className="space-y-2 border-t border-[#2A2B2A] px-4 py-4">
          <div className="flex items-center gap-2 px-1">
            <span className={`h-2 w-2 rounded-full ${statusColor}`} />
            <span className="text-xs text-neutral-400">
              {apiStatus?.state === 'online' ? 'System online'
                : apiStatus?.state === 'offline' ? 'Offline mode'
                : 'Connecting…'}
            </span>
          </div>
          <p className="px-1 text-[10px] leading-snug text-neutral-500">
            10Alytics Global Hackathon 2026 • Team 250
          </p>
        </div>
      </aside>

      {/* ── Mobile top bar ── */}
      <header className="sticky top-0 z-30 flex items-center justify-center gap-2 border-b border-[#2A2B2A] bg-[#141514] px-4 py-3 md:hidden">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#2A2B2A] bg-[#1C1D1C] text-[#3ecfbe]">
          <Leaf className="h-4 w-4" />
        </div>
        <span
          style={{ fontFamily: "'Agrave Pro', 'Jost', 'Geist Variable', sans-serif", letterSpacing: '-0.025em' }}
          className="text-base font-bold text-[#3ecfbe]"
        >
          GreenBridge
        </span>
      </header>

      {/* ── Mobile bottom nav ── */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#2A2B2A] bg-[#141514] md:hidden"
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
                className={`flex flex-col items-center gap-1 py-3 text-[11px] ${
                  active ? 'font-medium text-[#3ecfbe]' : 'text-neutral-400'
                }`}
              >
                <span className="relative">
                  <Icon className="h-5 w-5" />
                  {counts[item.id] > 0 && (
                    <span className="absolute -right-3 -top-1.5 rounded-full bg-[#3ecfbe] px-1.5 text-[10px] font-semibold text-[#141514]">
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
