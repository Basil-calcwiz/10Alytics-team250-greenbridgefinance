import React from 'react';
import {
  Calculator,
  Globe2,
  ShieldCheck,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export function WorkspaceNavBar({
  sectionLabel,
  canGoBack,
  canGoForward,
  onBack,
  onForward
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onBack}
          disabled={!canGoBack}
          aria-label="Go back"
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition-all hover:border-emerald-300 hover:text-emerald-800 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:bg-[#0D201B] dark:text-slate-200 dark:hover:border-emerald-600 dark:hover:text-emerald-300"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </button>
        <button
          type="button"
          onClick={onForward}
          disabled={!canGoForward}
          aria-label="Go forward"
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition-all hover:border-emerald-300 hover:text-emerald-800 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:bg-[#0D201B] dark:text-slate-200 dark:hover:border-emerald-600 dark:hover:text-emerald-300"
        >
          <span>Forward</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <span className="hidden sm:inline">GreenBridge Finance</span>
        <span className="hidden text-slate-300 dark:text-slate-600 sm:inline">/</span>
        <span className="font-semibold text-slate-800 dark:text-slate-200">{sectionLabel}</span>
      </div>
    </div>
  );
}

export function PageHero({ title, subtitle, chips = [], roleBanner = false, activeTab, onTabChange }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-teal-700 to-cyan-800 px-6 py-6 text-white shadow-lg shadow-emerald-950/10 ring-1 ring-white/15 dark:from-[#0C352B] dark:via-[#0B2D2A] dark:to-[#0A2934] dark:ring-emerald-400/20 sm:px-8 sm:py-7">
      {/* Subtle Ambient Glow Orbs */}
      <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-emerald-300/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-20 h-56 w-56 rounded-full bg-cyan-300/20 blur-3xl" />

      <div className="relative">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{title}</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-emerald-50/90">{subtitle}</p>

        {chips.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {chips.map((c) => (
              <span
                key={c.label}
                className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-md"
              >
                <strong className="text-white">{c.value}</strong>{' '}
                <span className="text-emerald-50/90">{c.label}</span>
              </span>
            ))}
          </div>
        )}

        {roleBanner && onTabChange && (
          <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-white/15 pt-4 sm:grid-cols-3">
            {[
              {
                id: 'assess',
                title: 'Small Businesses & Individuals',
                desc: 'Check scores, simulate upgrades & match green offers',
                icon: Calculator
              },
              {
                id: 'radar',
                title: 'Lenders, Banks & NGOs',
                desc: 'Explore 152 Findex markets & simulate green growth',
                icon: Globe2
              },
              {
                id: 'directory',
                title: 'Conscious Public & Partners',
                desc: 'Discover verified low-waste businesses to support',
                icon: ShieldCheck
              }
            ].map((role) => {
              const Icon = role.icon;
              const isCurrent = activeTab === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => onTabChange(role.id)}
                  className={`group flex items-start gap-2.5 rounded-2xl p-3 text-left transition-all duration-200 ${
                    isCurrent
                      ? 'bg-white/20 ring-1 ring-white/40 backdrop-blur-md'
                      : 'bg-white/10 hover:bg-white/15 ring-1 ring-white/10 backdrop-blur-sm'
                  }`}
                >
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-emerald-100">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-white">{role.title}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-emerald-200 opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-emerald-50/80">
                      {role.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="mt-10 border-t border-emerald-950/10 pt-6 text-xs text-slate-500 dark:border-emerald-500/15 dark:text-slate-400">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <p className="font-bold text-slate-800 dark:text-slate-200">Our mission</p>
          <p className="mt-1 leading-relaxed">
            Connect people and small businesses that waste less with fairer access to finance,
            supporting UN SDG 12 (Responsible Consumption &amp; Production).
          </p>
        </div>
        <div>
          <p className="font-bold text-slate-800 dark:text-slate-200">Data &amp; ML models</p>
          <p className="mt-1 leading-relaxed">
            Powered by validated World Bank Global Findex 2024 (152 countries, 0 missing values)
            and 11,000+ ESG records with Random Forest (83.87% accuracy) + SHAP explainability.
            Scores and partner offers are indicative.
          </p>
        </div>
        <div>
          <p className="font-bold text-slate-800 dark:text-slate-200">Access model</p>
          <p className="mt-1 leading-relaxed">
            All portals are unlocked for seamless exploration. In production, businesses,
            individuals, and lenders sign into dedicated role-based workspaces.
          </p>
        </div>
      </div>
      <p className="mt-5 pb-2 text-center text-[11px] text-slate-400 dark:text-slate-500">
        GreenBridge Finance • 10Alytics Global Hackathon 2026 • Team 250
      </p>
    </footer>
  );
}
