import React, { useEffect, useMemo, useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sliders,
  ShieldCheck,
  Loader2,
  TrendingUp,
  Zap,
  Award,
  RefreshCw,
  Printer,
  Eye,
  User,
  Wallet,
  Leaf
} from 'lucide-react';
import { DEMO_PERSONAS, SECTORS, PERSONAL_SECTORS } from '../data/demoPresets';
import {
  COUNTRY_PROFILES,
  getCountryProfile,
  normalizeCountryKey,
  usdToLocal,
  localToUsd,
  formatLocalFromUsd,
  formatUsd
} from '../utils/localization';
import { mirrorCalculateScores, estimateMonthlyImpact, tierShort } from '../utils/scoringMirror';
import { submitAssessment, publishAssessmentBadge } from '../services/api';
import { openReport } from '../utils/report';
import ScoreGauge from './ScoreGauge';
import MatchedOffers from './MatchedOffers';

const WIZARD_STEPS = [
  { id: 1, title: 'About You', short: '1. Profile', icon: User },
  { id: 2, title: 'Financials', short: '2. Financials', icon: Wallet },
  { id: 3, title: 'Eco Habits', short: '3. Eco Habits', icon: Leaf }
];

const LABELS = {
  SME: {
    name: 'Business name',
    namePh: 'e.g. Ilorin Sunrise Agro-Bakery',
    sector: 'Type of business',
    revenue: 'Yearly sales',
    expenses: 'Monthly running costs',
    debt: 'Existing loans & debts',
    history: 'Years with a bank or mobile-money account',
    energy: 'Share of your power from solar / renewables',
    waste: 'How well you cut waste & spoilage',
    water: 'Water & materials saving',
    offset: 'We recycle, or run a tree-planting / carbon-offset programme'
  },
  Individual: {
    name: 'Your name',
    namePh: 'e.g. Adebayo Clean Home',
    sector: 'Your situation',
    revenue: 'Yearly income',
    expenses: 'Monthly spending',
    debt: 'Existing loans & debts',
    history: 'Years with a bank or mobile-money account',
    energy: 'Share of your home power from solar / inverter',
    waste: 'How well you cut food & household waste',
    water: 'Water saving at home',
    offset: 'I recycle, or take part in a tree-planting / offset programme'
  }
};

const formFromPayload = (p) => {
  const country = normalizeCountryKey(p.country);
  return {
    role: p.user_type === 'Individual' ? 'Individual' : 'SME',
    business_name: p.business_name || '',
    country,
    sector: p.sector || SECTORS[0],
    annual_revenue: usdToLocal(p.annual_revenue, country),
    monthly_expenses: usdToLocal(p.monthly_expenses, country),
    existing_debt: usdToLocal(p.existing_debt, country),
    credit_history_years: Number(p.credit_history_years ?? 2),
    renewable_energy_pct: Number(p.renewable_energy_pct ?? 30),
    waste_reduction_score: Number(p.waste_reduction_score ?? 40),
    water_efficiency_score: Number(p.water_efficiency_score ?? 50),
    carbon_offset_active: Boolean(p.carbon_offset_active)
  };
};

const buildPayload = (f) => ({
  business_name: f.business_name.trim(),
  user_type: f.role,
  country: getCountryProfile(f.country).directoryValue,
  sector: f.sector,
  annual_revenue: localToUsd(f.annual_revenue, f.country),
  monthly_expenses: localToUsd(f.monthly_expenses, f.country),
  existing_debt: localToUsd(f.existing_debt, f.country),
  credit_history_years: f.credit_history_years,
  renewable_energy_pct: f.renewable_energy_pct,
  waste_reduction_score: f.waste_reduction_score,
  water_efficiency_score: f.water_efficiency_score,
  carbon_offset_active: f.carbon_offset_active
});

