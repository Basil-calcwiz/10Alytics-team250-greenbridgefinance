import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Loader2,
  TrendingUp,
  RefreshCw,
  Printer,
  Eye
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

const LABELS = {
  SME: {
    name: 'Business name',
    namePh: 'e.g. Ilorin Sunrise Agro-Bakery',
    sector: 'Type of business',
    revenue: 'Yearly sales',
    expenses: 'Monthly running costs',
    debt: 'Existing loans & debts',
    history: 'Years with a bank or mobile-money account',
    energy: 'Share of power from solar / renewables',
    waste: 'How well you cut waste & spoilage',
    water: 'Water & materials saving',
    offset: 'We recycle or run a tree-planting / carbon-offset programme'
  },
  Individual: {
    name: 'Your name',
    namePh: 'e.g. Adebayo Clean Home',
    sector: 'Your situation',
    revenue: 'Yearly income',
    expenses: 'Monthly spending',
    debt: 'Existing loans & debts',
    history: 'Years with a bank or mobile-money account',
    energy: 'Share of home power from solar / inverter',
    waste: 'How well you cut food & household waste',
    water: 'Water saving at home',
    offset: 'I recycle or take part in a tree-planting / offset programme'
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
    title: 'Pay down or restructure debt (−35% existing debt)',
    detail: 'A lower debt-to-income ratio raises your Loan Readiness',
    apply: (i) => ({ ...i, existing_debt: Math.max(0, Math.round(Number(i.existing_debt) * 0.65)) })
  },
  {
    id: 'offset',
    title: 'Join a recycling / carbon-offset programme',
    detail: 'A simple way to unlock better green-credit terms',
    apply: (i) => ({ ...i, carbon_offset_active: true })
  }
];

