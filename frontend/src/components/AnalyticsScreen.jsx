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
  BarChart3,
  Globe2,
  Search
} from 'lucide-react';
import {
  getCountryProfile,
  getAnalyticsGreenFiTier,
  formatUsd,
  formatLocalFromUsd
} from '../utils/localization';
import GREENFI_152 from '../data/greenfi152.json';

const short = (c) => (c.country === 'United Kingdom' ? 'UK' : c.country);
const needIndex = (c) =>
  Math.round((c.climate_vulnerability_index + (100 - c.financial_inclusion_pct)) / 2);

/**
 * Validated ML Model Feature Drivers from /reports/model_reports/
 * (Random Forest + SHAP TreeExplainer trained on Global Findex 2024 & 11,000+ ESG orgs)
 */
const ML_MODEL_DRIVERS = {
  financial: {
    badge: 'Random Forest + SHAP • 83.87% Accuracy',
    subtitle:
      'Trained on World Bank Global Findex 2024 (152 countries, 0 missing values) to predict formal financial access readiness.',
    drivers: [
      {
        factor: 'Account Ownership',
        weight: 25.6,
        note: 'Strongest single predictor of formal financial readiness and credit qualification.'
      },
      {
        factor: 'Formal Banking Participation',
        weight: 22.4,
        note: 'Active bank or regulated institution account creates verifiable underwriting history.'
      },
      {
        factor: 'Digital Payments Adoption',
        weight: 17.7,
        note: 'Card and mobile-money payments unlock alternative credit scoring for SMEs.'
      },
      {
        factor: 'Formal Savings Behaviour',
        weight: 9.6,
        note: 'Signals emergency resilience against inflation and climate income shocks.'
      },
      {
        factor: 'Formal Borrowing History',
        weight: 8.7,
        note: 'Demonstrates credit absorption capacity for concessionary green facilities.'
      }
    ]
  },
  esg: {
    badge: 'ESG Random Forest • 11,000+ Organisations',
    subtitle:
      'Trained on multi-sector corporate & SME ESG records to evaluate environmental efficiency and sustainable investment potential.',
    drivers: [
      {
        factor: 'Revenue Scale & Stability',
        weight: 20.8,
        note: 'Provides operational headroom to adopt clean power and low-waste upgrades.'
      },
      {
        factor: 'Energy Consumption Efficiency',
        weight: 16.7,
        note: 'Cutting diesel/grid waste directly improves both SDG 12 score and margins.'
      },
      {
        factor: 'Carbon Emissions Intensity',
        weight: 16.1,
        note: 'Key benchmark for unlocking lower-interest green bonds and climate grants.'
      },
      {
        factor: 'Water Usage Efficiency',
        weight: 15.7,
        note: 'Critical resource-conservation metric across agriculture and manufacturing.'
      },
      {
        factor: 'Market Valuation & Profit Margin',
        weight: 15.4,
        note: 'Connects sustainable operations to long-term lender risk reduction.'
      }
    ]
  }
};

