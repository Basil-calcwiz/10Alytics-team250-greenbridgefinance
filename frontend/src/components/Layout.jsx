import React, { useEffect, useRef, useState } from 'react';
import { Home, Globe, BookOpen, ArrowUpRight } from 'lucide-react';

/**
 * RotatingWord — buttery blur-slide word cycle, Vercel/Apple style.
 *
 * Key design decisions (from research):
 *  - `overflow: hidden` clip wrapper prevents blurred text bleeding outside bounds.
 *  - Exiting word is `position: absolute` so it doesn't push layout during its out-anim.
 *  - Entering word is in normal flow and is the sizer.
 *  - translateY uses px values (not %), which are consistent and don't cause
 *    "jank" when the parent font-size changes.
 *  - Expo-out easing `cubic-bezier(0.16, 1, 0.3, 1)` on enter → starts fast,
 *    glides to a perfect stop. Fast decel-only on exit.
 *  - `backface-visibility: hidden` + `perspective` on wrapper keeps text
 *    pixel-crisp once transform reaches identity.
 *  - Invisible widest-word span prevents width jumps with zero layout shift.
 */
function RotatingWord({ words, intervalMs = 2600 }) {
  const [index, setIndex] = useState(0);
  const [exitIndex, setExitIndex] = useState(null);
  const exitTimer = useRef(null);

  useEffect(() => {
    if (!words || words.length <= 1) return;
    const id = setInterval(() => {
      setIndex((curr) => {
        setExitIndex(curr);
        clearTimeout(exitTimer.current);
        exitTimer.current = setTimeout(() => setExitIndex(null), 400);
        return (curr + 1) % words.length;
      });
    }, intervalMs);
    return () => {
      clearInterval(id);
      clearTimeout(exitTimer.current);
    };
  }, [words, intervalMs]);

  const widest = words.reduce((a, b) => (a.length >= b.length ? a : b), '');

  return (
    <span className="word-rotate-wrap" aria-live="polite" aria-atomic="true">
      {/* Invisible sizer — position:static, sets the wrapper's width & height.
          Animated words are absolute so they NEVER influence this. */}
      <span className="word-sizer" aria-hidden="true">{widest}</span>

      {exitIndex !== null && (
        <span
          key={`out-${exitIndex}`}
          className="word-blur-out text-neutral-100"
          aria-hidden="true"
        >
          {words[exitIndex]}
        </span>
      )}

      <span key={`in-${index}`} className="word-blur-in text-neutral-100">
        {words[index]}
      </span>
    </span>
  );
}

export function PageHero({
  title,
  rotatingWords,
  titleSuffix = '',
  subtitle,
  chips = [],
  roleBanner = false,
  activeTab,
  onTabChange
}) {
  return (
    <section className="mx-auto max-w-2xl py-8 text-center">
      <h1 className="font-cta text-3xl font-bold tracking-tight text-[#3ecfbe] sm:text-4xl">
        {title}{' '}
        {rotatingWords && rotatingWords.length > 0 && (
          <RotatingWord words={rotatingWords} />
        )}
        {titleSuffix && <span>{titleSuffix}</span>}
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
