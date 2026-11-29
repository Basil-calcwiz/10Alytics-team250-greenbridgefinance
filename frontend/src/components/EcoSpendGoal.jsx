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
    'mt-1 w-full rounded-lg border border-[#2A2B2A] bg-[#141514] px-3 py-2 text-xs text-neutral-100 placeholder:text-neutral-500 focus:border-[#3ecfbe] focus:outline-none';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* LEFT: Monthly Eco-Spend & Avoidable Waste Estimator */}
      <section className="rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5 sm:p-6 lg:col-span-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-[#3ecfbe]" />
              <h3 className="font-cta text-sm font-semibold text-neutral-100">
                Monthly Eco-Spend &amp; Waste Estimator
              </h3>
            </div>
            <p className="mt-1 text-xs text-neutral-400">
              Track everyday spending to spot avoidable fuel, power, and spoilage leakage.
            </p>
          </div>
          <select
            value={spend.country}
            onChange={(e) => changeCountry(e.target.value)}
            className="rounded-lg border border-[#2A2B2A] bg-[#141514] px-2.5 py-1.5 text-xs font-medium text-neutral-200 focus:border-[#3ecfbe] focus:outline-none"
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
            <label key={field} className="block text-[11px] font-medium text-neutral-400">
              {label} ({prof.symbol.trim()})
              <input
                type="number"
                min="0"
                value={usdToLocal(spend[field], spend.country)}
                onChange={(e) => updateSpendField(field, Number(e.target.value) || 0)}
                className={inputCls}
              />
            </label>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#2A2B2A] bg-[#171817] p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-400">
              <Coins className="h-3.5 w-3.5 text-[#3ecfbe]" /> Est. Avoidable Waste / Mo
            </div>
            <div className="font-cta mt-1.5 text-xl font-bold text-neutral-100 tabular-nums">
              {formatLocalFromUsd(metrics.totalAvoidableUsd, spend.country)}
            </div>
          </div>

          <div className="rounded-xl border border-[#2A2B2A] bg-[#171817] p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-400">
              <Leaf className="h-3.5 w-3.5 text-[#3ecfbe]" /> Est. Carbon Footprint / Mo
            </div>
            <div className="font-cta mt-1.5 text-xl font-bold text-neutral-100 tabular-nums">
              {metrics.totalCo2.toLocaleString()} kg CO₂e
            </div>
          </div>
        </div>

        <div className="mt-4 h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metrics.chart} margin={{ top: 6, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2B2A" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#737373' }}
              />
              <YAxis tick={{ fontSize: 11, fill: '#737373' }} />
              <Tooltip
                formatter={(val) => [`${val} kg CO₂e`, 'Est. Footprint']}
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #2A2B2A',
                  backgroundColor: '#1C1D1C',
                  color: '#f5f5f5',
                  fontSize: '12px'
                }}
              />
              <Bar dataKey="co2" name="Est. CO₂ (kg)" fill="#3ecfbe" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* RIGHT: Green Upgrade Savings Goal Tracker */}
      <section className="flex flex-col justify-between rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5 sm:p-6 lg:col-span-5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-[#3ecfbe]" />
                <h3 className="font-cta text-sm font-semibold text-neutral-100">
                  Green Upgrade Savings Goal
                </h3>
              </div>
              <p className="mt-1 text-xs text-neutral-400">
                Turn cut waste into a funded solar or efficiency upgrade.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingGoal((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#2A2B2A] bg-[#171817] px-2.5 py-1 text-[11px] font-medium text-neutral-300 hover:bg-[#252625] hover:text-neutral-100"
            >
              {editingGoal ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#3ecfbe]" /> Done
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
              <label className="block text-[11px] font-medium text-neutral-400">
                Goal Name
                <input
                  type="text"
                  value={goal.title}
                  onChange={(e) => setGoal(saveGoal({ ...goal, title: e.target.value }))}
                  className={inputCls}
                />
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="text-[11px] font-medium text-neutral-400">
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
                    className={inputCls}
                  />
                </label>
                <label className="text-[11px] font-medium text-neutral-400">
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
                    className={inputCls}
                  />
                </label>
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-[#2A2B2A] bg-[#171817] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-cta text-sm font-semibold text-neutral-100">
                  {goal.title}
                </span>
                <span className="rounded-full border border-[#2A2B2A] bg-[#1C1D1C] px-2.5 py-0.5 text-xs font-semibold text-[#3ecfbe] tabular-nums">
                  {pct}%
                </span>
              </div>

              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#2A2B2A]">
                <div
                  className="h-full rounded-full bg-[#3ecfbe]"
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="mt-2.5 flex items-baseline justify-between text-xs">
                <span className="font-semibold text-[#3ecfbe] tabular-nums">
                  {formatLocalFromUsd(goal.savedUsd, spend.country)} saved
                </span>
                <span className="text-neutral-500 tabular-nums">
                  of {formatLocalFromUsd(goal.targetUsd, spend.country)}
                </span>
              </div>
            </div>
          )}

          {remainingUsd > 0 && monthsToGoal > 0 ? (
            <p className="mt-3 rounded-xl border border-[#2A2B2A] bg-[#171817] px-3 py-2.5 text-[11px] leading-relaxed text-neutral-400">
              Redirecting your estimated avoidable waste (
              <strong className="text-neutral-100">{formatLocalFromUsd(metrics.totalAvoidableUsd, spend.country)}/mo</strong>)
              reaches this goal in about <strong className="text-neutral-100">{monthsToGoal} month{monthsToGoal > 1 ? 's' : ''}</strong>.
            </p>
          ) : pct >= 100 ? (
            <p className="mt-3 rounded-xl border border-[#3ecfbe]/30 bg-[#3ecfbe]/10 px-3 py-2.5 text-center text-xs font-semibold text-[#3ecfbe]">
              Goal reached! Ready to deploy your green upgrade.
            </p>
          ) : null}
        </div>

        <div className="mt-4 border-t border-[#2A2B2A] pt-4">
          <p className="mb-2 text-[11px] font-medium text-neutral-500">
            Quick-log savings deposit (saved on this device)
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[25, 50, 100].map((usdStep) => (
              <button
                key={usdStep}
                type="button"
                onClick={() => addQuickSavings(usdStep)}
                disabled={pct >= 100}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#2A2B2A] bg-[#171817] py-2 text-[11px] font-medium text-neutral-300 hover:border-[#3ecfbe]/40 hover:text-[#3ecfbe] disabled:opacity-50"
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
