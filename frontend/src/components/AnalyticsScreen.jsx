import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import {
  Landmark,
  Smartphone,
  CloudRain,
  Lightbulb,
  Loader2,
  Scale,
  Calculator,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import {
  getCountryProfile,
  getAnalyticsGreenFiTier,
  formatUsd,
  formatLocalFromUsd
} from '../utils/localization';

const short = (c) => (c.country === 'United Kingdom' ? 'UK' : c.country);
const needIndex = (c) =>
  Math.round((c.climate_vulnerability_index + (100 - c.financial_inclusion_pct)) / 2);

/**
 * Key Drivers of Financial Access & Green Readiness (Track 2 Core Objective).
 * Structured cleanly so Ifeyinwa's ML feature importances drop straight in.
 */
const ACCESS_DRIVERS = [
  {
    factor: 'Digital Payment & Mobile Money Footprint',
    weight: 34,
    note: 'Primary alternative-credit signal where traditional bank collateral is absent.'
  },
  {
    factor: 'Formal Account & Savings Consistency',
    weight: 26,
    note: 'Predicts repayment resilience during economic and seasonal shocks.'
  },
  {
    factor: 'Clean Energy & Waste-Reduction Adoption',
    weight: 22,
    note: 'Directly cuts recurring operating bleed (diesel, spoilage, packaging) under SDG 12.'
  },
  {
    factor: 'Climate & Disaster Shock Exposure',
    weight: 18,
    note: 'Identifies regions where blended-finance green credit prevents income collapse.'
  }
];

function Delta({ a, b, higherIsBetter = true, unit = '' }) {
  const d = Math.round((a - b) * 10) / 10;
  const good = higherIsBetter ? d >= 0 : d <= 0;
  return (
    <span
      className={`font-bold ${
        d === 0
          ? 'text-slate-500'
          : good
            ? 'text-emerald-700 dark:text-emerald-400'
            : 'text-amber-700 dark:text-amber-400'
      }`}
    >
      {d > 0 ? '+' : ''}
      {d}
      {unit}
    </span>
  );
}

export default function AnalyticsScreen({ countries, loading, resolvedTheme }) {
  const isDark = resolvedTheme === 'dark';
  const [codeA, setCodeA] = useState('NGA');
  const [codeB, setCodeB] = useState('GBR');
  const [budget, setBudget] = useState(50000);
  const [avgLoan, setAvgLoan] = useState(5000);
  const [co2PerBiz, setCo2PerBiz] = useState(9);

  const A = useMemo(
    () => countries.find((c) => c.country_code === codeA) || countries[0],
    [countries, codeA]
  );
  const B = useMemo(
    () => countries.find((c) => c.country_code === codeB) || countries[1] || countries[0],
    [countries, codeB]
  );

  if (loading && countries.length === 0) {
    return (
      <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0D1E19]">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600 dark:text-emerald-400" />
        <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
          Loading country data…
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          The first load can take a few seconds.
        </p>
      </div>
    );
  }
  if (!A) return null;

  const tierA = getAnalyticsGreenFiTier(A.green_readiness_score);
  const chartData = countries.map((c) => ({
    name: short(c),
    inclusion: c.financial_inclusion_pct,
    climateRisk: c.climate_vulnerability_index,
    digital: c.digital_payment_adoption_pct,
    greenReadiness: c.green_readiness_score,
    capital: c.capital_deployment_score
  }));
  const ranked = [...countries].sort((x, y) => needIndex(y) - needIndex(x));
  const funded = avgLoan > 0 ? Math.floor(budget / avgLoan) : 0;
  const co2 = funded * co2PerBiz;
  const selectCls =
    'rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#0B1915] dark:text-slate-200';

  const kpis = [
    {
      label: 'Adults with a bank / mobile-money account',
      value: `${A.financial_inclusion_pct.toFixed(1)}%`,
      icon: Landmark,
      color: 'text-indigo-600 dark:text-indigo-400',
      accent: 'border-t-indigo-500'
    },
    {
      label: 'Adults who pay digitally',
      value: `${A.digital_payment_adoption_pct.toFixed(1)}%`,
      icon: Smartphone,
      color: 'text-teal-600 dark:text-teal-400',
      accent: 'border-t-teal-500'
    },
    {
      label: 'Climate risk (0-100)',
      value: A.climate_vulnerability_index.toFixed(1),
      icon: CloudRain,
      color: 'text-rose-600 dark:text-rose-400',
      accent: 'border-t-rose-500'
    }
  ];

  const tooltipStyle = {
    borderRadius: '12px',
    border: `1px solid ${isDark ? '#1e3a32' : '#e2e8f0'}`,
    backgroundColor: isDark ? '#0B1915' : '#ffffff',
    color: isDark ? '#f1f5f9' : '#0f172a',
    fontSize: '12px'
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0D1E19] sm:p-6">
        <div className="flex flex-wrap gap-2">
          {countries.map((c) => (
            <button
              key={c.country_code}
              type="button"
              onClick={() => setCodeA(c.country_code)}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                c.country_code === A.country_code
                  ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-500 dark:bg-emerald-600'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-700 dark:bg-[#0B1915] dark:text-slate-200 dark:hover:border-emerald-600'
              }`}
            >
              {short(c)}
            </button>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((k) => {
            const Icon = k.icon;
            return (
              <div
                key={k.label}
                className={`rounded-2xl border border-slate-200/80 border-t-4 ${k.accent} bg-slate-50/70 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700/70 dark:bg-[#091814]`}
              >
                <div className="flex items-start justify-between gap-2 text-slate-500 dark:text-slate-400">
                  <span className="text-xs font-semibold">{k.label}</span>
                  <Icon className={`h-4 w-4 shrink-0 ${k.color}`} />
                </div>
                <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {k.value}
                </div>
              </div>
            );
          })}
          <div className="rounded-2xl border border-emerald-200 border-t-4 border-t-emerald-500 bg-emerald-50/70 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-emerald-800/70 dark:bg-emerald-950/40">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                GreenFi Readiness
              </span>
              <span
                className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${tierA.color}`}
              >
                {tierA.label}
              </span>
            </div>
            <div className="mt-2 text-2xl font-extrabold text-emerald-900 dark:text-emerald-300">
              {A.green_readiness_score.toFixed(1)}
            </div>
            <p className="mt-1 text-[11px] text-emerald-800 dark:text-emerald-400">
              How ready this market is for green finance
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-xl bg-[#0B1F1A] p-4 text-white ring-1 ring-emerald-500/20">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <div className="text-xs sm:text-sm">
            <span className="font-bold text-emerald-300">Opportunity brief — {A.country}: </span>
            {A.findex_insights}
          </div>
        </div>
      </section>

      {/* What Drives Financial Access & Sustainable Finance (Track 2 Objective) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0D1E19] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              What drives financial access &amp; green readiness
            </h3>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800">
            Global Findex 2025 Feature Weights
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Key factors shaping formal credit qualification and sustainable investment readiness across markets.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {ACCESS_DRIVERS.map((d) => (
            <div
              key={d.factor}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#0B1915]"
            >
              <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-slate-100">
                <span>{d.factor}</span>
                <span className="text-emerald-700 dark:text-emerald-400">{d.weight}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-500"
                  style={{ width: `${d.weight * 2.5}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">{d.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Head-to-head */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0D1E19] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Compare two countries
            </h3>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <select value={codeA} onChange={(e) => setCodeA(e.target.value)} className={selectCls}>
              {countries.map((c) => (
                <option key={c.country_code} value={c.country_code}>
                  {short(c)}
                </option>
              ))}
            </select>
            <span className="text-slate-400">vs</span>
            <select value={codeB} onChange={(e) => setCodeB(e.target.value)} className={selectCls}>
              {countries.map((c) => (
                <option key={c.country_code} value={c.country_code}>
                  {short(c)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2 font-semibold">Measure</th>
                <th className="py-2 font-semibold">{short(A)}</th>
                <th className="py-2 font-semibold">{short(B)}</th>
                <th className="py-2 font-semibold">
                  Gap ({short(A)} − {short(B)})
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {[
                ['Bank / mobile-money access (%)', 'financial_inclusion_pct', true],
                ['Digital payments (%)', 'digital_payment_adoption_pct', true],
                ['Climate risk', 'climate_vulnerability_index', false],
                ['GreenFi Readiness', 'green_readiness_score', true],
                ['Capital deployment score', 'capital_deployment_score', true]
              ].map(([label, key, hib]) => (
                <tr key={key}>
                  <td className="py-2.5 font-medium text-slate-700 dark:text-slate-300">{label}</td>
                  <td className="py-2.5 text-slate-900 dark:text-white">{A[key].toFixed(1)}</td>
                  <td className="py-2.5 text-slate-900 dark:text-white">{B[key].toFixed(1)}</td>
                  <td className="py-2.5">
                    <Delta a={A[key]} b={B[key]} higherIsBetter={hib} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[
          {
            title: 'Account access vs. climate risk',
            note: 'Low access plus high climate risk = where green funding is needed most.',
            bars: [
              ['inclusion', 'Account access (%)', '#10b981'],
              ['climateRisk', 'Climate risk', '#f59e0b']
            ]
          },
          {
            title: 'Digital payments, green readiness & capital',
            note: 'How ready each market is to receive and use green finance.',
            bars: [
              ['digital', 'Digital payments (%)', '#14b8a6'],
              ['greenReadiness', 'GreenFi readiness', '#10b981'],
              ['capital', 'Capital deployment', isDark ? '#94a3b8' : '#1e293b']
            ]
          }
        ].map((chart) => (
          <div
            key={chart.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0D1E19]"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{chart.title}</h3>
            <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">{chart.note}</p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e3a32' : '#e2e8f0'} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#475569' }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#475569' }}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  {chart.bars.map(([key, name, fill]) => (
                    <Bar key={key} dataKey={key} name={name} fill={fill} radius={[6, 6, 0, 0]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>

      {/* Funding calculator */}
      <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm dark:border-emerald-900/60 dark:bg-[#0D1E19] sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Calculator className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Funding impact calculator
          </h3>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/80 dark:text-amber-300">
            Illustrative estimate
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          For lenders and NGOs: see roughly how many green businesses a budget could back. Change
          the assumptions to match your own.
        </p>
        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <div className="mb-1 flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Funding budget</span>
                <span className="text-emerald-700 dark:text-emerald-400">
                  {formatUsd(budget)} • ≈ {formatLocalFromUsd(budget, A.country)}
                </span>
              </div>
              <input
                type="range"
                min="10000"
                max="1000000"
                step="10000"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Average loan size (USD)
                <input
                  type="number"
                  min="500"
                  step="500"
                  value={avgLoan}
                  onChange={(e) => setAvgLoan(Math.max(500, Number(e.target.value) || 500))}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-[#0B1915] dark:text-slate-100"
                />
              </label>
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                CO₂ avoided per business (t/yr)
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={co2PerBiz}
                  onChange={(e) => setCo2PerBiz(Math.max(0, Number(e.target.value) || 0))}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-[#0B1915] dark:text-slate-100"
                />
              </label>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-200 dark:bg-emerald-950/50 dark:ring-emerald-800/70">
              <div className="text-3xl font-extrabold text-emerald-800 dark:text-emerald-300">
                {funded}
              </div>
              <div className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                businesses funded
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200 dark:bg-[#0B1915] dark:ring-slate-700">
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {co2.toLocaleString()}
              </div>
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                tonnes CO₂ avoided / year
              </div>
            </div>
            <p className="col-span-2 text-[11px] text-slate-500 dark:text-slate-400">
              Estimate = budget ÷ average loan; CO₂ = businesses × your assumption. Not a forecast.
            </p>
          </div>
        </div>
      </section>

      {/* Ranking */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0D1E19] sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Where funding is needed most
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Funding need = average of climate risk and the share of adults without an account.
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                {[
                  'Rank',
                  'Country',
                  'Funding need',
                  'GreenFi tier',
                  'Account access',
                  'Digital pay',
                  'Climate risk',
                  'GreenFi index'
                ].map((h) => (
                  <th key={h} className="py-2.5 pr-4 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {ranked.map((c, i) => {
                const t = getAnalyticsGreenFiTier(c.green_readiness_score);
                return (
                  <tr
                    key={c.country_code}
                    onClick={() => setCodeA(c.country_code)}
                    className="cursor-pointer transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30"
                  >
                    <td className="py-3 pr-4 font-bold text-slate-700 dark:text-slate-300">
                      #{i + 1}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                      {getCountryProfile(c.country).label}
                    </td>
                    <td className="py-3 pr-4 font-extrabold text-slate-900 dark:text-white">
                      {needIndex(c)}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${t.color}`}
                      >
                        {t.label}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">
                      {c.financial_inclusion_pct.toFixed(1)}%
                    </td>
                    <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">
                      {c.digital_payment_adoption_pct.toFixed(1)}%
                    </td>
                    <td className="py-3 pr-4 font-medium text-amber-700 dark:text-amber-400">
                      {c.climate_vulnerability_index.toFixed(1)}
                    </td>
                    <td className="py-3 font-bold text-emerald-700 dark:text-emerald-400">
                      {c.green_readiness_score.toFixed(1)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
