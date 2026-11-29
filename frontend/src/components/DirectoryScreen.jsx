import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  Search,
  MapPin,
  Leaf,
  Check,
  CheckCircle2,
  X,
  Send,
  Loader2,
  Bookmark,
  BookmarkCheck,
  PlusCircle
} from 'lucide-react';
import { getCountryProfile, normalizeCountryKey } from '../utils/localization';
import { tierShort } from '../utils/scoringMirror';

export default function DirectoryScreen({
  businesses,
  loading,
  onRefresh,
  bookmarks,
  onToggleBookmark,
  onGetListed
}) {
  const [countryFilter, setCountryFilter] = useState('All');
  const [sectorFilter, setSectorFilter] = useState('All');
  const [minGreen, setMinGreen] = useState(0);
  const [query, setQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [selected, setSelected] = useState(null);
  const [mode, setMode] = useState('offer');
  const [sent, setSent] = useState(false);

  const countries = useMemo(
    () => ['All', ...new Set(businesses.map((b) => normalizeCountryKey(b.country)))],
    [businesses]
  );
  const sectors = useMemo(
    () => ['All', ...new Set(businesses.map((b) => b.sector).filter(Boolean))],
    [businesses]
  );

  const filtered = useMemo(
    () =>
      businesses.filter((b) => {
        if (savedOnly && !bookmarks.includes(b.id)) return false;
        if (countryFilter !== 'All' && normalizeCountryKey(b.country) !== countryFilter)
          return false;
        if (sectorFilter !== 'All' && b.sector !== sectorFilter) return false;
        if (Number(b.green_score) < minGreen) return false;
        if (
          query.trim() &&
          !`${b.business_name} ${b.sector} ${b.impact_tag} ${b.country}`
            .toLowerCase()
            .includes(query.toLowerCase())
        )
          return false;
        return true;
      }),
    [businesses, bookmarks, savedOnly, countryFilter, sectorFilter, minGreen, query]
  );

  const open = (b, m) => {
    setSelected(b);
    setMode(m);
    setSent(false);
  };

  const filterSelectCls =
    'w-full cursor-pointer rounded-lg border border-[#2A2B2A] bg-[#141514] px-3 py-2 text-xs text-neutral-200 focus:border-[#3ecfbe] focus:outline-none';

  return (
    <div className="space-y-6">
      {/* Filter bar */}
      <div className="space-y-4 rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-neutral-400">
            Businesses scored by GreenBridge that chose to be publicly listed.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onGetListed}
              className="font-cta inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3ecfbe] px-3.5 py-2 text-xs font-semibold text-[#141514] hover:bg-[#35b8a9]"
            >
              <PlusCircle className="h-4 w-4" /> Get listed
            </button>
            <button
              type="button"
              onClick={onRefresh}
              className="font-cta inline-flex items-center justify-center rounded-lg border border-[#2A2B2A] bg-[#171817] px-3.5 py-2 text-xs font-medium text-neutral-200 hover:bg-[#252625]"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or impact…"
              className="w-full rounded-lg border border-[#2A2B2A] bg-[#141514] py-2 pl-9 pr-3 text-xs text-neutral-100 placeholder:text-neutral-500 focus:border-[#3ecfbe] focus:outline-none"
            />
          </div>
          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            className={filterSelectCls}
          >
            {countries.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All countries' : getCountryProfile(c).label}
              </option>
            ))}
          </select>
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className={filterSelectCls}
          >
            {sectors.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All sectors' : s}
              </option>
            ))}
          </select>
          <select
            value={minGreen}
            onChange={(e) => setMinGreen(Number(e.target.value))}
            className={filterSelectCls}
          >
            <option value={0}>Any eco score</option>
            <option value={70}>Eco 70+</option>
            <option value={80}>Eco 80+</option>
            <option value={90}>Eco 90+</option>
          </select>
        </div>

        <label className="inline-flex cursor-pointer select-none items-center gap-2.5 text-xs font-medium text-neutral-300">
          <input
            type="checkbox"
            checked={savedOnly}
            onChange={(e) => setSavedOnly(e.target.checked)}
            className="sr-only"
          />
          <span
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
              savedOnly
                ? 'border-[#3ecfbe] bg-[#3ecfbe] text-[#141514]'
                : 'border-[#3A3B3A] bg-[#141514]'
            }`}
            aria-hidden="true"
          >
            {savedOnly && <Check className="h-2.5 w-2.5 stroke-[3]" />}
          </span>
          <span>Show saved only ({bookmarks.length})</span>
        </label>
      </div>

      {/* Grid / states */}
      {loading && businesses.length === 0 ? (
        <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5 text-center">
          <Loader2 className="h-7 w-7 text-neutral-500" />
          <p className="mt-3 text-sm font-medium text-neutral-200">
            Loading verified businesses…
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex min-h-[200px] flex-col items-center justify-center rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5 text-center">
          <p className="text-sm font-medium text-neutral-100">
            Nothing matches these filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setCountryFilter('All');
              setSectorFilter('All');
              setMinGreen(0);
              setQuery('');
              setSavedOnly(false);
            }}
            className="font-cta mt-3 inline-flex items-center justify-center rounded-lg bg-[#3ecfbe] px-3.5 py-2 text-xs font-semibold text-[#141514] hover:bg-[#35b8a9]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((b) => {
            const prof = getCountryProfile(b.country);
            const saved = bookmarks.includes(b.id);
            return (
              <article
                key={b.id}
                className="flex flex-col justify-between rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5"
              >
                <div className="space-y-3">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-neutral-400">
                        <MapPin className="h-3 w-3 text-neutral-500" />
                        {prof.label} • {b.user_type === 'Individual' ? 'Personal' : 'Business'}
                      </span>
                      <h3 className="font-cta mt-1 text-base font-semibold text-neutral-100">
                        {b.business_name}
                      </h3>
                      <p className="text-xs text-neutral-400">{b.sector}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(b.id)}
                      aria-label={saved ? 'Remove from saved' : 'Save'}
                      className="shrink-0 rounded-lg p-1.5 hover:bg-[#252625]"
                    >
                      {saved
                        ? <BookmarkCheck className="h-5 w-5 text-[#3ecfbe]" />
                        : <Bookmark className="h-5 w-5 text-neutral-600" />}
                    </button>
                  </div>

                  {/* Score pills */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-lg border border-[#2A2B2A] bg-[#171817] p-3 text-center">
                      <div className="text-xl font-semibold text-[#3ecfbe] tabular-nums">
                        {b.green_score}
                        <span className="text-xs font-normal text-neutral-500">/100</span>
                      </div>
                      <div className="mt-0.5 text-[11px] font-medium text-neutral-400">
                        Eco-Savings
                      </div>
                    </div>
                    <div className="rounded-lg border border-[#2A2B2A] bg-[#171817] p-3 text-center">
                      <div className="text-xl font-semibold text-neutral-100 tabular-nums">
                        {b.financial_score}
                        <span className="text-xs font-normal text-neutral-500">/100</span>
                      </div>
                      <div className="mt-0.5 text-[11px] font-medium text-neutral-400">
                        Loan Readiness
                      </div>
                    </div>
                  </div>

                  {/* Impact tag */}
                  <div className="flex items-center gap-2 rounded-lg border border-[#2A2B2A] bg-[#171817] px-3 py-2 text-xs font-medium text-neutral-300">
                    <Leaf className="h-3.5 w-3.5 shrink-0 text-[#3ecfbe]" />
                    <span className="truncate">{b.impact_tag}</span>
                  </div>

                  {/* Tier */}
                  <p className="flex items-center gap-1.5 text-xs font-medium text-neutral-300">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#3ecfbe]" />
                    {tierShort(b.financing_tier)} • {b.financing_tier}
                  </p>
                </div>

                {/* Actions */}
                <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#2A2B2A] pt-4">
                  <button
                    type="button"
                    onClick={() => open(b, 'offer')}
                    className="font-cta inline-flex items-center justify-center rounded-lg border border-[#2A2B2A] bg-[#171817] px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-[#252625]"
                  >
                    View profile
                  </button>
                  <button
                    type="button"
                    onClick={() => open(b, 'funding')}
                    className="font-cta inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3ecfbe] px-3 py-2 text-xs font-semibold text-[#141514] hover:bg-[#35b8a9]"
                  >
                    <Send className="h-3.5 w-3.5" /> Funding intro
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Detail modal — logic unchanged */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#2A2B2A] pb-4">
              <div>
                <span className="text-xs font-medium text-[#3ecfbe]">
                  {mode === 'offer' ? 'Verified green profile' : 'Funding introduction'}
                </span>
                <h3 className="font-cta mt-0.5 text-lg font-semibold text-neutral-100">
                  {selected.business_name}
                </h3>
                <p className="text-xs text-neutral-400">
                  {getCountryProfile(selected.country).label} • {selected.sector}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-neutral-400 hover:bg-[#252625] hover:text-neutral-100"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-[#2A2B2A] bg-[#171817] p-3 text-center">
                <div className="text-xl font-semibold text-[#3ecfbe] tabular-nums">
                  {selected.green_score}/100
                </div>
                <div className="text-xs text-neutral-400">Eco-Savings</div>
              </div>
              <div className="rounded-lg border border-[#2A2B2A] bg-[#171817] p-3 text-center">
                <div className="text-xl font-semibold text-neutral-100 tabular-nums">
                  {selected.financial_score}/100
                </div>
                <div className="text-xs text-neutral-400">Loan Readiness</div>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div className="rounded-lg border border-[#2A2B2A] bg-[#171817] p-3 text-neutral-300">
                <strong className="font-semibold text-neutral-100">Impact: </strong>
                <span>{selected.impact_tag}</span>
              </div>
              <div className="rounded-lg border border-[#2A2B2A] bg-[#171817] p-3 text-neutral-300">
                <strong className="font-semibold text-neutral-100">Financing tier: </strong>
                {selected.financing_tier}
              </div>
              {selected.recommendations?.length > 0 && (
                <div className="rounded-lg border border-[#2A2B2A] bg-[#171817] p-3">
                  <p className="font-cta font-semibold text-neutral-100">Growth plan</p>
                  <ul className="mt-1.5 space-y-1 text-neutral-300">
                    {selected.recommendations.map((r, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3ecfbe]" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-5">
              {!sent ? (
                <button
                  type="button"
                  onClick={() => setSent(true)}
                  className="font-cta flex w-full items-center justify-center gap-2 rounded-lg bg-[#3ecfbe] px-4 py-2.5 text-sm font-semibold text-[#141514] hover:bg-[#35b8a9]"
                >
                  <Send className="h-4 w-4" />
                  {mode === 'offer' ? 'Support this business' : 'Request an introduction'}
                </button>
              ) : (
                <div className="flex items-center justify-center gap-2 rounded-lg border border-[#2A2B2A] bg-[#171817] px-4 py-3 text-xs font-medium text-neutral-200">
                  <CheckCircle2 className="h-4 w-4 text-[#3ecfbe]" />
                  {mode === 'offer'
                    ? 'Thanks! In the full product this opens a verified partner offer.'
                    : 'Request recorded. In the full product the business would be notified.'}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
