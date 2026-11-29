import React from 'react';
import { Calculator, Globe2, ShieldCheck, ArrowUpRight } from 'lucide-react';

export function PageHero({ title, subtitle, chips = [], roleBanner = false, activeTab, onTabChange }) {
  return (
    <section className="rounded-2xl bg-gradient-to-br from-emerald-800 via-teal-700 to-cyan-800 px-6 py-8 text-white shadow-lg ring-1 ring-white/10 dark:from-[#0C352B] dark:via-[#0B2D2A] dark:to-[#0A2934] sm:px-8">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-emerald-50/85">{subtitle}</p>

        {chips.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {chips.map((c) => (
              <span
                key={c.label}
                className="rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md ring-1 ring-white/20"
              >
                <strong>{c.value}</strong>{' '}
                <span className="text-emerald-50/80">{c.label}</span>
              </span>
            ))}
          </div>
        )}

        {roleBanner && onTabChange && (
          <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
            {[
              { id: 'assess', label: 'Businesses & Individuals', icon: Calculator },
              { id: 'radar', label: 'Lenders & NGOs', icon: Globe2 },
              { id: 'directory', label: 'Public & Partners', icon: ShieldCheck }
            ].map((role) => {
              const Icon = role.icon;
              const active = activeTab === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => onTabChange(role.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                    active
                      ? 'bg-white/25 text-white ring-1 ring-white/40'
                      : 'bg-white/10 text-emerald-50/80 hover:bg-white/18 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {role.label}
                  {active && <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />}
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
    <footer className="mt-12 border-t border-slate-200 pt-8 pb-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
      <div className="grid gap-6 sm:grid-cols-3">
        <div>
          <p className="font-bold text-slate-800 dark:text-slate-200">Our mission</p>
          <p className="mt-1.5 leading-relaxed">
            Connect people and small businesses that waste less with fairer access to finance,
            supporting UN SDG 12 (Responsible Consumption & Production).
          </p>
        </div>
        <div>
          <p className="font-bold text-slate-800 dark:text-slate-200">Data & benchmarks</p>
          <p className="mt-1.5 leading-relaxed">
            Country benchmarks aligned with World Bank Global Findex 2024. Scores and partner
            offers are indicative.
          </p>
        </div>
        <div>
          <p className="font-bold text-slate-800 dark:text-slate-200">Access model</p>
          <p className="mt-1.5 leading-relaxed">
            All portals are unlocked for seamless exploration. In production, businesses,
            individuals, and lenders sign into dedicated role-based workspaces.
          </p>
        </div>
      </div>
      <p className="mt-6 text-center text-[11px] text-slate-400 dark:text-slate-500">
        GreenBridge Finance • 10Alytics Global Hackathon 2026 • Team 250
      </p>
    </footer>
  );
}