const WHAT_IF_ACTIONS = [
  {
    id: 'solar',
    title: 'Add solar / inverter power (+25% clean energy)',
    detail: 'Cuts diesel or grid costs and lifts your Eco-Savings Score',
    apply: (i) => ({ ...i, renewable_energy_pct: Math.min(100, Number(i.renewable_energy_pct) + 25) })
  },
  {
    id: 'waste',
    title: 'Cut waste & spoilage (+20 waste score)',
    detail: 'Better storage, reusable packaging, less leftover stock (SDG 12.3 / 12.5)',
    apply: (i) => ({ ...i, waste_reduction_score: Math.min(100, Number(i.waste_reduction_score) + 20) })
  },
  {
    id: 'debt',
    title: 'Pay down or restructure debt (-35% existing debt)',
    detail: 'A lower debt-to-income ratio raises your Loan Readiness',
    apply: (i) => ({ ...i, existing_debt: Math.max(0, Math.round(Number(i.existing_debt) * 0.65)) })
  },
  {
    id: 'offset',
    title: 'Join a recycling / carbon-offset programme (+10 points)',
    detail: 'A simple way to unlock better green-credit terms',
    apply: (i) => ({ ...i, carbon_offset_active: true })
  }
];

const inputCls =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-[#0B1915] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-400';

export default function AssessScreen({ prefill, onAssessed, onPublished, onJumpToDirectory }) {
  const [form, setForm] = useState(() => formFromPayload(DEMO_PERSONAS[0].payload));
  const [activePersonaId, setActivePersonaId] = useState(DEMO_PERSONAS[0].id);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [resultSource, setResultSource] = useState('live');
  const [assessedInputs, setAssessedInputs] = useState(null);
  const [selectedBoosters, setSelectedBoosters] = useState([]);
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const L = LABELS[form.role];
  const profile = getCountryProfile(form.country);
  const sectors = form.role === 'SME' ? SECTORS : PERSONAL_SECTORS;

  useEffect(() => {
    if (!prefill) return;
    setForm(formFromPayload(prefill.inputs));
    setActivePersonaId('');
    setResult(prefill.assessment);
    setAssessedInputs(prefill.inputs);
    setResultSource('live');
    setSelectedBoosters([]);
    setPublished(Boolean(prefill.assessment?.is_published));
    setStep(1);
  }, [prefill?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  const setField = (field, value) => {
    setForm((p) => ({ ...p, [field]: value }));
    setActivePersonaId('');
    if (errorMsg) setErrorMsg('');
  };

  const changeRole = (role) => {
    setForm((p) => ({ ...p, role, sector: role === 'SME' ? SECTORS[0] : PERSONAL_SECTORS[0] }));
    setActivePersonaId('');
  };

  const changeCountry = (newKey) => {
    setForm((p) => {
      const conv = (v) => usdToLocal(localToUsd(v, p.country), newKey);
      return {
        ...p,
        country: newKey,
        annual_revenue: conv(p.annual_revenue),
        monthly_expenses: conv(p.monthly_expenses),
        existing_debt: conv(p.existing_debt)
      };
    });
  };

  const loadPersona = (persona) => {
    setForm(formFromPayload(persona.payload));
    setActivePersonaId(persona.id);
    setErrorMsg('');
  };

  const goToStep = (targetStep) => {
    if (targetStep > 1 && !form.business_name.trim()) {
      setErrorMsg('Please enter a name before continuing.');
      return;
    }
    setErrorMsg('');
    setStep(targetStep);
  };

  const runAssessment = async (payload) => {
    if (!payload.business_name) {
      setStep(1);
      setErrorMsg('Please enter a name first.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    setPublished(false);
    setSelectedBoosters([]);
    const response = await submitAssessment(payload);
    setResult(response.assessment);
    setResultSource(response.source);
    setAssessedInputs(payload);
    setSubmitting(false);
    onAssessed?.(response.assessment, payload);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runAssessment(buildPayload(form));
  };

  const toggleBooster = (id) =>
    setSelectedBoosters((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const financialPreview = useMemo(() => {
    const revUsd = localToUsd(form.annual_revenue, form.country);
    const expAnnualUsd = localToUsd(form.monthly_expenses, form.country) * 12;
    const debtUsd = localToUsd(form.existing_debt, form.country);
    const marginPct = revUsd > 0 ? Math.round(((revUsd - expAnnualUsd) / revUsd) * 100) : 0;
    const debtRatioPct = revUsd > 0 ? Math.round((debtUsd / revUsd) * 100) : 0;
    return { marginPct, debtRatioPct };
  }, [form.annual_revenue, form.monthly_expenses, form.existing_debt, form.country]);

  const simulation = useMemo(() => {
    if (!result || !assessedInputs || selectedBoosters.length === 0) return null;
    let upgraded = { ...assessedInputs };
    WHAT_IF_ACTIONS.forEach((a) => {
      if (selectedBoosters.includes(a.id)) upgraded = a.apply(upgraded);
    });
    const projected = mirrorCalculateScores(upgraded);
    return {
      upgraded,
      projected,
      finDelta: projected.financial_score - result.financial_score,
      greenDelta: projected.green_score - result.green_score,
      tierChanged: projected.financing_tier !== result.financing_tier,
      impact: estimateMonthlyImpact(assessedInputs, upgraded)
    };
  }, [result, assessedInputs, selectedBoosters]);

  const applyAndRescore = async () => {
    if (!simulation) return;
    setForm(formFromPayload(simulation.upgraded));
    await runAssessment(simulation.upgraded);
  };

  const publish = async () => {
    setPublishing(true);
    await publishAssessmentBadge(result.id);
    const rec = { ...result, is_published: true };
    setResult(rec);
    setPublished(true);
    setPublishing(false);
    onPublished?.(rec, assessedInputs);
  };

  return (
    <div className="space-y-6">
      {/* Compact 1-click Sample Profiles Bar */}
      <section className="rounded-2xl border border-emerald-200/70 bg-white px-4 py-3.5 shadow-sm dark:border-emerald-900/60 dark:bg-[#0D1E19] sm:px-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                Try a sample profile
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pre-fills all 3 steps in one click — inspect each step or score immediately.
              </p>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-3 lg:flex">
            {DEMO_PERSONAS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => loadPersona(p)}
                className={`rounded-xl border px-3 py-2 text-left text-xs transition-all ${
                  activePersonaId === p.id
                    ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm dark:border-emerald-500 dark:bg-emerald-600'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-700 dark:bg-[#0B1915] dark:text-slate-200 dark:hover:border-emerald-600'
                }`}
              >
                <div className="font-bold">{p.title}</div>
                <div
                  className={
                    activePersonaId === p.id
                      ? 'text-emerald-100'
                      : 'text-slate-500 dark:text-slate-400'
                  }
                >
                  {p.badge}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* 3-STEP GUIDED WIZARD FORM */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0D1E19] sm:p-6 xl:col-span-6"
        >
          <div className="space-y-6">
            {/* Step Progress Header */}
            <div className="space-y-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    Step {step} of 3
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {step === 1 &&
                      `Tell us about ${form.role === 'SME' ? 'your business' : 'yourself'}`}
                    {step === 2 && `Financial snapshot (${profile.currency})`}
                    {step === 3 && 'Eco & waste-saving habits'}
                  </h2>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-[#081310] dark:text-slate-300">
                  {profile.label} • {profile.currency}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-400 transition-all duration-300"
                  style={{ width: `${(step / 3) * 100}%` }}
                />
              </div>

              {/* Clickable Step Tabs */}
              <div className="grid grid-cols-3 gap-2">
                {WIZARD_STEPS.map((s) => {
                  const Icon = s.icon;
                  const isActive = step === s.id;
                  const isCompleted = step > s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goToStep(s.id)}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all ${
                        isActive
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200'
                          : isCompleted
                            ? 'border-emerald-200 bg-white text-emerald-700 hover:border-emerald-400 dark:border-emerald-900 dark:bg-[#0B1915] dark:text-emerald-400'
                            : 'border-slate-200 bg-slate-50/70 text-slate-500 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0B1915] dark:text-slate-400'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span className="truncate">{s.short}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* STEP 1: ABOUT YOU */}
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Profile type
                  </label>
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 text-xs font-semibold dark:bg-[#081310]">
                    {[
                      ['SME', 'Small Business'],
                      ['Individual', 'Personal & Household']
                    ].map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => changeRole(val)}
                        className={`rounded-lg px-3 py-2 transition-all ${
                          form.role === val
                            ? 'bg-emerald-700 text-white shadow-sm dark:bg-emerald-600'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {L.name}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.business_name}
                    onChange={(e) => setField('business_name', e.target.value)}
                    placeholder={L.namePh}
                    className={inputCls}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Country &amp; Currency
                    </label>
                    <select
                      value={form.country}
                      onChange={(e) => changeCountry(e.target.value)}
                      className={inputCls}
                    >
                      {Object.entries(COUNTRY_PROFILES).map(([key, p]) => (
                        <option key={key} value={key}>
                          {p.label} ({p.currency})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {L.sector}
                    </label>
                    <select
                      value={form.sector}
                      onChange={(e) => setField('sector', e.target.value)}
                      className={inputCls}
                    >
                      {sectors.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <p className="rounded-xl bg-emerald-50 px-4 py-3 text-xs leading-relaxed text-emerald-900 ring-1 ring-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-200 dark:ring-emerald-800/60">
                  <strong>{profile.label} focus:</strong> {profile.contextHint}.
                </p>
              </div>
            )}

            {/* STEP 2: FINANCIALS */}
            {step === 2 && (
              <div className="space-y-5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Enter figures in <strong>{profile.currency}</strong>. We normalize automatically to
                  compare fairly across markets.
                </p>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    ['annual_revenue', L.revenue, 'yr'],
                    ['monthly_expenses', L.expenses, 'mo'],
                    ['existing_debt', L.debt, '']
                  ].map(([key, label, per]) => (
                    <div key={key}>
                      <label className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                        <span>{label}</span>
                        <span className="font-medium text-slate-400">
                          ≈ {formatUsd(localToUsd(form[key], form.country))} USD
                        </span>
                      </label>
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3 top-2.5 text-sm text-slate-400">
                          {profile.symbol.trim()}
                        </span>
                        <input
                          type="number"
                          min="0"
                          value={form[key]}
                          onChange={(e) => setField(key, Math.max(0, Number(e.target.value) || 0))}
                          className={`${inputCls} pl-9`}
                          aria-label={`${label}${per ? ' per ' + per : ''}`}
                        />
                      </div>
                    </div>
                  ))}

                  <div>
                    <label className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span>{L.history}</span>
                      <span className="font-medium text-slate-400">
                        {form.credit_history_years} yrs
                      </span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      step="0.5"
                      value={form.credit_history_years}
                      onChange={(e) =>
                        setField('credit_history_years', Math.max(0, Number(e.target.value) || 0))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>

                {/* Live Ratio Preview */}
                <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200/80 dark:bg-[#0B1915] dark:ring-slate-800">
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Est. operating margin
                    </div>
                    <div
                      className={`mt-0.5 text-base font-extrabold ${
                        financialPreview.marginPct >= 20
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {financialPreview.marginPct}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Debt-to-annual income
                    </div>
                    <div
                      className={`mt-0.5 text-base font-extrabold ${
                        financialPreview.debtRatioPct <= 40
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {financialPreview.debtRatioPct}%
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: ECO & WASTE HABITS */}
            {step === 3 && (
              <div className="space-y-5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Move the sliders to reflect how well you cut fuel, power, water, and material
                  waste (UN SDG 12).
                </p>

                <div className="space-y-4">
                  {[
                    ['renewable_energy_pct', L.energy, '%'],
                    ['waste_reduction_score', L.waste, '/100'],
                    ['water_efficiency_score', L.water, '/100']
                  ].map(([key, label, unit]) => (
                    <div
                      key={key}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#0B1915]"
                    >
                      <div className="mb-2 flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                        <span>{label}</span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          {form[key]}
                          {unit}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={form[key]}
                        onChange={(e) => setField(key, Number(e.target.value))}
                        className="w-full cursor-pointer"
                      />
                    </div>
                  ))}
                </div>

                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-[#0B1915]">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {L.offset}
                  </span>
                  <input
                    type="checkbox"
                    checked={form.carbon_offset_active}
                    onChange={(e) => setField('carbon_offset_active', e.target.checked)}
                    className="h-4 w-4 shrink-0 rounded border-slate-300 text-emerald-600"
                  />
                </label>
              </div>
            )}

            {errorMsg && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950/60 dark:text-red-300">
                {errorMsg}
              </p>
            )}
          </div>

          {/* Wizard Navigation Footer */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-5 dark:border-slate-800">
            <div>
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => goToStep(step - 1)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>
              ) : (
                <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                  Takes ~30 seconds
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {step < 3 && form.business_name.trim() && (
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100 disabled:opacity-60 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                >
                  {submitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Zap className="h-3.5 w-3.5" />
                  )}
                  <span>Score now</span>
                </button>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={() => goToStep(step + 1)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  <span>Next: {step === 1 ? 'Financials' : 'Eco Habits'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Calculating…</span>
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4" />
                      <span>Check my score</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </form>

        {/* RESULTS */}
        <div className="space-y-5 xl:col-span-6">
          {!result ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/75 p-8 text-center dark:border-slate-700 dark:bg-[#0D1E19]/75">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                <Award className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                Your results will appear here
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Complete the 3 quick steps (or click <strong>Score now</strong> with a sample
                profile) to unlock your <strong>Loan Readiness</strong> score,{' '}
                <strong>Eco-Savings</strong> score, What-If Upgrade Simulator, and matched green
                financing offers.
              </p>
            </div>
          ) : (
            <>
              {/* VERIFIED SCORE */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0D1E19] sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {result.business_name}
                      </h3>
                      <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white dark:bg-emerald-500 dark:text-slate-950">
                        Your verified score
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {result.user_type === 'Individual' ? 'Personal' : 'Small business'} •{' '}
                      {getCountryProfile(result.country).label} • {result.sector}
                      {resultSource === 'fallback' && ' • calculated offline'}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800">
                    {result.impact_tag}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4">
                  <ScoreGauge
                    score={result.financial_score}
                    label="Loan Readiness"
                    sublabel={result.financial_score >= 75 ? 'Strong' : 'Building'}
                    color="#0d9488"
                  />
                  <ScoreGauge
                    score={result.green_score}
                    label="Eco-Savings Score"
                    sublabel="Fuel, power & waste savings"
                    color="#10b981"
                  />
                </div>

                <div className="mt-4 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200/80 dark:bg-[#0B1915] dark:ring-slate-700/70">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Financing you may qualify for
                  </span>
                  <p className="mt-1 text-base font-extrabold text-emerald-900 dark:text-emerald-300">
                    {result.financing_tier}
                  </p>
                </div>

                {result.recommendations?.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Actionable SDG 12 Recommendations
                    </h4>
                    <ul className="mt-2 space-y-2">
                      {result.recommendations.map((rec, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-[#0B1915] dark:text-slate-200"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-5 flex flex-col gap-2 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row">
                  {!published ? (
                    <button
                      type="button"
                      onClick={publish}
                      disabled={publishing}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    >
                      {publishing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ShieldCheck className="h-4 w-4 text-emerald-300 dark:text-white" />
                      )}
                      <span>{publishing ? 'Publishing…' : 'List me in the Green Directory'}</span>
                    </button>
                  ) : (
                    <div className="flex flex-1 flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900 ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-200 dark:ring-emerald-800">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />{' '}
                        Listed in the Green Directory
                      </span>
                      <button
                        type="button"
                        onClick={onJumpToDirectory}
                        className="inline-flex items-center gap-1 font-bold text-emerald-700 underline dark:text-emerald-300"
                      >
                        View <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => openReport(result, assessedInputs)}
                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Printer className="h-4 w-4" /> Green Credit Summary
                  </button>
                </div>
                <p className="mt-2 text-[11px] text-slate-400 dark:text-slate-500">
                  Saved automatically to My Progress on this device.
                </p>
              </div>

              {/* WHAT-IF (PREVIEW ONLY) */}
              <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm dark:border-emerald-900/60 dark:bg-[#0D1E19] sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Sliders className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      What if you improved?
                    </h4>
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 dark:ring-1 dark:ring-amber-800">
                      Preview only • not saved
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Simulates live scoring impact — check upgrades below to preview tier jumps &amp;
                    monthly savings. Your verified score only updates if you click Apply.
                  </p>
                </div>

                <div className="mt-3 space-y-2">
                  {WHAT_IF_ACTIONS.map((a) => {
                    const checked = selectedBoosters.includes(a.id);
                    const disabled = a.id === 'offset' && assessedInputs?.carbon_offset_active;
                    return (
                      <label
                        key={a.id}
                        className={`flex items-start gap-3 rounded-xl border p-3 transition-all ${
                          disabled
                            ? 'cursor-not-allowed border-slate-100 bg-slate-50 opacity-55 dark:border-slate-800 dark:bg-slate-900/40'
                            : checked
                              ? 'cursor-pointer border-emerald-500 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/60'
                              : 'cursor-pointer border-slate-200 hover:border-emerald-300 dark:border-slate-700 dark:bg-[#0B1915] dark:hover:border-emerald-600'
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={disabled}
                          checked={checked}
                          onChange={() => toggleBooster(a.id)}
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600"
                        />
                        <div className="text-xs">
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            {a.title} {disabled && '(already active)'}
                          </p>
                          <p className="text-slate-500 dark:text-slate-400">{a.detail}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {simulation && (
                  <div className="mt-4 rounded-xl bg-[#0B1F1A] p-4 text-white shadow-md ring-1 ring-emerald-500/30">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
                        <Eye className="h-4 w-4" /> Simulated Preview (Unsaved)
                      </div>
                      <button
                        type="button"
                        onClick={applyAndRescore}
                        disabled={submitting}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-300 disabled:opacity-60"
                      >
                        <RefreshCw className="h-3.5 w-3.5" /> Apply upgrades &amp; re-score live
                      </button>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3 text-center">
                      <div className="rounded-lg bg-white/10 p-3">
                        <div className="text-2xl font-extrabold text-white">
                          {simulation.projected.financial_score}
                          <span className="ml-1.5 text-xs font-bold text-emerald-300">
                            {simulation.finDelta >= 0 ? '+' : ''}
                            {simulation.finDelta}
                          </span>
                        </div>
                        <div className="text-[11px] text-emerald-100/80">Loan Readiness</div>
                      </div>
                      <div className="rounded-lg bg-white/10 p-3">
                        <div className="text-2xl font-extrabold text-white">
                          {simulation.projected.green_score}
                          <span className="ml-1.5 text-xs font-bold text-emerald-300">
                            {simulation.greenDelta >= 0 ? '+' : ''}
                            {simulation.greenDelta}
                          </span>
                        </div>
                        <div className="text-[11px] text-emerald-100/80">Eco-Savings Score</div>
                      </div>
                    </div>
                    <div className="mt-3 rounded-lg bg-white/10 p-3 text-center text-sm font-bold text-emerald-100">
                      {simulation.tierChanged ? `${tierShort(result.financing_tier)} → ` : ''}
                      {simulation.projected.financing_tier}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-emerald-100">
                      <TrendingUp className="h-4 w-4 text-emerald-300" />
                      <span>
                        Est. savings ≈{' '}
                        <strong className="text-white">
                          {formatLocalFromUsd(simulation.impact.monthlySavingsUsd, result.country)}
                        </strong>
                        /month •{' '}
                        <strong className="text-white">
                          {simulation.impact.monthlyCo2Kg.toLocaleString()} kg
                        </strong>{' '}
                        CO₂ avoided/month
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Matched Green Financing & Upgrade Offers */}
              <MatchedOffers result={result} assessedInputs={assessedInputs} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
