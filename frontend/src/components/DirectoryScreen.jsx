import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  Search,
  MapPin,
  Leaf,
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
    'nb-select text-xs';

  return (
    <div className="space-y-6">
      {/* Filter bar */}
      <div className="nb-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Businesses scored by GreenBridge that chose to be publicly listed.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onGetListed}
              className="nb-btn-primary flex items-center gap-1.5 text-xs"
            >
              <PlusCircle className="h-4 w-4" /> Get listed
            </button>
            <button
              type="button"
              onClick={onRefresh}
              className="nb-btn-secondary text-xs"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or impact…"
              className="nb-input pl-9 text-xs"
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

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={savedOnly}
            onChange={(e) => setSavedOnly(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-emerald-600"
          />
          Show saved only ({bookmarks.length})
        </label>
      </div>

      {/* Grid / states */}
      {loading && businesses.length === 0 ? (
        <div className="nb-card flex min-h-[240px] flex-col items-center justify-center text-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600 dark:text-emerald-400" />
          <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
            Loading verified businesses…
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="nb-card flex min-h-[200px] flex-col items-center justify-center text-center">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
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
            className="mt-3 nb-btn-primary text-xs"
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
                className="flex flex-col justify-between rounded-2xl border border-slate-200 border-t-4 border-t-emerald-500 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:border-t-emerald-400 dark:bg-[#0D201B]"
              >
                <div className="space-y-3">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                        <MapPin className="h-3 w-3 text-emerald-500" />
                        {prof.label} • {b.user_type === 'Individual' ? 'Personal' : 'Business'}
                      </span>
                      <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                        {b.business_name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{b.sector}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(b.id)}
                      aria-label={saved ? 'Remove from saved' : 'Save'}
                      className="shrink-0 rounded-lg p-1.5 transition hover:bg-emerald-50 dark:hover:bg-emerald-950"
                    >
                      {saved
                        ? <BookmarkCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        : <Bookmark className="h-5 w-5 text-slate-300 dark:text-slate-600" />}
                    </button>
                  </div>

                  {/* Score pills */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl bg-emerald-50 p-3 text-center ring-1 ring-emerald-200/60 dark:bg-emerald-950/40 dark:ring-emerald-800/50">
                      <div className="text-xl font-extrabold text-emerald-800 dark:text-emerald-300 tabular-nums">
                        {b.green_score}
                        <span className="text-xs font-medium text-emerald-500 dark:text-emerald-500">/100</span>
                      </div>
                      <div className="mt-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        Eco-Savings
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3 text-center ring-1 ring-slate-200/60 dark:bg-slate-800/40 dark:ring-slate-700/50">
                      <div className="text-xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                        {b.financial_score}
                        <span className="text-xs font-medium text-slate-400">/100</span>
                      </div>
                      <div className="mt-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Loan Readiness
                      </div>
                    </div>
                  </div>

                  {/* Impact tag */}
                  <div className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
                    <Leaf className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <span className="truncate">{b.impact_tag}</span>
                  </div>

                  {/* Tier */}
                  <p className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    {tierShort(b.financing_tier)} • {b.financing_tier}
                  </p>
                </div>

                {/* Actions */}
                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => open(b, 'offer')}
                    className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                  >
                    View profile
                  </button>
                  <button
                    type="button"
                    onClick={() => open(b, 'funding')}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#0B1F1A] px-3 py-2 text-xs font-bold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#0D1E19]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {mode === 'offer' ? 'Verified green profile' : 'Funding introduction'}
                </span>
                <h3 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
                  {selected.business_name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {getCountryProfile(selected.country).label} • {selected.sector}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-emerald-50 p-3 text-center dark:bg-emerald-950/60">
                <div className="text-xl font-extrabold text-emerald-800 dark:text-emerald-300">
                  {selected.green_score}/100
                </div>
                <div className="text-xs text-emerald-700 dark:text-emerald-200">Eco-Savings</div>
              </div>
              <div className="rounded-xl bg-slate-100 p-3 text-center dark:bg-[#0B1915]">
                <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {selected.financial_score}/100
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">Loan Readiness</div>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#0B1915]">
                <strong className="text-slate-700 dark:text-slate-200">Impact: </strong>
                <span className="text-emerald-800 dark:text-emerald-300">{selected.impact_tag}</span>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-slate-700 dark:bg-[#0B1915] dark:text-slate-200">
                <strong>Financing tier: </strong>{selected.financing_tier}
              </div>
              {selected.recommendations?.length > 0 && (
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#0B1915]">
                  <p className="font-bold text-slate-700 dark:text-slate-200">Growth plan</p>
                  <ul className="mt-1.5 space-y-1 text-slate-600 dark:text-slate-300">
                    {selected.recommendations.map((r, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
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
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  <Send className="h-4 w-4" />
                  {mode === 'offer' ? 'Support this business' : 'Request an introduction'}
                </button>
              ) : (
                <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-200 dark:ring-emerald-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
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