const TIER_STYLES = {
  Gold: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-700',
  Silver: 'bg-slate-200 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600',
  Bronze: 'bg-orange-100 text-orange-900 border-orange-300 dark:bg-orange-950/70 dark:text-orange-300 dark:border-orange-700'
};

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

  // ML Drivers tab ('financial' | 'esg')
  const [driverTab, setDriverTab] = useState('financial');

  // 152-Country Global Findex Explorer state
  const [findexSearch, setFindexSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('All');
  const [showAll152, setShowAll152] = useState(false);

  const A = useMemo(
    () => countries.find((c) => c.country_code === codeA) || countries[0],
    [countries, codeA]
  );
  const B = useMemo(
    () => countries.find((c) => c.country_code === codeB) || countries[1] || countries[0],
    [countries, codeB]
  );

  const filtered152 = useMemo(() => {
    return GREENFI_152.filter((row) => {
      if (tierFilter !== 'All' && row.tier !== tierFilter) return false;
      if (findexSearch.trim()) {
        const q = findexSearch.toLowerCase();
        if (
          !row.country.toLowerCase().includes(q) &&
          !row.recommendation.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [findexSearch, tierFilter]);

  const visible152 = showAll152 ? filtered152 : filtered152.slice(0, 15);

  if (loading && countries.length === 0) {
    return (
      <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0D201B]">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600 dark:text-emerald-400" />
        <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
          Loading Global Findex 2024 country data…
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
    'rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#091814] dark:text-slate-200';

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

  const activeModel = ML_MODEL_DRIVERS[driverTab];

  return (
    <div className="animate-fade-up space-y-6">
      {/* Spotlight Markets (Synced with Live Render + Global Findex 2024) */}
      <section className="rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm dark:border-emerald-500/20 dark:bg-[#0D201B] sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Priority Lending Markets ({countries.length} Live API Benchmarks)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Global Findex 2024 indicators paired with climate vulnerability &amp; capital deployment scores.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {countries.map((c) => (
            <button
              key={c.country_code}
              type="button"
              onClick={() => setCodeA(c.country_code)}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                c.country_code === A.country_code
                  ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm dark:border-emerald-500 dark:bg-emerald-600'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-700 dark:bg-[#091814] dark:text-slate-200 dark:hover:border-emerald-600'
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

      {/* Validated Random Forest + SHAP Feature Importance Drivers */}
      <section className="rounded-2xl border border-emerald-950/10 border-t-4 border-t-teal-500 bg-white p-5 shadow-sm dark:border-emerald-500/20 dark:border-t-teal-400 dark:bg-[#0D201B] sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <BarChart3 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Explainable AI: Key Drivers of Financial Access &amp; Sustainability
              </h3>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800">
                {activeModel.badge}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {activeModel.subtitle}
            </p>
          </div>

          <div className="inline-flex self-start rounded-xl bg-slate-100 p-1 text-xs font-semibold dark:bg-[#091814]">
            {[
              ['financial', 'Financial Inclusion (83.9%)'],
              ['esg', 'ESG Sustainability (11k+ Orgs)']
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setDriverTab(id)}
                className={`rounded-lg px-3 py-1.5 transition-all ${
                  driverTab === id
                    ? 'bg-emerald-700 text-white shadow-sm dark:bg-emerald-600'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          {activeModel.drivers.map((d) => (
            <div
              key={d.factor}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-sm dark:border-slate-800 dark:bg-[#091814]"
            >
              <div className="flex items-start justify-between gap-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                <span className="leading-snug">{d.factor}</span>
                <span className="shrink-0 text-emerald-700 dark:text-emerald-400">
                  {d.weight}%
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="progress-fill h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-400"
                  style={{ width: `${Math.min(100, d.weight * 3.5)}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                {d.note}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Head-to-head */}
      <section className="rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm dark:border-emerald-500/20 dark:bg-[#0D201B] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Compare two spotlight countries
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
            className="rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm dark:border-emerald-500/20 dark:bg-[#0D201B]"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{chart.title}</h3>
            <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">{chart.note}</p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e3a32' : '#e2e8f0'} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#475569' }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#475569' }}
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
      <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm dark:border-emerald-900/60 dark:bg-[#0D201B] sm:p-6">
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
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-[#091814] dark:text-slate-100"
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
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-[#091814] dark:text-slate-100"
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
            <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200 dark:bg-[#091814] dark:ring-slate-700">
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

      {/* Full 152-Country Global Findex 2024 Ranking Engine */}
      <section className="rounded-2xl border border-emerald-950/10 border-t-4 border-t-emerald-500 bg-white p-5 shadow-sm dark:border-emerald-500/20 dark:border-t-emerald-400 dark:bg-[#0D201B] sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Globe2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Global Findex 2024 — 152-Country GreenFi Ranking Engine
              </h3>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800">
                Validated: 0 Missing Values
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Search or filter all 152 analysed economies by GreenFi Readiness tier (9 Gold • 92 Silver • 51 Bronze).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              ['All', 'All (152)'],
              ['Gold', 'Gold (9)'],
              ['Silver', 'Silver (92)'],
              ['Bronze', 'Bronze (51)']
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setTierFilter(val);
                  setShowAll152(false);
                }}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                  tierFilter === val
                    ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-500 dark:bg-emerald-600'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300 dark:border-slate-700 dark:bg-[#091814] dark:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative mt-4 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={findexSearch}
            onChange={(e) => {
              setFindexSearch(e.target.value);
              setShowAll152(false);
            }}
            placeholder="Search any of the 152 countries (e.g. Nigeria, United Kingdom, Kenya, Brazil)…"
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#091814] dark:text-slate-100"
          />
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2.5 pr-3 font-semibold">Rank</th>
                <th className="py-2.5 pr-4 font-semibold">Country / Economy</th>
                <th className="py-2.5 pr-3 font-semibold">Tier</th>
                <th className="py-2.5 pr-3 font-semibold">GreenFi Index</th>
                <th className="py-2.5 pr-3 font-semibold">Fin. Access</th>
                <th className="py-2.5 pr-3 font-semibold">Digital Ready</th>
                <th className="py-2.5 pr-3 font-semibold">Account %</th>
                <th className="py-2.5 font-semibold">AI Action Recommendation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {visible152.map((row) => (
                <tr
                  key={`${row.rank}-${row.country}`}
                  className="transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30"
                >
                  <td className="py-2.5 pr-3 font-bold text-slate-600 dark:text-slate-400">
                    #{row.rank}
                  </td>
                  <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-white">
                    {row.country}
                  </td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-bold ${TIER_STYLES[row.tier] || TIER_STYLES.Silver}`}
                    >
                      {row.tier}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 font-extrabold text-emerald-700 dark:text-emerald-400">
                    {row.greenfi.toFixed(1)}
                  </td>
                  <td className="py-2.5 pr-3 text-slate-700 dark:text-slate-300">
                    {row.access.toFixed(1)}
                  </td>
                  <td className="py-2.5 pr-3 text-slate-700 dark:text-slate-300">
                    {row.digital.toFixed(1)}
                  </td>
                  <td className="py-2.5 pr-3 text-slate-700 dark:text-slate-300">
                    {row.accountPct.toFixed(1)}%
                  </td>
                  <td className="py-2.5 text-[11px] text-slate-600 dark:text-slate-300">
                    {row.recommendation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered152.length > 15 && (
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">
              Showing {visible152.length} of {filtered152.length} matching countries
            </span>
            <button
              type="button"
              onClick={() => setShowAll152((v) => !v)}
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 font-bold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              {showAll152 ? 'Show Top 15' : `Show All ${filtered152.length} Countries`}
            </button>
          </div>
        )}
      </section>

      {/* Priority Funding Need Ranking (Spotlight Markets) */}
      <section className="rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm dark:border-emerald-500/20 dark:bg-[#0D201B] sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Priority Markets: Where climate-linked funding is needed most
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Funding need = average of climate risk and the share of adults without a formal account.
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
