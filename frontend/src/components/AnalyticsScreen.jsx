import React, { useMemo, useRef, useState } from 'react';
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
  Search,
  Sliders,
  RotateCcw,
  ArrowUpRight,
  ArrowDownRight,
  Layers,
  Sparkles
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

const GREENFI_BY_NAME = Object.fromEntries(
  GREENFI_152.map((row) => [row.country.toLowerCase(), row])
);

const QUICK_PICKS = [
  'Nigeria',
  'Kenya',
  'United Kingdom',
  'Brazil',
  'Ghana',
  'India',
  'South Africa',
  'Mongolia'
];

const RADAR_TABS = [
  { id: 'explorer', label: '152-Country Explorer & Simulator', short: '152 Explorer', icon: Globe2 },
  { id: 'drivers', label: 'Explainable AI Drivers', short: 'AI Drivers', icon: BarChart3 },
  { id: 'lenders', label: 'Spotlight Markets & Lender Tools', short: 'Lender Tools', icon: Scale }
];

/**
 * Validated ML Model Feature Drivers from /reports/model_reports/
 * (Random Forest + SHAP TreeExplainer trained on Global Findex 2024 & 11,000+ ESG orgs)
 */
const ML_MODEL_DRIVERS = {
  financial: {
    badge: 'Random Forest + SHAP • 83.87% Accuracy',
    subtitle:
      'Trained on World Bank Global Findex 2024 (152 economies, 0 missing values) to classify financial inclusion readiness across Low, Moderate, High, and Very High tiers.',
    drivers: [
      {
        factor: 'Account Ownership',
        short: 'Account Ownership',
        weight: 25.6,
        note: 'Strongest single predictor of formal financial readiness and credit qualification.'
      },
      {
        factor: 'Formal Banking Participation',
        short: 'Formal Banking',
        weight: 22.4,
        note: 'Active bank or regulated institution account creates verifiable underwriting history.'
      },
      {
        factor: 'Digital Payments Adoption',
        short: 'Digital Payments',
        weight: 17.7,
        note: 'Card and mobile-money payments unlock alternative credit scoring for SMEs.'
      },
      {
        factor: 'Formal Savings Behaviour',
        short: 'Formal Savings',
        weight: 9.6,
        note: 'Signals emergency resilience against inflation and climate income shocks.'
      },
      {
        factor: 'Formal Borrowing History',
        short: 'Formal Borrowing',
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
        short: 'Revenue Scale',
        weight: 20.8,
        note: 'Provides operational headroom to adopt clean power and low-waste upgrades.'
      },
      {
        factor: 'Energy Consumption Efficiency',
        short: 'Energy Efficiency',
        weight: 16.7,
        note: 'Cutting diesel/grid waste directly improves both SDG 12 score and margins.'
      },
      {
        factor: 'Carbon Emissions Intensity',
        short: 'Carbon Intensity',
        weight: 16.1,
        note: 'Key benchmark for unlocking lower-interest green bonds and climate grants.'
      },
      {
        factor: 'Water Usage Efficiency',
        short: 'Water Efficiency',
        weight: 15.7,
        note: 'Critical resource-conservation metric across agriculture and manufacturing.'
      },
      {
        factor: 'Market Valuation & Profit Margin',
        short: 'Margin & Value',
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

/** Exact 1:1 mirror of src/feauture_engineering/build_scores.py */
function simulateCountryGreenFi(base, overrides) {
  const account = overrides.accountPct;
  const bank = base.bankPct;
  const borrowed = base.borrowedPct;
  const saved = overrides.savedPct;
  const digitalPay = overrides.digitalPayPct;
  const mobileLoan = overrides.mobileLoanPct;
  const govOnline = base.govOnlinePct;
  const learnOnline = base.learnOnlinePct;

  const access = account * 0.4 + bank * 0.25 + borrowed * 0.2 + saved * 0.15;
  const digital = digitalPay * 0.4 + govOnline * 0.3 + learnOnline * 0.3;
  const innovation = mobileLoan * 0.5 + digitalPay * 0.5;
  const greenfi = Math.round((access * 0.5 + digital * 0.3 + innovation * 0.2) * 10) / 10;
  const tier = greenfi >= 55 ? 'Gold' : greenfi >= 30 ? 'Silver' : 'Bronze';

  return {
    access: Math.round(access * 10) / 10,
    digital: Math.round(digital * 10) / 10,
    innovation: Math.round(innovation * 10) / 10,
    greenfi,
    tier
  };
}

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
  const [activeSubTab, setActiveSubTab] = useState('explorer');
  const detailRef = useRef(null);

  // Tab 1: 152-Country Explorer & Green Growth Simulator
  const [selectedCountryName, setSelectedCountryName] = useState('Nigeria');
  const [findexSearch, setFindexSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('All');
  const [showAll152, setShowAll152] = useState(false);

  const selected152 = useMemo(
    () => GREENFI_152.find((r) => r.country === selectedCountryName) || GREENFI_152[0],
    [selectedCountryName]
  );

  // Simulator slider overrides (null = country's 2024 baseline)
  const [simState, setSimState] = useState(null);
  const activeSim = useMemo(
    () =>
      simState && simState.country === selected152.country
        ? simState
        : {
            country: selected152.country,
            accountPct: selected152.accountPct,
            digitalPayPct: selected152.digitalPayPct,
            savedPct: selected152.savedPct,
            mobileLoanPct: selected152.mobileLoanPct
          },
    [simState, selected152]
  );

  const simResult = useMemo(
    () => simulateCountryGreenFi(selected152, activeSim),
    [selected152, activeSim]
  );

  const simDelta = Math.round((simResult.greenfi - selected152.greenfi) * 10) / 10;
  const simModified =
    activeSim.accountPct !== selected152.accountPct ||
    activeSim.digitalPayPct !== selected152.digitalPayPct ||
    activeSim.savedPct !== selected152.savedPct ||
    activeSim.mobileLoanPct !== selected152.mobileLoanPct;
  const simTierUpgraded = simResult.tier !== selected152.tier && simDelta > 0;

  const selectCountry = (countryName, scroll = false) => {
    setSelectedCountryName(countryName);
    setSimState(null);
    if (scroll && detailRef.current) {
      detailRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const updateSimField = (field, value) => {
    setSimState({
      ...activeSim,
      country: selected152.country,
      [field]: Number(value)
    });
  };

  // Tab 2: ML Drivers ('financial' | 'esg')
  const [driverTab, setDriverTab] = useState('financial');

  // Tab 3: Reconciled Spotlight Markets & Lender Tools
  const reconciledCountries = useMemo(() => {
    return countries.map((c) => {
      const canonical = GREENFI_BY_NAME[String(c.country || '').toLowerCase()];
      if (!canonical) return c;
      return {
        ...c,
        financial_inclusion_pct: canonical.accountPct,
        digital_payment_adoption_pct: canonical.digitalPayPct,
        green_readiness_score: canonical.greenfi,
        canonical_tier: canonical.tier,
        findex_rank: canonical.rank,
        findex_insights: `Global Findex 2024 (Rank #${canonical.rank}/152): ${canonical.accountPct.toFixed(1)}% account ownership, ${canonical.digitalPayPct.toFixed(1)}% digital payments (GreenFi Index: ${canonical.greenfi.toFixed(1)} — ${canonical.tier}). ${canonical.recommendation}.`
      };
    });
  }, [countries]);

  const [codeA, setCodeA] = useState('NGA');
  const [codeB, setCodeB] = useState('GBR');
  const [budget, setBudget] = useState(50000);
  const [avgLoan, setAvgLoan] = useState(5000);
  const [co2PerBiz, setCo2PerBiz] = useState(9);

  const A = useMemo(
    () =>
      reconciledCountries.find((c) => c.country_code === codeA) || reconciledCountries[0],
    [reconciledCountries, codeA]
  );
  const B = useMemo(
    () =>
      reconciledCountries.find((c) => c.country_code === codeB) ||
      reconciledCountries[1] ||
      reconciledCountries[0],
    [reconciledCountries, codeB]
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

  const tooltipStyle = {
    borderRadius: '12px',
    border: `1px solid ${isDark ? '#1e3a32' : '#e2e8f0'}`,
    backgroundColor: isDark ? '#0B1915' : '#ffffff',
    color: isDark ? '#f1f5f9' : '#0f172a',
    fontSize: '12px'
  };

  const selectCls =
    'rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#091814] dark:text-slate-200';

  const activeModel = ML_MODEL_DRIVERS[driverTab];

  const chartData = reconciledCountries.map((c) => ({
    name: short(c),
    inclusion: c.financial_inclusion_pct,
    climateRisk: c.climate_vulnerability_index,
    digital: c.digital_payment_adoption_pct,
    greenReadiness: c.green_readiness_score,
    capital: c.capital_deployment_score
  }));
  const ranked = [...reconciledCountries].sort((x, y) => needIndex(y) - needIndex(x));
  const funded = avgLoan > 0 ? Math.floor(budget / avgLoan) : 0;
  const co2 = funded * co2PerBiz;

  return (
    <div className="animate-fade-up space-y-6">
      {/* Clean Sub-Tab Switcher */}
      <div
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-emerald-950/10 bg-white p-1.5 shadow-sm dark:border-emerald-500/20 dark:bg-[#0D201B]"
        role="tablist"
        aria-label="Country Radar views"
      >
        {RADAR_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveSubTab(tab.id)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all ${
                isActive
                  ? 'bg-emerald-700 text-white shadow-sm dark:bg-emerald-600'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.short}</span>
            </button>
          );
        })}
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: 152-COUNTRY EXPLORER & GREEN GROWTH SIMULATOR (DEFAULT)        */}
      {/* ===================================================================== */}
      {activeSubTab === 'explorer' && (
        <div className="space-y-6">
          {/* Top Search + Dropdown Selector + Tier Filter Bar */}
          <section className="rounded-2xl border border-emerald-950/10 border-t-4 border-t-emerald-500 bg-white p-5 shadow-sm dark:border-emerald-500/20 dark:border-t-emerald-400 dark:bg-[#0D201B] sm:p-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Globe2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Global Findex 2024 — 152-Economy GreenFi Explorer
                  </h2>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800">
                    0 Missing Values • 9 Gold • 92 Silver • 51 Bronze
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Search or select any of the 152 economies to inspect key financial access drivers
                  and simulate green finance tier upgrades live.
                </p>
              </div>
            </div>

            {/* Search Input + Direct 152-Country Dropdown + Tier Pills */}
            <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-12">
              <div className="relative lg:col-span-5">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={findexSearch}
                  onChange={(e) => {
                    setFindexSearch(e.target.value);
                    setShowAll152(false);
                  }}
                  placeholder="Search all 152 countries (e.g. Nigeria, Kenya, UK, Thailand)…"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-[#091814] dark:text-slate-100"
                />
              </div>

              <div className="lg:col-span-3">
                <select
                  aria-label="Select any of the 152 economies"
                  value={selected152.country}
                  onChange={(e) => selectCountry(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#091814] dark:text-slate-100"
                >
                  {GREENFI_152.map((r) => (
                    <option key={r.country} value={r.country}>
                      #{r.rank} {r.country} ({r.tier} • {r.greenfi.toFixed(1)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 lg:col-span-4 lg:justify-end">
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
                    className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-all ${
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

            {/* Quick-Pick Pills */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                Quick jump:
              </span>
              {QUICK_PICKS.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => selectCountry(name)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                    selected152.country === name
                      ? 'bg-emerald-100 text-emerald-900 ring-1 ring-emerald-400 dark:bg-emerald-900/70 dark:text-emerald-200'
                      : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-800 dark:bg-[#091814] dark:text-slate-300 dark:hover:text-emerald-300'
                  }`}
                >
                  {name === 'United Kingdom' ? 'UK' : name}
                </button>
              ))}
            </div>
          </section>

          {/* Selected Country Deep-Dive + Interactive Country Green Growth Simulator */}
          <div ref={detailRef} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* LEFT: Selected Economy Readiness Profile & Drivers */}
            <section className="flex flex-col justify-between space-y-5 rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm dark:border-emerald-500/20 dark:bg-[#0D201B] sm:p-6 lg:col-span-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                        {selected152.country}
                      </h3>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${TIER_STYLES[selected152.tier]}`}
                      >
                        {selected152.tier} Tier
                      </span>
                      {selected152.isBenchmark && (
                        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-300 dark:ring-indigo-800">
                          World Bank Benchmark
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Global Rank <strong>#{selected152.rank} of 152</strong> • Readiness Quartile:{' '}
                      <strong className="text-slate-800 dark:text-slate-200">
                        {selected152.readinessLevel}
                      </strong>
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-400">
                      {selected152.greenfi.toFixed(1)}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      GreenFi Index
                    </div>
                  </div>
                </div>

                {/* 3 Sub-Score Pillars */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    ['Financial Access', selected152.access, '50% weight'],
                    ['Digital Readiness', selected152.digital, '30% weight'],
                    ['Fintech Innovation', selected152.innovation, '20% weight']
                  ].map(([label, val, wt]) => (
                    <div
                      key={label}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#091814]"
                    >
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {label}
                      </div>
                      <div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                        {val.toFixed(1)}
                      </div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500">{wt}</div>
                    </div>
                  ))}
                </div>

                {/* Driver Breakdown vs 152-Economy Median */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-emerald-900 dark:text-emerald-300">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                      <span>Strongest Contributors</span>
                    </div>
                    <ul className="space-y-2">
                      {selected152.topDrivers.map((d) => (
                        <li key={d.label} className="text-xs">
                          <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-100">
                            <span>{d.label}</span>
                            <span className="text-emerald-700 dark:text-emerald-400">
                              {d.impact >= 0 ? '+' : ''}
                              {d.impact.toFixed(1)} pts
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {d.value.toFixed(1)}% vs {d.median.toFixed(1)}% global median
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/20">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-300">
                      <ArrowDownRight className="h-3.5 w-3.5" />
                      <span>Priority Improvement Areas</span>
                    </div>
                    <ul className="space-y-2">
                      {selected152.improvementAreas.map((d) => (
                        <li key={d.label} className="text-xs">
                          <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-100">
                            <span>{d.label}</span>
                            <span className="text-amber-700 dark:text-amber-400">
                              {d.value.toFixed(1)}%
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {d.action}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Primary Strategic Recommendation */}
              <div className="flex items-start gap-2.5 rounded-xl bg-[#0B1F1A] p-3.5 text-white ring-1 ring-emerald-500/20">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <div className="text-xs leading-relaxed">
                  <span className="font-bold text-emerald-300">Strategic Guidance: </span>
                  {selected152.recommendation}.
                </div>
              </div>
            </section>

            {/* RIGHT: Interactive Country Green Growth Simulator */}
            <section className="flex flex-col justify-between space-y-5 rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm dark:border-emerald-900/60 dark:bg-[#0D201B] sm:p-6 lg:col-span-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div>
                    <div className="flex items-center gap-2">
                      <Sliders className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        Country Green Growth Simulator
                      </h3>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Test policy or fintech investments in <strong>{selected152.country}</strong>{' '}
                      to project live GreenFi Index &amp; tier upgrades (Bronze → Silver → Gold).
                    </p>
                  </div>
                  {simModified && (
                    <button
                      type="button"
                      onClick={() => setSimState(null)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <RotateCcw className="h-3 w-3" /> Reset
                    </button>
                  )}
                </div>

                {/* 4 Interactive Policy Sliders */}
                <div className="space-y-3.5">
                  {[
                    [
                      'accountPct',
                      'Account Ownership (% of adults)',
                      selected152.accountPct,
                      '20% index weight'
                    ],
                    [
                      'digitalPayPct',
                      'Digital Payments Adoption (%)',
                      selected152.digitalPayPct,
                      '22% index weight'
                    ],
                    [
                      'savedPct',
                      'Formal Savings Participation (%)',
                      selected152.savedPct,
                      '7.5% index weight'
                    ],
                    [
                      'mobileLoanPct',
                      'Mobile Lending & Fintech Usage (%)',
                      selected152.mobileLoanPct,
                      '10% index weight'
                    ]
                  ].map(([key, label, baseline, wt]) => {
                    const currentVal = activeSim[key];
                    const diff = Math.round((currentVal - baseline) * 10) / 10;
                    return (
                      <div
                        key={key}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#091814]"
                      >
                        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            {label}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-emerald-700 dark:text-emerald-400">
                              {currentVal.toFixed(1)}%
                            </span>
                            {diff !== 0 && (
                              <span
                                className={`text-[11px] font-bold ${
                                  diff > 0
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-amber-600 dark:text-amber-400'
                                }`}
                              >
                                ({diff > 0 ? '+' : ''}
                                {diff.toFixed(1)})
                              </span>
                            )}
                          </div>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          step="0.5"
                          value={currentVal}
                          onChange={(e) => updateSimField(key, e.target.value)}
                          className="w-full cursor-pointer"
                        />
                        <div className="mt-1 flex justify-between text-[10px] text-slate-400 dark:text-slate-500">
                          <span>2024 baseline: {baseline.toFixed(1)}%</span>
                          <span>{wt}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Live Projected Readiness Result Banner */}
              <div className="rounded-2xl bg-[#0B1F1A] p-4 text-white ring-1 ring-emerald-500/30">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    {simModified ? 'Simulated Policy Outcome' : '2024 Validated Baseline'}
                  </span>
                  {simTierUpgraded && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-950">
                      <Sparkles className="h-3 w-3" /> Tier Upgrade: {selected152.tier} →{' '}
                      {simResult.tier}
                    </span>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl bg-white/10 p-2.5">
                    <div className="text-lg font-extrabold text-white">
                      {selected152.greenfi.toFixed(1)}
                    </div>
                    <div className="text-[10px] text-emerald-100/75">
                      Baseline ({selected152.tier})
                    </div>
                  </div>
                  <div className="rounded-xl bg-emerald-500/20 p-2.5 ring-1 ring-emerald-400/40">
                    <div className="text-lg font-extrabold text-emerald-300">
                      {simResult.greenfi.toFixed(1)}
                    </div>
                    <div className="text-[10px] text-emerald-100">
                      Projected ({simResult.tier})
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/10 p-2.5">
                    <div
                      className={`text-lg font-extrabold ${
                        simDelta > 0
                          ? 'text-emerald-300'
                          : simDelta < 0
                            ? 'text-amber-300'
                            : 'text-slate-300'
                      }`}
                    >
                      {simDelta > 0 ? '+' : ''}
                      {simDelta.toFixed(1)}
                    </div>
                    <div className="text-[10px] text-emerald-100/75">Index Change</div>
                  </div>
                </div>
                <p className="mt-2.5 text-center text-[11px] text-emerald-100/75">
                  Thresholds: Gold ≥ 55.0 • Silver 30.0–54.9 • Bronze &lt; 30.0 (Findex 2024 formula)
                </p>
              </div>
            </section>
          </div>

          {/* Clickable 152-Economy Ranking Table */}
          <section className="rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm dark:border-emerald-500/20 dark:bg-[#0D201B] sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  152-Economy GreenFi Readiness Rankings
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Click any row to inspect its drivers and run its Green Growth Simulator above.
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {filtered152.length} matching {filtered152.length === 1 ? 'economy' : 'economies'}
              </span>
            </div>

            <div className="overflow-x-auto">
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
                    <th className="py-2.5 font-semibold">Strategic Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {visible152.map((row) => {
                    const isSelected = row.country === selected152.country;
                    return (
                      <tr
                        key={`${row.rank}-${row.country}`}
                        onClick={() => selectCountry(row.country, true)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-emerald-50/90 dark:bg-emerald-950/60'
                            : 'hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30'
                        }`}
                      >
                        <td className="py-2.5 pr-3 font-bold text-slate-600 dark:text-slate-400">
                          #{row.rank}
                        </td>
                        <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-white">
                          <span>{row.country}</span>
                          {row.isBenchmark && (
                            <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                              Benchmark
                            </span>
                          )}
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
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filtered152.length > 15 && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">
                  Showing {visible152.length} of {filtered152.length} matching economies
                </span>
                <button
                  type="button"
                  onClick={() => setShowAll152((v) => !v)}
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 font-bold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                >
                  {showAll152 ? 'Show Top 15' : `Show All ${filtered152.length} Economies`}
                </button>
              </div>
            )}

            <p className="mt-3 text-[11px] text-slate-400 dark:text-slate-500">
              Source: World Bank Global Findex 2024 (152 countries &amp; regional/income benchmark
              aggregates; 0 missing values, 0 duplicates).
            </p>
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: EXPLAINABLE AI DRIVERS (SHAP + RANDOM FOREST)                  */}
      {/* ===================================================================== */}
      {activeSubTab === 'drivers' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-emerald-950/10 border-t-4 border-t-teal-500 bg-white p-5 shadow-sm dark:border-emerald-500/20 dark:border-t-teal-400 dark:bg-[#0D201B] sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Explainable AI: Key Drivers of Financial Access &amp; Sustainability
                  </h2>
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

            {/* Feature Importance Chart */}
            <div className="mt-5 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={activeModel.drivers}
                  layout="vertical"
                  margin={{ top: 4, right: 24, left: 20, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e3a32' : '#e2e8f0'} />
                  <XAxis
                    type="number"
                    domain={[0, 30]}
                    unit="%"
                    tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#475569' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="short"
                    width={125}
                    tick={{ fontSize: 11, fill: isDark ? '#e2e8f0' : '#334155' }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v) => [`${v}%`, 'Feature Importance']}
                  />
                  <Bar
                    dataKey="weight"
                    name="Model Importance (%)"
                    fill="#10b981"
                    radius={[0, 6, 6, 0]}
                    barSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Detailed Driver Cards */}
            <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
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

          {/* Two-Tier Intelligence Architecture Explainer */}
          <section className="rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm dark:border-emerald-500/20 dark:bg-[#0D201B] sm:p-6">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                How GreenBridge Finance Unites Macro Intelligence &amp; Micro Scoring
              </h3>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#091814]">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Layer 1 • Macro Market Intelligence (Country Radar)
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Random Forest classifiers trained on World Bank Global Findex 2024 (152 economies,
                  83.87% accuracy) and 11,000+ ESG records with SHAP TreeExplainer identify where
                  formal financial access is low and resource-efficient capital unlocks maximum
                  impact.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#091814]">
                <div className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                  Layer 2 • Micro Real-Time Underwriting (Check My Score)
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Translates those macro drivers into an accessible local-currency assessment for
                  individual households and SMEs—evaluating cashflow stability, renewable adoption,
                  and waste reduction with live What-If simulation and verified directory badges.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: SPOTLIGHT MARKETS & LENDER TOOLS                               */}
      {/* ===================================================================== */}
      {activeSubTab === 'lenders' && (
        <div className="space-y-6">
          {loading && reconciledCountries.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0D201B]">
              <Loader2 className="h-8 w-8 animate-spin text-emerald-600 dark:text-emerald-400" />
              <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                Loading spotlight market benchmarks…
              </p>
            </div>
          ) : A ? (
            <>
              {/* Spotlight Markets */}
              <section className="rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm dark:border-emerald-500/20 dark:bg-[#0D201B] sm:p-6">
                <div className="mb-3">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Spotlight Lending Markets ({reconciledCountries.length} Priority Markets)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Curated focus markets pairing validated Global Findex 2024 scores with climate
                    vulnerability and capital deployment indicators.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {reconciledCountries.map((c) => (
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
                  {[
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
                      label: 'Climate vulnerability (0–100)',
                      value: A.climate_vulnerability_index.toFixed(1),
                      icon: CloudRain,
                      color: 'text-rose-600 dark:text-rose-400',
                      accent: 'border-t-rose-500'
                    }
                  ].map((k) => {
                    const Icon = k.icon;
                    return (
                      <div
                        key={k.label}
                        className={`rounded-2xl border border-slate-200/80 border-t-4 ${k.accent} bg-slate-50/70 p-4 dark:border-slate-700/70 dark:bg-[#091814]`}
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

                  {(() => {
                    const tierA = getAnalyticsGreenFiTier(A.green_readiness_score);
                    return (
                      <div className="rounded-2xl border border-emerald-200 border-t-4 border-t-emerald-500 bg-emerald-50/70 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/40">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                            GreenFi Index
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${tierA.color}`}
                          >
                            {A.canonical_tier || tierA.label}
                          </span>
                        </div>
                        <div className="mt-2 text-2xl font-extrabold text-emerald-900 dark:text-emerald-300">
                          {A.green_readiness_score.toFixed(1)}
                        </div>
                        <p className="mt-1 text-[11px] text-emerald-800 dark:text-emerald-400">
                          {A.findex_rank
                            ? `Ranked #${A.findex_rank} of 152 (Findex 2024)`
                            : 'Regional climate-finance benchmark'}
                        </p>
                      </div>
                    );
                  })()}
                </div>

                <div className="mt-4 flex items-start gap-3 rounded-xl bg-[#0B1F1A] p-4 text-white ring-1 ring-emerald-500/20">
                  <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                  <div className="text-xs sm:text-sm">
                    <span className="font-bold text-emerald-300">
                      Opportunity brief — {A.country}:{' '}
                    </span>
                    {A.findex_insights}
                  </div>
                </div>
              </section>

              {/* Head-to-head Comparison */}
              <section className="rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm dark:border-emerald-500/20 dark:bg-[#0D201B] sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Scale className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Compare two spotlight markets
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <select
                      value={codeA}
                      onChange={(e) => setCodeA(e.target.value)}
                      className={selectCls}
                    >
                      {reconciledCountries.map((c) => (
                        <option key={c.country_code} value={c.country_code}>
                          {short(c)}
                        </option>
                      ))}
                    </select>
                    <span className="text-slate-400">vs</span>
                    <select
                      value={codeB}
                      onChange={(e) => setCodeB(e.target.value)}
                      className={selectCls}
                    >
                      {reconciledCountries.map((c) => (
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
                        ['Climate vulnerability', 'climate_vulnerability_index', false],
                        ['GreenFi Index', 'green_readiness_score', true],
                        ['Capital deployment score', 'capital_deployment_score', true]
                      ].map(([label, key, hib]) => (
                        <tr key={key}>
                          <td className="py-2.5 font-medium text-slate-700 dark:text-slate-300">
                            {label}
                          </td>
                          <td className="py-2.5 text-slate-900 dark:text-white">
                            {A[key].toFixed(1)}
                          </td>
                          <td className="py-2.5 text-slate-900 dark:text-white">
                            {B[key].toFixed(1)}
                          </td>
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
                    title: 'Account access vs. climate vulnerability',
                    note: 'Low access plus high climate exposure highlights where blended green finance is needed most.',
                    bars: [
                      ['inclusion', 'Account access (%)', '#10b981'],
                      ['climateRisk', 'Climate risk', '#f59e0b']
                    ]
                  },
                  {
                    title: 'Digital payments, GreenFi Index & capital readiness',
                    note: 'Comparing payment rails, validated Findex readiness, and institutional capital capacity.',
                    bars: [
                      ['digital', 'Digital payments (%)', '#14b8a6'],
                      ['greenReadiness', 'GreenFi Index', '#10b981'],
                      ['capital', 'Capital deployment', isDark ? '#94a3b8' : '#1e293b']
                    ]
                  }
                ].map((chart) => (
                  <div
                    key={chart.title}
                    className="rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm dark:border-emerald-500/20 dark:bg-[#0D201B]"
                  >
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {chart.title}
                    </h3>
                    <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">{chart.note}</p>
                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={chartData}
                          margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke={isDark ? '#1e3a32' : '#e2e8f0'}
                          />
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
                            <Bar
                              key={key}
                              dataKey={key}
                              name={name}
                              fill={fill}
                              radius={[6, 6, 0, 0]}
                            />
                          ))}
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                ))}
              </div>

              {/* Priority Funding Urgency Ranking */}
              <section className="rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm dark:border-emerald-500/20 dark:bg-[#0D201B] sm:p-6">
                <div className="mb-4 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Funding Urgency Ranking: Where climate-linked inclusion is needed most
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Ranked by urgency (average of climate vulnerability and unbanked adult share),
                      not by highest readiness score.
                    </p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        {[
                          'Urgency Rank',
                          'Market',
                          'Funding Need',
                          'GreenFi Tier',
                          'Account Access',
                          'Digital Pay',
                          'Climate Risk',
                          'GreenFi Index'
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
                                {c.canonical_tier || t.label}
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

              {/* Lender Funding Impact Calculator */}
              <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm dark:border-emerald-900/60 dark:bg-[#0D201B] sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Calculator className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Lender Funding Impact Calculator
                  </h3>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/80 dark:text-amber-300">
                    Illustrative estimate
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Estimate how many green small businesses a climate facility could finance in{' '}
                  <strong>{A.country}</strong>.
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
                          onChange={(e) =>
                            setAvgLoan(Math.max(500, Number(e.target.value) || 500))
                          }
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
                          onChange={(e) =>
                            setCo2PerBiz(Math.max(0, Number(e.target.value) || 0))
                          }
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
                      Estimate = budget ÷ average loan; CO₂ = businesses × your assumption. Not a
                      forecast.
                    </p>
                  </div>
                </div>
              </section>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
