import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  Sun,
  Recycle,
  Landmark,
  CheckCircle2,
  X,
  ArrowRight,
  Calculator,
  TrendingUp
} from 'lucide-react';
import { formatLocalFromUsd, formatUsd, getCountryProfile } from '../utils/localization';
import { tierShort } from '../utils/scoringMirror';
import { loadInterestedOffers, saveInterestedOffer } from '../utils/storage';

function getBaseApr(tier = '') {
  const short = tierShort(tier);
  if (short === 'Tier 1') return 3.5;
  if (short === 'Tier 2') return 6.0;
  if (short === 'Tier 3') return 8.5;
  return 11.5;
}

function buildOffers(userType, tier) {
  const apr = getBaseApr(tier);
  const isIndividual = userType === 'Individual';

  if (isIndividual) {
    return [
      {
        id: 'home-solar-payg',
        title: 'Home Solar-Lite Pay-As-You-Go',
        partner: 'CleanGrid Micro-Finance (Sample Partner)',
        tag: 'Cut generator fuel',
        icon: Sun,
        accent: 'border-t-emerald-500',
        apr,
        maxUsd: 2500,
        defaultLoanUsd: 900,
        defaultMonths: 18,
        savingsFactor: 0.085,
        summary: 'Finance an inverter + lithium battery pack with flexible monthly repayments.'
      },
      {
        id: 'eco-personal-loan',
        title: 'Eco-Saver Low-Interest Personal Loan',
        partner: 'GreenBridge Digital Credit Pool',
        tag: 'Lower interest rate',
        icon: Landmark,
        accent: 'border-t-amber-500',
        apr: Number((apr + 1.0).toFixed(1)),
        maxUsd: 5000,
        defaultLoanUsd: 1500,
        defaultMonths: 24,
        savingsFactor: 0.055,
        summary: 'Rewards verified digital payment history and low-waste household habits.'
      },
      {
        id: 'clean-appliance-credit',
        title: 'Clean Appliance & Commute Credit',
        partner: 'Urban Eco-Upgrade Facility',
        tag: 'Energy-efficient gear',
        icon: Recycle,
        accent: 'border-t-teal-500',
        apr: Number((apr + 0.5).toFixed(1)),
        maxUsd: 1800,
        defaultLoanUsd: 600,
        defaultMonths: 12,
        savingsFactor: 0.075,
        summary: 'Spread the cost of inverter fridges, induction cookers, or e-mobility.'
      }
    ];
  }

  return [
    {
      id: 'sme-solar-asset',
      title: 'Solar & Inverter Asset Financing',
      partner: 'GreenBridge Clean-Energy Facility',
      tag: 'Top match for fuel cuts',
      icon: Sun,
      accent: 'border-t-emerald-500',
      apr,
      maxUsd: 25000,
      defaultLoanUsd: 8000,
      defaultMonths: 24,
      savingsFactor: 0.068,
      summary: 'Replace diesel generators with solar-hybrid power; repayments track fuel savings.'
    },
    {
      id: 'sme-zero-waste-loan',
      title: 'Zero-Waste Working Capital Micro-Loan',
      partner: 'Concessionary SME Impact Desk',
      tag: 'Cut spoilage & packaging',
      icon: Recycle,
      accent: 'border-t-teal-500',
      apr: Number((apr + 1.0).toFixed(1)),
      maxUsd: 15000,
      defaultLoanUsd: 5000,
      defaultMonths: 18,
      savingsFactor: 0.062,
      summary: 'Fund cold-storage, bulk eco-packaging, or smart inventory tools to stop stock loss.'
    },
    {
      id: 'sme-green-grant-match',
      title: 'Green Equipment Co-Grant Match (25% Rebate)',
      partner: 'SDG 12 Transition Fund (Sample)',
      tag: 'Blended finance',
      icon: Landmark,
      accent: 'border-t-amber-500',
      apr: Number(Math.max(2.0, apr - 1.0).toFixed(1)),
      maxUsd: 12000,
      defaultLoanUsd: 4000,
      defaultMonths: 24,
      savingsFactor: 0.072,
      summary: 'Blended credit + partial grant unlocked once you verify waste/fuel reductions.'
    }
  ];
}

