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
      className={`font-medium tabular-nums ${
        d === 0
          ? 'text-neutral-400'
          : good
          ? 'text-[#3ecfbe]'
          : 'text-neutral-400'
      }`}
    >
      {d > 0 ? '+' : ''}
      {d}
      {unit}
    </span>
  );
}

export default function AnalyticsScreen({ countries, loading, resolvedTheme }) {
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
      <div className="flex min-h-[360px] flex-col items-center justify-center rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5 text-center">
        <Loader2 className="h-7 w-7 text-neutral-500" />
        <p className="mt-3 text-sm font-medium text-neutral-100">
          Loading country data…
        </p>
        <p className="mt-1 text-xs text-neutral-400">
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

  const tooltipStyle = {
    borderRadius: '8px',
    border: '1px solid #2A2B2A',
    backgroundColor: '#1C1D1C',
    color: '#f5f5f5',
    fontSize: '12px'
  };

  const selectCls =
    'cursor-pointer rounded-lg border border-[#2A2B2A] bg-[#141514] px-3 py-1.5 text-xs font-medium text-neutral-200 focus:border-[#3ecfbe] focus:outline-none';

  const kpis = [
    {
      label: 'Adults with a bank / mobile-money account',
      value: `${A.financial_inclusion_pct.toFixed(1)}%`
    },
    {
      label: 'Adults who pay digitally',
      value: `${A.digital_payment_adoption_pct.toFixed(1)}%`
    },
    {
      label: 'Climate risk (0–100)',
      value: A.climate_vulnerability_index.toFixed(1)
    }
  ];

  return (
    <div className="space-y-6">

      {/* ── Country selector + KPIs ── */}
      <section className="space-y-6 rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5">
        {/* Country pills */}
        <div>
          <p className="font-cta mb-3 text-xs font-medium uppercase tracking-wider text-neutral-400">
            Select a country to explore
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {countries.map((c) => (
              <button
                key={c.country_code}
                type="button"
                onClick={() => setCodeA(c.country_code)}
                className={`font-cta rounded-lg border px-3.5 py-2 text-xs font-medium ${
                  c.country_code === A.country_code
                    ? 'border-[#3ecfbe] bg-[#3ecfbe] font-semibold text-[#141514]'
                    : 'border-[#2A2B2A] bg-[#171817] text-neutral-300 hover:bg-[#252625] hover:text-neutral-100'
                }`}
              >
                {short(c)}
              </button>
            ))}
          </div>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((k) => (
            <div
              key={k.label}
              className="flex flex-col justify-between rounded-xl border border-[#2A2B2A] bg-[#171817] p-5"
            >
              <span className="text-xs font-medium leading-snug text-neutral-400">
                {k.label}
              </span>
              <div className="mt-3 text-2xl font-semibold text-neutral-100 tabular-nums">
                {k.value}
              </div>
            </div>
          ))}
          {/* GreenFi card */}
          <div className="flex flex-col justify-between rounded-xl border border-[#2A2B2A] bg-[#171817] p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-neutral-400">
                GreenFi Readiness
              </span>
              <span className="rounded-full border border-[#2A2B2A] bg-[#1C1D1C] px-2 py-0.5 text-[11px] font-medium text-[#3ecfbe]">
                {tierA.label}
              </span>
            </div>
            <div className="mt-3 text-2xl font-semibold text-[#3ecfbe] tabular-nums">
              {A.green_readiness_score.toFixed(1)}
            </div>
            <p className="mt-1 text-[11px] text-neutral-400">
              How ready this market is for green finance
            </p>
          </div>
        </div>

        {/* Opportunity brief */}
        <div className="flex items-start gap-3 rounded-xl border border-[#2A2B2A] bg-[#171817] p-4 text-neutral-300">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#3ecfbe]" />
          <p className="text-sm leading-relaxed">
            <span className="font-cta font-semibold text-[#3ecfbe]">Opportunity brief — {A.country}: </span>
            {A.findex_insights}
          </p>
        </div>
      </section>

      {/* ── Access drivers ── */}
      <section className="space-y-5 rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#3ecfbe]" />
            <h3 className="font-cta text-sm font-semibold text-neutral-100">
              What drives financial access &amp; green readiness
            </h3>
          </div>
          <span className="rounded-full border border-[#2A2B2A] bg-[#171817] px-2.5 py-0.5 text-[11px] font-medium text-neutral-300">
            Global Findex 2024 Feature Weights
          </span>
        </div>
        <p className="text-xs text-neutral-400">
          Key factors shaping formal credit qualification and sustainable investment readiness across markets.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {ACCESS_DRIVERS.map((d) => (
            <div
              key={d.factor}
              className="rounded-xl border border-[#2A2B2A] bg-[#171817] p-4"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-neutral-100">
                <span>{d.factor}</span>
                <span className="tabular-nums text-[#3ecfbe]">{d.weight}%</span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#2A2B2A]">
                <div
                  className="h-full rounded-full bg-[#3ecfbe]"
                  style={{ width: `${d.weight * 2.5}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-neutral-400">{d.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Compare two countries ── */}
      <section className="space-y-5 rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-[#3ecfbe]" />
            <h3 className="font-cta text-sm font-semibold text-neutral-100">
              Compare two countries
            </h3>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <select value={codeA} onChange={(e) => setCodeA(e.target.value)} className={selectCls}>
              {countries.map((c) => (
                <option key={c.country_code} value={c.country_code}>{short(c)}</option>
              ))}
            </select>
            <span className="font-medium text-neutral-500">vs</span>
            <select value={codeB} onChange={(e) => setCodeB(e.target.value)} className={selectCls}>
              {countries.map((c) => (
                <option key={c.country_code} value={c.country_code}>{short(c)}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#2A2B2A] text-neutral-400">
                <th className="py-2.5 pr-4 font-medium">Measure</th>
                <th className="py-2.5 pr-4 font-medium">{short(A)}</th>
                <th className="py-2.5 pr-4 font-medium">{short(B)}</th>
                <th className="py-2.5 font-medium">Gap ({short(A)} − {short(B)})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2B2A]">
              {[
                ['Bank / mobile-money access (%)', 'financial_inclusion_pct', true],
                ['Digital payments (%)', 'digital_payment_adoption_pct', true],
                ['Climate risk', 'climate_vulnerability_index', false],
                ['GreenFi Readiness', 'green_readiness_score', true],
                ['Capital deployment score', 'capital_deployment_score', true]
              ].map(([label, key, hib]) => (
                <tr key={key}>
                  <td className="py-3 pr-4 font-medium text-neutral-300">{label}</td>
                  <td className="py-3 pr-4 text-neutral-100 tabular-nums">{A[key].toFixed(1)}</td>
                  <td className="py-3 pr-4 text-neutral-100 tabular-nums">{B[key].toFixed(1)}</td>
                  <td className="py-3">
                    <Delta a={A[key]} b={B[key]} higherIsBetter={hib} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Charts ── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[
          {
            title: 'Account access vs. climate risk',
            note: 'Low access + high climate risk = where green funding is needed most.',
            bars: [
              ['inclusion', 'Account access (%)', '#3ecfbe'],
              ['climateRisk', 'Climate risk', '#737373']
            ]
          },
          {
            title: 'Digital payments, green readiness & capital',
            note: 'How ready each market is to receive and use green finance.',
            bars: [
              ['digital', 'Digital payments (%)', '#737373'],
              ['greenReadiness', 'GreenFi readiness', '#3ecfbe'],
              ['capital', 'Capital deployment', '#d4d4d4']
            ]
          }
        ].map((chart) => (
          <div key={chart.title} className="space-y-3 rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5">
            <div>
              <h3 className="font-cta text-sm font-semibold text-neutral-100">{chart.title}</h3>
              <p className="text-xs text-neutral-400">{chart.note}</p>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2B2A" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#a3a3a3' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#a3a3a3' }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#a3a3a3' }} />
                  {chart.bars.map(([key, name, fill]) => (
                    <Bar key={key} dataKey={key} name={name} fill={fill} radius={[4, 4, 0, 0]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>

      {/* ── Funding calculator ── */}
      <section className="space-y-5 rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Calculator className="h-4 w-4 text-[#3ecfbe]" />
            <h3 className="font-cta text-sm font-semibold text-neutral-100">
              Funding impact calculator
            </h3>
            <span className="rounded-full border border-[#2A2B2A] bg-[#171817] px-2 py-0.5 text-[10px] font-medium text-neutral-300">
              Illustrative estimate
            </span>
          </div>
          <p className="mt-1.5 text-xs text-neutral-400">
            For lenders and NGOs: see roughly how many green businesses a budget could back. Change
            the assumptions to match your own.
          </p>
        </div>

        <div className="grid items-center gap-6 lg:grid-cols-2">
          <div className="space-y-5">
            {/* Budget slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium text-neutral-300">
                <span>Funding budget</span>
                <span className="tabular-nums text-[#3ecfbe]">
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
                className="w-full cursor-pointer accent-[#3ecfbe]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <label className="space-y-1.5 font-medium text-neutral-300">
                <span>Avg loan size (USD)</span>
                <input
                  type="number"
                  min="500"
                  step="500"
                  value={avgLoan}
                  onChange={(e) => setAvgLoan(Math.max(500, Number(e.target.value) || 500))}
                  className="mt-1 w-full rounded-lg border border-[#2A2B2A] bg-[#141514] px-3 py-2 text-sm text-neutral-100 focus:border-[#3ecfbe] focus:outline-none"
                />
              </label>
              <label className="space-y-1.5 font-medium text-neutral-300">
                <span>CO₂ avoided / biz (t/yr)</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={co2PerBiz}
                  onChange={(e) => setCo2PerBiz(Math.max(0, Number(e.target.value) || 0))}
                  className="mt-1 w-full rounded-lg border border-[#2A2B2A] bg-[#141514] px-3 py-2 text-sm text-neutral-100 focus:border-[#3ecfbe] focus:outline-none"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl border border-[#2A2B2A] bg-[#171817] p-5">
              <div className="text-3xl font-semibold text-[#3ecfbe] tabular-nums">
                {funded}
              </div>
              <div className="mt-1 text-xs font-medium text-neutral-400">
                businesses funded
              </div>
            </div>
            <div className="rounded-xl border border-[#2A2B2A] bg-[#171817] p-5">
              <div className="text-3xl font-semibold text-neutral-100 tabular-nums">
                {co2.toLocaleString()}
              </div>
              <div className="mt-1 text-xs font-medium text-neutral-400">
                tonnes CO₂ avoided / yr
              </div>
            </div>
            <p className="col-span-2 text-[11px] text-neutral-500">
              Estimate = budget ÷ average loan; CO₂ = businesses × your assumption. Not a forecast.
            </p>
          </div>
        </div>
      </section>

      {/* ── Ranking table ── */}
      <section className="space-y-4 rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5">
        <div className="flex items-start gap-2">
          <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-[#3ecfbe]" />
          <div>
            <h3 className="font-cta text-sm font-semibold text-neutral-100">
              Where funding is needed most
            </h3>
            <p className="text-xs text-neutral-400">
              Funding need = average of climate risk and the share of adults without an account.
              Click a row to select that country above.
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#2A2B2A] text-neutral-400">
                {['Rank', 'Country', 'Need', 'GreenFi tier', 'Account %', 'Digital %', 'Climate risk', 'GreenFi'].map(
                  (h) => (
                    <th key={h} className="py-3 pr-4 font-medium">{h}</th>
                  )
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2B2A]">
              {ranked.map((c, i) => {
                const t = getAnalyticsGreenFiTier(c.green_readiness_score);
                return (
                  <tr
                    key={c.country_code}
                    onClick={() => setCodeA(c.country_code)}
                    className="cursor-pointer hover:bg-[#171817]"
                  >
                    <td className="py-3 pr-4 font-medium text-neutral-400">#{i + 1}</td>
                    <td className="py-3 pr-4 font-semibold text-neutral-100">
                      {getCountryProfile(c.country).label}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-neutral-100 tabular-nums">
                      {needIndex(c)}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full border border-[#2A2B2A] bg-[#171817] px-2 py-0.5 text-[11px] font-medium text-neutral-200">
                        {t.label}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-neutral-300 tabular-nums">
                      {c.financial_inclusion_pct.toFixed(1)}%
                    </td>
                    <td className="py-3 pr-4 text-neutral-300 tabular-nums">
                      {c.digital_payment_adoption_pct.toFixed(1)}%
                    </td>
                    <td className="py-3 pr-4 text-neutral-300 tabular-nums">
                      {c.climate_vulnerability_index.toFixed(1)}
                    </td>
                    <td className="py-3 font-semibold text-[#3ecfbe] tabular-nums">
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
