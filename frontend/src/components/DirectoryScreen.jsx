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
  const selectCls =
    'rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1915] dark:text-slate-200';

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0D1E19]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-xl text-xs text-slate-500 dark:text-slate-400">
            Businesses and individuals that were scored by GreenBridge and chose to be listed. Find
            trusted, low-waste places to spend and support.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onGetListed}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <PlusCircle className="h-4 w-4" /> Get listed
            </button>
            <button
              type="button"
              onClick={onRefresh}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 dark:border-slate-700 dark:bg-[#0B1915] dark:text-slate-200 dark:hover:border-emerald-600"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or impact…"
              className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1915] dark:text-slate-100"
            />
          </div>
          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            className={selectCls}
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
            className={selectCls}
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
            className={selectCls}
          >
            <option value={0}>Any eco score</option>
            <option value={70}>Eco score 70+</option>
            <option value={80}>Eco score 80+</option>
            <option value={90}>Eco score 90+</option>
          </select>
        </div>
        <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={savedOnly}
            onChange={(e) => setSavedOnly(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-emerald-600"
          />
          Show only my saved ({bookmarks.length})
        </label>
      </section>

      {loading && businesses.length === 0 ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0D1E19]">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600 dark:text-emerald-400" />
          <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
            Loading verified businesses…
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-[#0D1E19]">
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
            className="mt-3 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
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
                className="flex flex-col justify-between rounded-2xl border border-emerald-950/10 border-t-4 border-t-emerald-500 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-lg dark:border-emerald-500/20 dark:border-t-emerald-400 dark:bg-[#0D201B] dark:hover:border-emerald-500/50"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        <MapPin className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />{' '}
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
                      className="rounded-lg p-1.5 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950"
                    >
                      {saved ? (
                        <BookmarkCheck className="h-5 w-5" />
                      ) : (
                        <Bookmark className="h-5 w-5 text-slate-400" />
                      )}
                    </button>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl bg-emerald-50/70 p-2.5 text-center ring-1 ring-emerald-200/70 dark:bg-emerald-950/50 dark:ring-emerald-800/60">
                      <div className="text-lg font-extrabold text-emerald-800 dark:text-emerald-300">
                        {b.green_score}
                        <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                          /100
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-900 dark:text-emerald-200">
                        Eco-Savings
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-2.5 text-center ring-1 ring-slate-200/80 dark:bg-[#0B1915] dark:ring-slate-700/70">
                      <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                        {b.financial_score}
                        <span className="text-xs font-medium text-slate-400">/100</span>
                      </div>
                      <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                        Loan Readiness
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:bg-[#0B1915] dark:text-slate-200">
                    <Leaf className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span className="truncate">{b.impact_tag}</span>
                  </div>
                  <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 dark:text-emerald-400">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />{' '}
                    <span>
                      {tierShort(b.financing_tier)} • {b.financing_tier}
                    </span>
                  </p>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => open(b, 'offer')}
                    className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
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
                <div className="text-xs text-emerald-900 dark:text-emerald-200">Eco-Savings</div>
              </div>
              <div className="rounded-xl bg-slate-100 p-3 text-center dark:bg-[#0B1915]">
                <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {selected.financial_score}/100
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-300">Loan Readiness</div>
              </div>
            </div>
            <div className="mt-4 space-y-2 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#0B1915]">
                <strong className="text-slate-700 dark:text-slate-200">Impact: </strong>
                <span className="text-emerald-800 dark:text-emerald-300">
                  {selected.impact_tag}
                </span>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-slate-700 dark:bg-[#0B1915] dark:text-slate-200">
                <strong>Financing tier: </strong>
                {selected.financing_tier}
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
                  <Send className="h-4 w-4" />{' '}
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