/* ─── Step indicator ─── */
function StepBar({ step }) {
  const steps = [
    { n: 1, label: 'About you' },
    { n: 2, label: 'Financials' },
    { n: 3, label: 'Green habits' }
  ];
  return (
    <div className="mb-8 flex items-center gap-0">
      {steps.map((s, i) => {
        const done = step > s.n;
        const active = step === s.n;
        return (
          <React.Fragment key={s.n}>
            <div className="flex min-w-0 flex-col items-center gap-1.5">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                  done || active
                    ? 'bg-[#3ecfbe] text-[#141514]'
                    : 'bg-[#2A2B2A] text-neutral-400'
                }`}
              >
                {done ? <CheckCircle2 className="h-4 w-4" /> : s.n}
              </div>
              <span
                className={`font-cta text-[11px] font-medium tracking-wide ${
                  active ? 'text-[#3ecfbe]' : done ? 'text-[#3ecfbe]/70' : 'text-neutral-500'
                }`}
              >
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`mx-3 mb-5 h-px flex-1 ${
                  step > s.n ? 'bg-[#3ecfbe]/40' : 'bg-[#2A2B2A]'
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* ─── Shared field wrapper ─── */
function Field({ label, hint, children }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label className="nb-field-label">{label}</label>
        {hint && <span className="text-[11px] text-neutral-500">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export default function AssessScreen({ prefill, onAssessed, onPublished, onJumpToDirectory }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(() => formFromPayload(DEMO_PERSONAS[0].payload));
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
    setStep(1);
    setResult(prefill.assessment);
    setAssessedInputs(prefill.inputs);
    setResultSource('live');
    setSelectedBoosters([]);
    setPublished(Boolean(prefill.assessment?.is_published));
  }, [prefill?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  const setField = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const changeRole = (role) => {
    setForm((p) => ({ ...p, role, sector: role === 'SME' ? SECTORS[0] : PERSONAL_SECTORS[0] }));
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

  const runAssessment = async (payload) => {
    if (!payload.business_name) {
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

  const handleSubmit = async () => {
    await runAssessment(buildPayload(form));
  };

  const toggleBooster = (id) =>
    setSelectedBoosters((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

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

  /* ─── STEP 1: About You ─── */
  const renderStep1 = () => (
    <div className="space-y-6">
      {/* Role toggle */}
      <div>
        <p className="nb-section-label mb-2.5">Who are you?</p>
        <div className="inline-flex rounded-lg border border-[#2A2B2A] bg-[#141514] p-1">
          {[['SME', 'Small Business'], ['Individual', 'Personal / Household']].map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => changeRole(val)}
              className={`font-cta rounded-md px-4 py-1.5 text-sm font-medium ${
                form.role === val
                  ? 'bg-[#3ecfbe] text-[#141514]'
                  : 'text-neutral-400 hover:text-neutral-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <Field label={L.name}>
        <input
          type="text"
          required
          value={form.business_name}
          onChange={(e) => setField('business_name', e.target.value)}
          placeholder={L.namePh}
          className="nb-input"
        />
      </Field>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Country">
          <select
            value={form.country}
            onChange={(e) => changeCountry(e.target.value)}
            className="nb-select"
          >
            {Object.entries(COUNTRY_PROFILES).map(([key, p]) => (
              <option key={key} value={key}>
                {p.label} ({p.currency})
              </option>
            ))}
          </select>
        </Field>

        <Field label={L.sector}>
          <select
            value={form.sector}
            onChange={(e) => setField('sector', e.target.value)}
            className="nb-select"
          >
            {sectors.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </Field>
      </div>

      {/* Country context hint */}
      <p className="rounded-xl border border-[#2A2B2A] bg-[#171817] px-4 py-3 text-sm text-neutral-400">
        <strong className="font-semibold text-neutral-200">{profile.label}:</strong> {profile.contextHint}.
      </p>

      {/* Load example link */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="text-xs text-neutral-500">Load an example:</span>
        {DEMO_PERSONAS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => { setForm(formFromPayload(p.payload)); setErrorMsg(''); }}
            className="rounded-lg border border-[#2A2B2A] bg-[#171817] px-3 py-1 text-xs font-medium text-neutral-400 hover:border-[#3ecfbe]/40 hover:text-[#3ecfbe]"
          >
            {p.title}
          </button>
        ))}
      </div>
    </div>
  );

  /* ─── STEP 2: Financials ─── */
  const renderStep2 = () => (
    <div className="space-y-6">
      <p className="nb-section-label">
        Enter amounts in <strong className="text-neutral-300">{profile.currency}</strong> — we convert them automatically.
      </p>

      {[
        ['annual_revenue', L.revenue, 'yr'],
        ['monthly_expenses', L.expenses, 'mo'],
        ['existing_debt', L.debt, '']
      ].map(([key, label, per]) => (
        <Field
          key={key}
          label={label}
          hint={`≈ ${formatUsd(localToUsd(form[key], form.country))} USD`}
        >
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-neutral-500">
              {profile.symbol.trim()}
            </span>
            <input
              type="number"
              min="0"
              value={form[key]}
              onChange={(e) => setField(key, Math.max(0, Number(e.target.value) || 0))}
              className="nb-input pl-9"
              aria-label={`${label}${per ? ' per ' + per : ''}`}
            />
          </div>
        </Field>
      ))}

      <Field label={L.history} hint={`${form.credit_history_years} yr${form.credit_history_years !== 1 ? 's' : ''}`}>
        <input
          type="number"
          min="0"
          max="30"
          step="0.5"
          value={form.credit_history_years}
          onChange={(e) => setField('credit_history_years', Math.max(0, Number(e.target.value) || 0))}
          className="nb-input"
        />
      </Field>
    </div>
  );

  /* ─── STEP 3: Green Habits ─── */
  const renderStep3 = () => (
    <div className="space-y-7">
      {[
        ['renewable_energy_pct', L.energy, '%', 'Higher = more sustainable power source'],
        ['waste_reduction_score', L.waste, '/100', 'Score your efforts to reduce waste'],
        ['water_efficiency_score', L.water, '/100', 'Score your water-saving practices']
      ].map(([key, label, unit, desc]) => (
        <div key={key} className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <label className="nb-field-label">{label}</label>
            <span className="font-cta text-lg font-bold text-[#3ecfbe] tabular-nums">
              {form[key]}<span className="ml-0.5 text-sm font-medium text-neutral-500">{unit}</span>
            </span>
          </div>
          <p className="text-xs text-neutral-500">{desc}</p>
          <div className="relative">
            <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#2A2B2A]" />
            <div
              className="pointer-events-none absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#3ecfbe]"
              style={{ width: `${form[key]}%` }}
            />
            <input
              type="range"
              min="0"
              max="100"
              value={form[key]}
              onChange={(e) => setField(key, Number(e.target.value))}
              className="relative z-10 h-5 w-full cursor-pointer opacity-0"
              aria-label={label}
            />
          </div>
          <div className="flex justify-between text-[10px] font-medium text-neutral-600">
            <span>0</span><span>50</span><span>100</span>
          </div>
        </div>
      ))}

      {/* Carbon offset checkbox */}
      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#2A2B2A] bg-[#171817] px-4 py-3.5 hover:border-[#3ecfbe]/30">
        <input
          type="checkbox"
          checked={form.carbon_offset_active}
          onChange={(e) => setField('carbon_offset_active', e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#2A2B2A] accent-[#3ecfbe]"
        />
        <span className="text-sm font-medium text-neutral-200">
          {L.offset}
        </span>
      </label>

      {errorMsg && (
        <p className="rounded-lg border border-red-800/40 bg-red-950/40 px-4 py-2.5 text-sm font-medium text-red-300">
          {errorMsg}
        </p>
      )}
    </div>
  );

  /* ─── RESULTS PANEL ─── */
  const renderResults = () => {
    if (!result) return null;
    const tier = result.financing_tier || '';

    return (
      <div className="mt-10 space-y-6">
        {/* Divider */}
        <div className="flex items-center gap-4">
          <div className="h-px flex-1 bg-[#2A2B2A]" />
          <span className="font-cta text-xs font-semibold uppercase tracking-widest text-[#3ecfbe]">
            Your Results
          </span>
          <div className="h-px flex-1 bg-[#2A2B2A]" />
        </div>

        {/* Score cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5 text-center">
            <div className="font-cta text-3xl font-bold text-neutral-100 tabular-nums">
              {result.financial_score}
            </div>
            <div className="mt-1 text-xs font-medium uppercase tracking-wider text-neutral-500">
              Loan Readiness
            </div>
          </div>
          <div className="rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5 text-center">
            <div className="font-cta text-3xl font-bold text-[#3ecfbe] tabular-nums">
              {result.green_score}
            </div>
            <div className="mt-1 text-xs font-medium uppercase tracking-wider text-neutral-500">
              Eco-Savings Score
            </div>
          </div>
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5 text-center">
            <div className="font-cta text-lg font-bold leading-tight text-neutral-100">{tier}</div>
            <div className="mt-1 text-xs font-medium uppercase tracking-wider text-neutral-500">
              Financing Tier
            </div>
          </div>
        </div>

        {/* Gauge */}
        <div className="flex flex-col items-center gap-4 rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5">
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
            <ScoreGauge
              score={result.financial_score}
              label="Loan Readiness"
              sublabel="Financial & credit profile"
              color="#737373"
            />
            <ScoreGauge
              score={result.green_score}
              label="Eco-Savings Score"
              sublabel="Energy, waste & water"
              color="#3ecfbe"
            />
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {resultSource === 'fallback' && (
              <span className="rounded-full border border-[#2A2B2A] bg-[#171817] px-3 py-1 text-xs font-medium text-neutral-400">
                Offline estimate
              </span>
            )}
            {result.recommendations?.map((r, i) => (
              <span
                key={i}
                className="rounded-full border border-[#2A2B2A] bg-[#171817] px-3 py-1 text-xs font-medium text-neutral-300"
              >
                {r}
              </span>
            ))}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {!published ? (
            <button
              type="button"
              onClick={publish}
              disabled={publishing}
              className="nb-btn-primary font-cta"
            >
              {publishing ? <Loader2 className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
              {publishing ? 'Publishing…' : 'Publish to Green Directory'}
            </button>
          ) : (
            <span className="font-cta inline-flex items-center gap-2 rounded-lg border border-[#3ecfbe]/30 bg-[#3ecfbe]/10 px-4 py-2.5 text-sm font-medium text-[#3ecfbe]">
              <CheckCircle2 className="h-4 w-4" /> Published to Directory
            </span>
          )}
          {result?.id && (
            <button
              type="button"
              onClick={() => openReport(result.id)}
              className="nb-btn-secondary"
            >
              <Printer className="h-4 w-4" /> Print Report
            </button>
          )}
          <button
            type="button"
            onClick={() => { setResult(null); setStep(1); setSelectedBoosters([]); }}
            className="nb-btn-secondary"
          >
            <RefreshCw className="h-4 w-4" /> Start over
          </button>
        </div>

        {/* What-if boosters */}
        <div className="space-y-4 rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5">
          <div>
            <h3 className="font-cta text-sm font-semibold text-neutral-100">What if I improved?</h3>
            <p className="mt-0.5 text-xs text-neutral-400">
              Tick upgrades below to preview your improved score instantly.
            </p>
          </div>
          <div className="space-y-2">
            {WHAT_IF_ACTIONS.map((a) => {
              const disabled = a.id === 'offset' && form.carbon_offset_active;
              const checked = selectedBoosters.includes(a.id);
              return (
                <label
                  key={a.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 ${
                    disabled
                      ? 'cursor-not-allowed border-[#2A2B2A] bg-[#171817] opacity-50'
                      : checked
                      ? 'border-[#3ecfbe] bg-[#3ecfbe]/5'
                      : 'border-[#2A2B2A] bg-[#171817] hover:border-[#3A3B3A]'
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={disabled}
                    checked={checked}
                    onChange={() => toggleBooster(a.id)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#2A2B2A] accent-[#3ecfbe]"
                  />
                  <div className="text-xs">
                    <p className="font-semibold text-neutral-200">
                      {a.title} {disabled && '(already active)'}
                    </p>
                    <p className="mt-0.5 text-neutral-500">{a.detail}</p>
                  </div>
                </label>
              );
            })}
          </div>

          {simulation && (
            <div className="mt-2 rounded-xl border border-[#3ecfbe]/20 bg-[#171817] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="font-cta flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3ecfbe]">
                  <Eye className="h-4 w-4" /> Simulated Preview (Unsaved)
                </div>
                <button
                  type="button"
                  onClick={applyAndRescore}
                  disabled={submitting}
                  className="font-cta inline-flex items-center gap-1.5 rounded-lg bg-[#3ecfbe] px-3 py-1.5 text-xs font-semibold text-[#141514] hover:bg-[#35b8a9] disabled:opacity-60"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Apply &amp; re-score
                </button>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-center">
                <div className="rounded-lg border border-[#2A2B2A] bg-[#1C1D1C] p-3">
                  <div className="font-cta text-2xl font-bold text-neutral-100 tabular-nums">
                    {simulation.projected.financial_score}
                    <span className="ml-1.5 text-xs font-semibold text-neutral-400">
                      {simulation.finDelta >= 0 ? '+' : ''}{simulation.finDelta}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-neutral-500">Loan Readiness</div>
                </div>
                <div className="rounded-lg border border-[#2A2B2A] bg-[#1C1D1C] p-3">
                  <div className="font-cta text-2xl font-bold text-[#3ecfbe] tabular-nums">
                    {simulation.projected.green_score}
                    <span className="ml-1.5 text-xs font-semibold text-[#3ecfbe]/60">
                      {simulation.greenDelta >= 0 ? '+' : ''}{simulation.greenDelta}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-neutral-500">Eco-Savings Score</div>
                </div>
              </div>
              <div className="font-cta mt-3 rounded-lg border border-[#2A2B2A] bg-[#1C1D1C] p-3 text-center text-sm font-semibold text-neutral-100">
                {simulation.tierChanged ? `${tierShort(result.financing_tier)} → ` : ''}
                {simulation.projected.financing_tier}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-neutral-400">
                <TrendingUp className="h-4 w-4 text-[#3ecfbe]" />
                <span>
                  Est. savings ≈{' '}
                  <strong className="text-[#3ecfbe]">
                    {formatLocalFromUsd(simulation.impact.monthlySavingsUsd, result.country)}
                  </strong>
                  /month •{' '}
                  <strong className="text-neutral-200">
                    {simulation.impact.monthlyCo2Kg.toLocaleString()} kg
                  </strong>{' '}
                  CO₂ avoided/month
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Matched Offers */}
        <MatchedOffers result={result} assessedInputs={assessedInputs} />
      </div>
    );
  };

  /* ─── MAIN RENDER ─── */
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Section intro subheading (Agrave Pro) */}
      <div className="text-left md:text-center">
        <h2 className="font-cta text-xl font-bold text-neutral-100">
          {step === 1
            ? 'Tell us about yourself'
            : step === 2
            ? 'Your financial snapshot'
            : 'Everyday green habits'}
        </h2>
        <p className="font-cta mt-1 text-sm text-neutral-400">
          {step === 1
            ? 'Start with basic details so we can tailor your score and local currency.'
            : step === 2
            ? 'Share your revenue, expenses, and credit history to gauge loan readiness.'
            : 'Rate your energy, waste, and water practices to calculate eco-savings.'}
        </p>
      </div>

      {/* Wizard card */}
      <div className="nb-card p-6">
        <StepBar step={step} />

        <div>
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </div>

        {/* Navigation */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#2A2B2A] pt-6">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="nb-btn-secondary"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => {
                if (step === 1 && !form.business_name.trim()) {
                  setErrorMsg('Please enter a name to continue.');
                  return;
                }
                setErrorMsg('');
                setStep((s) => s + 1);
              }}
              className="nb-btn-primary font-cta ml-auto"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="nb-btn-primary font-cta ml-auto"
            >
              {submitting ? (
                <><Loader2 className="h-4 w-4" /> Scoring…</>
              ) : (
                <>Get My Score <ArrowRight className="h-4 w-4" /></>
              )}
            </button>
          )}
        </div>

        {/* Step 1 inline error */}
        {errorMsg && step !== 3 && (
          <p className="mt-3 rounded-lg border border-red-800/40 bg-red-950/40 px-4 py-2.5 text-sm font-medium text-red-300">
            {errorMsg}
          </p>
        )}
      </div>

      {/* Results — appears below the wizard card */}
      {renderResults()}
    </div>
  );
}
