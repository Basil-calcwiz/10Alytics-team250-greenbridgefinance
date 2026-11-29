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
  const chartData = [...history].reverse().map((h, i) => ({
    run: `#${i + 1}`,
    loan: h.assessment.financial_score,
    eco: h.assessment.green_score
  }));

  return (
    <div className="space-y-6">
      {/* Recurring Everyday Utility: Monthly Eco-Spend Footprint + Green Upgrade Savings Goal */}
      <EcoSpendGoal resolvedTheme={resolvedTheme} />

      {/* Score History & Trajectory */}
      {history.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#2A2B2A] bg-[#1C1D1C] p-10 text-center">
          <History className="mx-auto h-8 w-8 text-neutral-500" />
          <h3 className="font-cta mt-3 text-base font-semibold text-neutral-100">
            No saved score checks yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-neutral-400">
            Every score you check is saved automatically on this device so you can track your Loan
            Readiness and Eco-Savings climb over time.
          </p>
          <button
            type="button"
            onClick={onGoAssess}
            className="font-cta mt-4 inline-flex items-center justify-center rounded-lg bg-[#3ecfbe] px-4 py-2 text-sm font-semibold text-[#141514] hover:bg-[#35b8a9]"
          >
            Check my score
          </button>
        </div>
      ) : (
        <>
          {history.length > 1 && (
            <section className="rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5">
              <h3 className="font-cta text-sm font-semibold text-neutral-100">
                Your score trajectory over time
              </h3>
              <p className="mb-3 text-xs text-neutral-400">
                Each point is one completed assessment, oldest to newest.
              </p>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2A2B2A" />
                    <XAxis
                      dataKey="run"
                      tick={{ fontSize: 12, fill: '#a3a3a3' }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 12, fill: '#a3a3a3' }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '8px',
                        border: '1px solid #2A2B2A',
                        backgroundColor: '#1C1D1C',
                        color: '#f5f5f5',
                        fontSize: '12px'
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', color: '#a3a3a3' }} />
                    <Line
                      type="monotone"
                      dataKey="loan"
                      name="Loan Readiness"
                      stroke="#737373"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="eco"
                      name="Eco-Savings"
                      stroke="#3ecfbe"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          <div>
            <h3 className="font-cta mb-3 text-sm font-semibold text-neutral-100">
              Saved Score History ({history.length})
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              {history.map((h) => {
                const a = h.assessment;
                return (
                  <article
                    key={h.id}
                    className="flex flex-col justify-between rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-cta font-semibold text-neutral-100">
                            {a.business_name}
                          </h4>
                          <p className="text-xs text-neutral-400">
                            {getCountryProfile(a.country).label} • {a.sector} •{' '}
                            {new Date(h.saved_at).toLocaleString()}
                          </p>
                        </div>
                        {a.is_published && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#2A2B2A] bg-[#171817] px-2 py-0.5 text-[11px] font-medium text-neutral-200">
                            <ShieldCheck className="h-3 w-3 text-[#3ecfbe]" /> Listed
                          </span>
                        )}
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-lg border border-[#2A2B2A] bg-[#171817] p-2.5">
                          <div className="text-lg font-semibold text-neutral-100 tabular-nums">
                            {a.financial_score}
                          </div>
                          <div className="text-[11px] text-neutral-400">
                            Loan Readiness
                          </div>
                        </div>
                        <div className="rounded-lg border border-[#2A2B2A] bg-[#171817] p-2.5">
                          <div className="text-lg font-semibold text-[#3ecfbe] tabular-nums">
                            {a.green_score}
                          </div>
                          <div className="text-[11px] text-neutral-400">
                            Eco-Savings
                          </div>
                        </div>
                        <div className="rounded-lg border border-[#2A2B2A] bg-[#171817] p-2.5">
                          <div className="text-sm font-semibold text-neutral-100">
                            {tierShort(a.financing_tier)}
                          </div>
                          <div className="text-[11px] text-neutral-400">
                            Tier
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#2A2B2A] pt-4">
                      <button
                        type="button"
                        onClick={() => onLoad(h)}
                        className="font-cta inline-flex items-center gap-1.5 rounded-lg bg-[#3ecfbe] px-3 py-2 text-xs font-semibold text-[#141514] hover:bg-[#35b8a9]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Open &amp; improve
                      </button>
                      <button
                        type="button"
                        onClick={() => openReport(a, h.inputs)}
                        className="font-cta inline-flex items-center gap-1.5 rounded-lg border border-[#2A2B2A] bg-[#171817] px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-[#252625]"
                      >
                        <Printer className="h-3.5 w-3.5" /> Summary
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(h.id)}
                        className="font-cta ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-red-400 hover:bg-red-950/30"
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
