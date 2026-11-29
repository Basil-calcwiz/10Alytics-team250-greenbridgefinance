import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { History, Printer, Trash2, RotateCcw, ShieldCheck } from 'lucide-react';
import { getCountryProfile } from '../utils/localization';
import { tierShort } from '../utils/scoringMirror';
import { openReport } from '../utils/report';
import EcoSpendGoal from './EcoSpendGoal';

export default function HistoryScreen({ history, onLoad, onRemove, onGoAssess, resolvedTheme }) {
  const isDark = resolvedTheme === 'dark';

  const chartData = [...history].reverse().map((h, i) => ({
    run: `#${i + 1}`,
    loan: h.assessment.financial_score,
    eco: h.assessment.green_score
  }));

  return (
    <div className="animate-fade-up space-y-6">
      {/* Recurring Everyday Utility: Monthly Eco-Spend Footprint + Green Upgrade Savings Goal */}
      <EcoSpendGoal resolvedTheme={resolvedTheme} />

      {/* Score History & Trajectory */}
      {history.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-emerald-950/20 bg-white p-10 text-center shadow-sm dark:border-emerald-500/20 dark:bg-[#0D201B]">
          <History className="mx-auto h-8 w-8 text-emerald-600 dark:text-emerald-400" />
          <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
            No saved score checks yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600 dark:text-slate-300">
            Every score you check is saved automatically on this device so you can track your Loan
            Readiness and Eco-Savings climb over time.
          </p>
          <button
            type="button"
            onClick={onGoAssess}
            className="mt-4 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            Check my score
          </button>
        </div>
      ) : (
        <>
          {history.length > 1 && (
            <section className="rounded-2xl border border-emerald-950/10 border-t-4 border-t-teal-500 bg-white p-5 shadow-sm dark:border-emerald-500/20 dark:border-t-teal-400 dark:bg-[#0D201B]">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Your score trajectory over time
              </h3>
              <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
                Each point is one completed assessment, oldest to newest.
              </p>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e3a32' : '#e2e8f0'} />
                    <XAxis
                      dataKey="run"
                      tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#475569' }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#475569' }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: `1px solid ${isDark ? '#1e3a32' : '#e2e8f0'}`,
                        backgroundColor: isDark ? '#0B1915' : '#ffffff',
                        color: isDark ? '#f1f5f9' : '#0f172a',
                        fontSize: '12px'
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line
                      type="monotone"
                      dataKey="loan"
                      name="Loan Readiness"
                      stroke="#14b8a6"
                      strokeWidth={2.5}
                    />
                    <Line
                      type="monotone"
                      dataKey="eco"
                      name="Eco-Savings"
                      stroke="#10b981"
                      strokeWidth={2.5}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          <div>
            <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
              Saved Score History ({history.length})
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              {history.map((h) => {
                const a = h.assessment;
                return (
                  <article
                    key={h.id}
                    className="rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:border-emerald-500/20 dark:bg-[#0D201B]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white">
                          {a.business_name}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {getCountryProfile(a.country).label} • {a.sector} •{' '}
                          {new Date(h.saved_at).toLocaleString()}
                        </p>
                      </div>
                      {a.is_published && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800">
                          <ShieldCheck className="h-3 w-3" /> Listed
                        </span>
                      )}
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-[#091814]">
                        <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                          {a.financial_score}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          Loan Readiness
                        </div>
                      </div>
                      <div className="rounded-xl bg-emerald-50 p-2.5 dark:bg-emerald-950/50">
                        <div className="text-lg font-extrabold text-emerald-800 dark:text-emerald-300">
                          {a.green_score}
                        </div>
                        <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                          Eco-Savings
                        </div>
                      </div>
                      <div className="rounded-xl bg-amber-50/70 p-2.5 dark:bg-amber-950/30">
                        <div className="text-sm font-extrabold text-amber-900 dark:text-amber-300">
                          {tierShort(a.financing_tier)}
                        </div>
                        <div className="text-[11px] text-amber-800/80 dark:text-amber-400/80">
                          Tier
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onLoad(h)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Open &amp; improve
                      </button>
                      <button
                        type="button"
                        onClick={() => openReport(a, h.inputs)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Printer className="h-3.5 w-3.5" /> Summary
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(h.id)}
                        className="ml-auto inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