export default function MatchedOffers({ result, assessedInputs }) {
  const offers = useMemo(
    () => buildOffers(result?.user_type, result?.financing_tier),
    [result?.user_type, result?.financing_tier]
  );

  const [selectedOfferId, setSelectedOfferId] = useState(offers[0].id);
  const selectedOffer = offers.find((o) => o.id === selectedOfferId) || offers[0];

  const [loanUsd, setLoanUsd] = useState(selectedOffer.defaultLoanUsd);
  const [months, setMonths] = useState(selectedOffer.defaultMonths);
  const [interested, setInterested] = useState(() => loadInterestedOffers());
  const [modalOffer, setModalOffer] = useState(null);
  const [contactNote, setContactNote] = useState('');
  const [modalSaved, setModalSaved] = useState(false);

  const handleSelectOffer = (offer) => {
    setSelectedOfferId(offer.id);
    setLoanUsd(offer.defaultLoanUsd);
    setMonths(offer.defaultMonths);
  };

  const country = result?.country || 'Nigeria';
  const prof = getCountryProfile(country);

  // Monthly amortized repayment vs. conservative monthly fuel/waste savings
  const calc = useMemo(() => {
    const r = selectedOffer.apr / 100 / 12;
    const n = Math.max(6, months);
    const monthlyRepaymentUsd =
      r > 0 ? (loanUsd * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1) : loanUsd / n;

    const baseExp = Math.max(300, Number(assessedInputs?.monthly_expenses) || 1500);
    // Conservative savings anchored to both business monthly expenses and upgrade size
    const estMonthlySavingsUsd = Math.round(
      Math.min(baseExp * 0.35, loanUsd * selectedOffer.savingsFactor)
    );
    const netCashflowUsd = Math.round(estMonthlySavingsUsd - monthlyRepaymentUsd);

    return {
      monthlyRepaymentUsd: Math.round(monthlyRepaymentUsd),
      estMonthlySavingsUsd,
      netCashflowUsd
    };
  }, [loanUsd, months, selectedOffer, assessedInputs]);

  const isOfferSaved = (offerId) =>
    interested.some((item) => item.key === `${result.id}:${offerId}`);

  const handleConfirmInterest = (e) => {
    e.preventDefault();
    if (!modalOffer) return;
    const record = {
      key: `${result.id}:${modalOffer.id}`,
      offerTitle: modalOffer.title,
      businessName: result.business_name,
      country,
      loanUsd,
      months,
      note: contactNote.trim(),
      savedAt: new Date().toISOString()
    };
    setInterested(saveInterestedOffer(record));
    setModalSaved(true);
  };

  return (
    <section className="animate-fade-up rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm transition-all dark:border-emerald-500/20 dark:bg-[#0D201B] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Matched Green Financing &amp; Upgrade Offers
            </h4>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800">
              Indicative Sample Terms
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Tailored for <strong>{result.user_type === 'Individual' ? 'Personal & Household' : 'Small Business'}</strong> ({tierShort(result.financing_tier)}). Select any offer below to check if it pays for itself.
          </p>
        </div>
      </div>

      {/* 3 Matched Offer Cards */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {offers.map((offer) => {
          const Icon = offer.icon;
          const active = selectedOffer.id === offer.id;
          const saved = isOfferSaved(offer.id);
          return (
            <div
              key={offer.id}
              onClick={() => handleSelectOffer(offer)}
              className={`group flex cursor-pointer flex-col justify-between rounded-2xl border border-t-4 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${offer.accent} ${
                active
                  ? 'border-emerald-500 bg-emerald-50/60 shadow-sm dark:border-emerald-500/80 dark:bg-emerald-950/50'
                  : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-[#091814]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900 dark:bg-amber-950/80 dark:text-amber-300">
                    {offer.apr}% APR
                  </span>
                </div>
                <h5 className="mt-2.5 text-xs font-bold leading-snug text-slate-900 dark:text-white">
                  {offer.title}
                </h5>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {offer.summary}
                </p>
              </div>

              <div className="mt-3 border-t border-slate-200/70 pt-2.5 dark:border-slate-800">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400">Up to</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {formatLocalFromUsd(offer.maxUsd, country)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectOffer(offer);
                    setModalOffer(offer);
                    setModalSaved(saved);
                    setContactNote('');
                  }}
                  className={`mt-2 flex w-full items-center justify-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                    saved
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-[#0B1F1A] text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                  }`}
                >
                  {saved ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Interest Logged
                    </>
                  ) : (
                    <>
                      Express Interest <ArrowRight className="h-3 w-3" />
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive "Does This Loan Pay For Itself?" Calculator */}
      <div className="mt-4 rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 p-4 dark:border-emerald-800/50 dark:from-[#091A16] dark:via-[#0B1E19] dark:to-[#0A2220]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              Preview Loan vs. Savings: {selectedOffer.title}
            </span>
          </div>
          <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
            {selectedOffer.apr}% indicative rate • {prof.currency}
          </span>
        </div>

        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              <span>Upgrade / Loan Amount</span>
              <span className="text-emerald-700 dark:text-emerald-400">
                {formatLocalFromUsd(loanUsd, country)} ({formatUsd(loanUsd)})
              </span>
            </div>
            <input
              type="range"
              min={Math.round(selectedOffer.maxUsd * 0.1)}
              max={selectedOffer.maxUsd}
              step={Math.max(100, Math.round(selectedOffer.maxUsd * 0.05))}
              value={loanUsd}
              onChange={(e) => setLoanUsd(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              <span>Repayment Period</span>
              <span className="text-emerald-700 dark:text-emerald-400">{months} months</span>
            </div>
            <input
              type="range"
              min="6"
              max="36"
              step="6"
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2.5 text-center sm:grid-cols-3">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/80 dark:bg-[#0D201B] dark:ring-slate-800">
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              {formatLocalFromUsd(calc.monthlyRepaymentUsd, country)}
              <span className="text-[10px] font-medium text-slate-400">/mo</span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Est. Monthly Repayment
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50 p-3 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:ring-emerald-800/70">
            <div className="text-sm font-extrabold text-emerald-800 dark:text-emerald-300">
              {formatLocalFromUsd(calc.estMonthlySavingsUsd, country)}
              <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                /mo
              </span>
            </div>
            <div className="text-[11px] text-emerald-900 dark:text-emerald-200">
              Est. Fuel &amp; Waste Saved
            </div>
          </div>

          <div
            className={`rounded-xl p-3 ring-1 ${
              calc.netCashflowUsd >= 0
                ? 'bg-[#0B1F1A] text-white ring-emerald-500/40'
                : 'bg-amber-50 text-amber-950 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-800'
            }`}
          >
            <div className="flex items-center justify-center gap-1 text-sm font-extrabold">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
              <span>
                {calc.netCashflowUsd >= 0 ? '+' : '−'}
                {formatLocalFromUsd(Math.abs(calc.netCashflowUsd), country)}/mo
              </span>
            </div>
            <div className="text-[11px] opacity-85">
              {calc.netCashflowUsd >= 0 ? 'Pays for itself + extra cash' : 'Net monthly out-of-pocket'}
            </div>
          </div>
        </div>
      </div>

      {/* Express Interest Modal */}
      {modalOffer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          onClick={() => setModalOffer(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-emerald-900/60 dark:bg-[#0D201B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Green Facility Pre-Match
                </span>
                <h4 className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
                  {modalOffer.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">{modalOffer.partner}</p>
              </div>
              <button
                type="button"
                onClick={() => setModalOffer(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!modalSaved ? (
              <form onSubmit={handleConfirmInterest} className="mt-4 space-y-3 text-xs">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#091814]">
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500 dark:text-slate-400">Applicant</span>
                    <strong className="text-slate-900 dark:text-white">{result.business_name}</strong>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500 dark:text-slate-400">Scores attached</span>
                    <strong className="text-emerald-700 dark:text-emerald-400">
                      Loan {result.financial_score} • Eco {result.green_score}
                    </strong>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500 dark:text-slate-400">Requested facility</span>
                    <strong className="text-slate-900 dark:text-white">
                      {formatLocalFromUsd(loanUsd, country)} ({months} mos @ {modalOffer.apr}%)
                    </strong>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                    What upgrade will this fund? (optional)
                  </label>
                  <input
                    type="text"
                    value={contactNote}
                    onChange={(e) => setContactNote(e.target.value)}
                    placeholder="e.g. 5kVA solar inverter to cut diesel costs"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#091814] dark:text-slate-100"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  Confirm Pre-Match Interest
                </button>
                <p className="text-center text-[11px] text-slate-400">
                  Demo mode: saves your interest locally without submitting a real loan application.
                </p>
              </form>
            ) : (
              <div className="mt-4 space-y-3 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Pre-Match Interest Logged!
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  In production, your verified GreenBridge score ({result.financial_score}/100 Loan,{' '}
                  {result.green_score}/100 Eco) would be shared directly with {modalOffer.partner} to
                  fast-track approval.
                </p>
                <button
                  type="button"
                  onClick={() => setModalOffer(null)}
                  className="w-full rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white dark:bg-emerald-600"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
