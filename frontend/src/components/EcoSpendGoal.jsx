import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { Flame, Target, Plus, Edit3, Check, Leaf, Coins } from 'lucide-react';
import {
  COUNTRY_PROFILES,
  getCountryProfile,
  usdToLocal,
  localToUsd,
  formatLocalFromUsd
} from '../utils/localization';
import { loadEcoSpend, saveEcoSpend, loadGoal, saveGoal } from '../utils/storage';

export default function EcoSpendGoal({ resolvedTheme }) {
  const isDark = resolvedTheme === 'dark';
  const [spend, setSpend] = useState(() => loadEcoSpend());
  const [goal, setGoal] = useState(() => loadGoal());
  const [editingGoal, setEditingGoal] = useState(false);

  const prof = getCountryProfile(spend.country);

  const updateSpendField = (usdField, localValue) => {
    const next = { ...spend, [usdField]: Math.max(0, localToUsd(localValue, spend.country)) };
    setSpend(saveEcoSpend(next));
  };

  const changeCountry = (countryKey) => {
    const nextSpend = { ...spend, country: countryKey };
    const nextGoal = { ...goal, country: countryKey };
    setSpend(saveEcoSpend(nextSpend));
    setGoal(saveGoal(nextGoal));
  };

  // Transparent estimation coefficients (CO2 kg per USD spent + avoidable waste share)
  const metrics = useMemo(() => {
    const fuelCo2 = spend.fuelUsd * 2.1;
    const elecCo2 = spend.electricityUsd * 0.9;
    const foodCo2 = spend.foodUsd * 0.7;
    const transCo2 = spend.transportPackagingUsd * 1.1;

    const totalCo2 = Math.round(fuelCo2 + elecCo2 + foodCo2 + transCo2);

    const fuelWasteUsd = Math.round(spend.fuelUsd * 0.28);
    const elecWasteUsd = Math.round(spend.electricityUsd * 0.16);
    const foodWasteUsd = Math.round(spend.foodUsd * 0.18);
    const transWasteUsd = Math.round(spend.transportPackagingUsd * 0.2);

    const totalAvoidableUsd = fuelWasteUsd + elecWasteUsd + foodWasteUsd + transWasteUsd;

    const chart = [
      {
        name: 'Fuel / Gen',
        avoidableLocal: usdToLocal(fuelWasteUsd, spend.country),
        co2: Math.round(fuelCo2)
      },
      {
        name: 'Electricity',
        avoidableLocal: usdToLocal(elecWasteUsd, spend.country),
        co2: Math.round(elecCo2)
      },
      {
        name: 'Food / Stock',
        avoidableLocal: usdToLocal(foodWasteUsd, spend.country),
        co2: Math.round(foodCo2)
      },
      {
        name: 'Transport',
        avoidableLocal: usdToLocal(transWasteUsd, spend.country),
        co2: Math.round(transCo2)
      }
    ];

    return { totalCo2, totalAvoidableUsd, chart };
  }, [spend]);

  const pct = goal.targetUsd > 0 ? Math.min(100, Math.round((goal.savedUsd / goal.targetUsd) * 100)) : 0;
  const remainingUsd = Math.max(0, goal.targetUsd - goal.savedUsd);
  const monthsToGoal =
    remainingUsd > 0 && metrics.totalAvoidableUsd > 0
      ? Math.ceil(remainingUsd / metrics.totalAvoidableUsd)
      : 0;

  const addQuickSavings = (usdDelta) => {
    const next = { ...goal, savedUsd: Math.min(goal.targetUsd, goal.savedUsd + usdDelta) };
    setGoal(saveGoal(next));
  };

  const inputCls =
    'w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#091814] dark:text-slate-100';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* LEFT: Monthly Eco-Spend & Avoidable Waste Estimator */}
      <section className="rounded-2xl border border-emerald-950/10 border-t-4 border-t-emerald-500 bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-emerald-500/20 dark:border-t-emerald-400 dark:bg-[#0D201B] lg:col-span-7 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Monthly Eco-Spend &amp; Waste Estimator
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Track everyday spending to spot avoidable fuel, power, and spoilage leakage.
            </p>
          </div>
          <select
            value={spend.country}
            onChange={(e) => changeCountry(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#091814] dark:text-slate-200"
          >
            {Object.entries(COUNTRY_PROFILES).map(([key, p]) => (
              <option key={key} value={key}>
                {p.label} ({p.currency})
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['fuelUsd', 'Generator / Fuel'],
            ['electricityUsd', 'Electricity'],
            ['foodUsd', 'Food / Stock'],
            ['transportPackagingUsd', 'Transport / Packs']
          ].map(([field, label]) => (
            <label key={field} className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              {label} ({prof.symbol.trim()})
              <input
                type="number"
                min="0"
                value={usdToLocal(spend[field], spend.country)}
                onChange={(e) => updateSpendField(field, Number(e.target.value) || 0)}
                className={`${inputCls} mt-1`}
              />
            </label>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-amber-50/90 p-3 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:ring-amber-800/60">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-900 dark:text-amber-300">
              <Coins className="h-3.5 w-3.5" /> Est. Avoidable Waste / Mo
            </div>
            <div className="mt-1 text-xl font-extrabold text-amber-950 dark:text-amber-200">
              {formatLocalFromUsd(metrics.totalAvoidableUsd, spend.country)}
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50/90 p-3 ring-1 ring-emerald-200 dark:bg-emerald-950/40 dark:ring-emerald-800/60">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-900 dark:text-emerald-300">
              <Leaf className="h-3.5 w-3.5" /> Est. Carbon Footprint / Mo
            </div>
            <div className="mt-1 text-xl font-extrabold text-emerald-900 dark:text-emerald-200">
              {metrics.totalCo2.toLocaleString()} kg CO₂e
            </div>
          </div>
        </div>

        <div className="mt-4 h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metrics.chart} margin={{ top: 6, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e3a32' : '#e2e8f0'} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#475569' }}
              />
              <YAxis tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#475569' }} />
              <Tooltip
                formatter={(val) => [`${val} kg CO₂e`, 'Est. Footprint']}
                contentStyle={{
                  borderRadius: '12px',
                  border: `1px solid ${isDark ? '#1e3a32' : '#e2e8f0'}`,
                  backgroundColor: isDark ? '#0B1915' : '#ffffff',
                  color: isDark ? '#f1f5f9' : '#0f172a',
                  fontSize: '12px'
                }}
              />
              <Bar dataKey="co2" name="Est. CO₂ (kg)" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* RIGHT: Green Upgrade Savings Goal Tracker */}
      <section className="flex flex-col justify-between rounded-2xl border border-emerald-950/10 border-t-4 border-t-amber-500 bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-emerald-500/20 dark:border-t-amber-400 dark:bg-[#0D201B] lg:col-span-5 sm:p-6">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Green Upgrade Savings Goal
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Turn cut waste into a funded solar or efficiency upgrade.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingGoal((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {editingGoal ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" /> Done
                </>
              ) : (
                <>
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </>
              )}
            </button>
          </div>

          {editingGoal ? (
            <div className="mt-4 space-y-3">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Goal Name
                <input
                  type="text"
                  value={goal.title}
                  onChange={(e) => setGoal(saveGoal({ ...goal, title: e.target.value }))}
                  className={`${inputCls} mt-1`}
                />
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  Target ({prof.currency})
                  <input
                    type="number"
                    min="1"
                    value={usdToLocal(goal.targetUsd, spend.country)}
                    onChange={(e) =>
                      setGoal(
                        saveGoal({
                          ...goal,
                          targetUsd: Math.max(10, localToUsd(Number(e.target.value) || 0, spend.country))
                        })
                      )
                    }
                    className={`${inputCls} mt-1`}
                  />
                </label>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  Saved So Far ({prof.currency})
                  <input
                    type="number"
                    min="0"
                    value={usdToLocal(goal.savedUsd, spend.country)}
                    onChange={(e) =>
                      setGoal(
                        saveGoal({
                          ...goal,
                          savedUsd: Math.max(0, localToUsd(Number(e.target.value) || 0, spend.country))
                        })
                      )
                    }
                    className={`${inputCls} mt-1`}
                  />
                </label>
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200/80 dark:bg-[#091814] dark:ring-slate-800">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {goal.title}
                </span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  {pct}%
                </span>
              </div>

              <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="progress-fill h-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-400"
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="mt-2.5 flex items-baseline justify-between text-xs">
                <span className="font-bold text-emerald-700 dark:text-emerald-400">
                  {formatLocalFromUsd(goal.savedUsd, spend.country)} saved
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  of {formatLocalFromUsd(goal.targetUsd, spend.country)}
                </span>
              </div>
            </div>
          )}

          {remainingUsd > 0 && monthsToGoal > 0 ? (
            <p className="mt-3 rounded-xl bg-emerald-50/80 px-3 py-2 text-[11px] leading-relaxed text-emerald-900 ring-1 ring-emerald-200/70 dark:bg-emerald-950/50 dark:text-emerald-200 dark:ring-emerald-800/50">
              Redirecting your estimated avoidable waste (
              <strong>{formatLocalFromUsd(metrics.totalAvoidableUsd, spend.country)}/mo</strong>)
              reaches this goal in about <strong>{monthsToGoal} month{monthsToGoal > 1 ? 's' : ''}</strong>.
            </p>
          ) : pct >= 100 ? (
            <p className="mt-3 rounded-xl bg-emerald-600 px-3 py-2 text-center text-xs font-bold text-white">
              Goal reached! Ready to deploy your green upgrade.
            </p>
          ) : null}
        </div>

        <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
          <p className="mb-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Quick-log savings deposit (saved on this device)
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[25, 50, 100].map((usdStep) => (
              <button
                key={usdStep}
                type="button"
                onClick={() => addQuickSavings(usdStep)}
                disabled={pct >= 100}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 py-2 text-[11px] font-bold text-emerald-800 transition-all hover:-translate-y-0.5 hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
              >
                <Plus className="h-3 w-3" /> {formatLocalFromUsd(usdStep, spend.country)}
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
