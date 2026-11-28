import React from 'react';

export function PageHero({ title, subtitle, chips = [] }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 px-6 py-7 text-white shadow-lg shadow-emerald-950/15 dark:from-[#0E352B] dark:via-[#0B2A22] dark:to-[#0C3B37] dark:ring-1 dark:ring-emerald-500/20 sm:px-8">
      <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10 blur-sm" />
      <div className="pointer-events-none absolute -bottom-20 right-24 h-48 w-48 rounded-full bg-teal-300/15 blur-sm" />
      <div className="relative">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{title}</h1>
        <p className="mt-1.5 max-w-2xl text-sm text-emerald-50/90">{subtitle}</p>
        {chips.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {chips.map((c) => (
              <span
                key={c.label}
                className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/20 backdrop-blur"
              >
                <strong>{c.value}</strong>{' '}
                <span className="text-emerald-50/90">{c.label}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="mt-10 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <p className="font-bold text-slate-700 dark:text-slate-200">Our mission</p>
          <p className="mt-1 leading-relaxed">
            Connect people and small businesses that waste less with fairer access to finance,
            supporting UN SDG 12 (Responsible Consumption &amp; Production).
          </p>
        </div>
        <div>
          <p className="font-bold text-slate-700 dark:text-slate-200">Data &amp; benchmarks</p>
          <p className="mt-1 leading-relaxed">
            Country benchmarks are aligned with World Bank Global Findex 2025 (starter benchmarks
            shown ahead of final GreenFi dataset sync). Scores are indicative, not a lending offer.
          </p>
        </div>
        <div>
          <p className="font-bold text-slate-700 dark:text-slate-200">Access model</p>
          <p className="mt-1 leading-relaxed">
            All portals are unlocked for effortless exploration. In production, businesses,
            individuals, and lenders authenticate into role-based workspaces.
          </p>
        </div>
      </div>
      <p className="mt-5 pb-2 text-center text-[11px] text-slate-400 dark:text-slate-500">
        GreenBridge Finance • 10Alytics Global Hackathon 2026 • Team 250
      </p>
    </footer>
  );
}
