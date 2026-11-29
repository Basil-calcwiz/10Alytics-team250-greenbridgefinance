import React from 'react';
import { Home, Globe, BookOpen, ArrowUpRight } from 'lucide-react';

export function PageHero({ title, subtitle, chips = [], roleBanner = false, activeTab, onTabChange }) {
  return (
    <section className="mx-auto max-w-2xl py-8 text-center">
      <h1 className="font-cta text-3xl font-bold tracking-tight text-[#3ecfbe] sm:text-4xl">
        {title}
      </h1>
      <p className="font-cta mt-2.5 text-sm leading-relaxed text-neutral-400">
        {subtitle}
      </p>

      {chips.length > 0 && (
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {chips.map((c) => (
            <span
              key={c.label}
              className="rounded-full border border-[#2A2B2A] bg-[#1C1D1C] px-3.5 py-1.5 text-xs font-medium text-neutral-300"
            >
              <strong className="font-semibold text-[#3ecfbe]">{c.value}</strong>{' '}
              <span className="text-neutral-400">{c.label}</span>
            </span>
          ))}
        </div>
      )}

      {roleBanner && onTabChange && (
        <div className="mt-6 flex flex-wrap justify-center gap-2 pt-2">
          {[
            { id: 'assess', label: 'Businesses & Individuals', icon: Home },
            { id: 'radar', label: 'Lenders & NGOs', icon: Globe },
            { id: 'directory', label: 'Public & Partners', icon: BookOpen }
          ].map((role) => {
            const Icon = role.icon;
            const active = activeTab === role.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => onTabChange(role.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs ${
                  active
                    ? 'border-[#3ecfbe] bg-[#3ecfbe] font-cta font-semibold text-[#141514]'
                    : 'border-[#2A2B2A] bg-[#1C1D1C] font-medium text-neutral-300 hover:text-neutral-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {role.label}
                {active && <ArrowUpRight className="h-3.5 w-3.5 opacity-80" />}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function Footer() {
  return (
    <footer className="mt-12 border-t border-[#2A2B2A] pt-8 pb-4 text-xs text-neutral-400">
      <div className="grid gap-6 sm:grid-cols-3">
        <div>
          <p className="font-cta font-semibold text-[#3ecfbe]">Our mission</p>
          <p className="mt-1.5 leading-relaxed">
            Connect people and small businesses that waste less with fairer access to finance,
            supporting UN SDG 12 (Responsible Consumption & Production).
          </p>
        </div>
        <div>
          <p className="font-cta font-semibold text-[#3ecfbe]">Data & benchmarks</p>
          <p className="mt-1.5 leading-relaxed">
            Country benchmarks aligned with World Bank Global Findex 2024. Scores and partner
            offers are indicative.
          </p>
        </div>
        <div>
          <p className="font-cta font-semibold text-[#3ecfbe]">Access model</p>
          <p className="mt-1.5 leading-relaxed">
            All portals are unlocked for seamless exploration. In production, businesses,
            individuals, and lenders sign into dedicated role-based workspaces.
          </p>
        </div>
      </div>
      <p className="mt-6 text-center text-[11px] text-neutral-500">
        GreenBridge Finance • 10Alytics Global Hackathon 2026 • Team 250
      </p>
    </footer>
  );
}
