import React from 'react';
import {
  Leaf,
  Home,
  Clock,
  Globe,
  BookOpen
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'assess', label: 'Check My Score', short: 'Score', icon: Home },
  { id: 'history', label: 'My Progress', short: 'Progress', icon: Clock },
  { id: 'radar', label: 'Country Radar', short: 'Radar', icon: Globe },
  { id: 'directory', label: 'Green Directory', short: 'Directory', icon: BookOpen }
];

export default function Navbar({ activeTab, onTabChange, apiStatus, counts = {} }) {
  const statusColor =
    apiStatus?.state === 'online' ? 'bg-[#3ecfbe]' : 'bg-neutral-500';

  return (
    <>
      {/* ── Desktop sidebar ── */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-[#2A2B2A] bg-[#141514] text-neutral-400 md:flex xl:w-64">
        {/* Logo (icon only, centered) */}
        <div className="flex items-center justify-center px-5 py-6">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#2A2B2A] bg-[#1C1D1C] text-[#3ecfbe]">
            <Leaf className="h-5 w-5" />
          </div>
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
                  <span className="ml-auto rounded-full bg-[#3ecfbe] px-2 py-0.5 text-[10px] font-semibold text-[#141514]">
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
      <header className="sticky top-0 z-30 flex items-center justify-center border-b border-[#2A2B2A] bg-[#141514] px-4 py-3 text-[#3ecfbe] md:hidden">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A2B2A] bg-[#1C1D1C] text-[#3ecfbe]">
          <Leaf className="h-4 w-4" />
        </div>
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
