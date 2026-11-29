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

  const calc = useMemo(() => {
    const r = selectedOffer.apr / 100 / 12;
    const n = Math.max(6, months);
    const monthlyRepaymentUsd =
      r > 0 ? (loanUsd * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1) : loanUsd / n;

    const baseExp = Math.max(300, Number(assessedInputs?.monthly_expenses) || 1500);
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
    <section className="rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#3ecfbe]" />
            <h4 className="font-cta text-sm font-semibold text-neutral-100">
              Matched Green Financing &amp; Upgrade Offers
            </h4>
            <span className="rounded-full border border-[#2A2B2A] bg-[#171817] px-2.5 py-0.5 text-[10px] font-medium text-neutral-400">
              Indicative Sample Terms
            </span>
          </div>
          <p className="mt-1 text-xs text-neutral-400">
            Tailored for <strong className="font-semibold text-neutral-200">{result.user_type === 'Individual' ? 'Personal & Household' : 'Small Business'}</strong> ({tierShort(result.financing_tier)}). Select any offer below to check if it pays for itself.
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
              className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 ${
                active
                  ? 'border-[#3ecfbe] bg-[#171817]'
                  : 'border-[#2A2B2A] bg-[#171817] hover:border-[#3A3B3A]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A2B2A] bg-[#1C1D1C] text-[#3ecfbe]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="rounded-full border border-[#2A2B2A] bg-[#1C1D1C] px-2 py-0.5 text-[10px] font-medium text-neutral-300">
                    {offer.apr}% APR
                  </span>
                </div>
                <h5 className="font-cta mt-3 text-xs font-semibold leading-snug text-neutral-100">
                  {offer.title}
                </h5>
                <p className="mt-1 text-[11px] leading-relaxed text-neutral-400">
                  {offer.summary}
                </p>
              </div>

              <div className="mt-4 border-t border-[#2A2B2A] pt-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-neutral-500">Up to</span>
                  <span className="font-semibold text-neutral-200">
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
                  className={`font-cta mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-[11px] font-semibold ${
                    saved
                      ? 'border border-[#2A2B2A] bg-[#1C1D1C] text-neutral-300'
                      : 'bg-[#3ecfbe] text-[#141514] hover:bg-[#35b8a9]'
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

      {/* Interactive Calculator */}
      <div className="mt-5 rounded-xl border border-[#2A2B2A] bg-[#171817] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-[#3ecfbe]" />
            <span className="font-cta text-xs font-semibold text-neutral-100">
              Preview Loan vs. Savings: {selectedOffer.title}
            </span>
          </div>
          <span className="text-[11px] font-medium text-neutral-400">
            {selectedOffer.apr}% indicative rate • {prof.currency}
          </span>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-neutral-300">
              <span>Upgrade / Loan Amount</span>
              <span className="font-semibold text-[#3ecfbe] tabular-nums">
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
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-neutral-300">
              <span>Repayment Period</span>
              <span className="font-semibold text-[#3ecfbe] tabular-nums">{months} months</span>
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

        <div className="mt-4 grid grid-cols-1 gap-3 text-center sm:grid-cols-3">
          <div className="rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-3">
            <div className="font-cta text-sm font-bold text-neutral-100 tabular-nums">
              {formatLocalFromUsd(calc.monthlyRepaymentUsd, country)}
              <span className="text-[10px] font-normal text-neutral-500">/mo</span>
            </div>
            <div className="mt-0.5 text-[11px] text-neutral-400">Est. Monthly Repayment</div>
          </div>

          <div className="rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-3">
            <div className="font-cta text-sm font-bold text-neutral-100 tabular-nums">
              {formatLocalFromUsd(calc.estMonthlySavingsUsd, country)}
              <span className="text-[10px] font-normal text-neutral-500">/mo</span>
            </div>
            <div className="mt-0.5 text-[11px] text-neutral-400">Est. Fuel &amp; Waste Saved</div>
          </div>

          <div
            className={`rounded-xl border p-3 ${
              calc.netCashflowUsd >= 0
                ? 'border-[#3ecfbe] bg-[#3ecfbe]/10'
                : 'border-[#2A2B2A] bg-[#1C1D1C]'
            }`}
          >
            <div className={`font-cta flex items-center justify-center gap-1 text-sm font-bold tabular-nums ${
              calc.netCashflowUsd >= 0 ? 'text-[#3ecfbe]' : 'text-neutral-300'
            }`}>
              <TrendingUp className="h-3.5 w-3.5" />
              <span>
                {calc.netCashflowUsd >= 0 ? '+' : '−'}
                {formatLocalFromUsd(Math.abs(calc.netCashflowUsd), country)}/mo
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-neutral-400">
              {calc.netCashflowUsd >= 0 ? 'Pays for itself + extra cash' : 'Net monthly out-of-pocket'}
            </div>
          </div>
        </div>
      </div>

      {/* Express Interest Modal */}
      {modalOffer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setModalOffer(null)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-[#2A2B2A] bg-[#1C1D1C] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#2A2B2A] pb-3">
              <div>
                <span className="font-cta text-[11px] font-semibold uppercase tracking-wider text-[#3ecfbe]">
                  Green Facility Pre-Match
                </span>
                <h4 className="font-cta mt-0.5 text-base font-semibold text-neutral-100">
                  {modalOffer.title}
                </h4>
                <p className="text-xs text-neutral-400">{modalOffer.partner}</p>
              </div>
              <button
                type="button"
                onClick={() => setModalOffer(null)}
                className="rounded-lg p-1.5 text-neutral-400 hover:bg-[#2A2B2A] hover:text-neutral-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!modalSaved ? (
              <form onSubmit={handleConfirmInterest} className="mt-4 space-y-3 text-xs">
                <div className="rounded-xl border border-[#2A2B2A] bg-[#171817] p-3">
                  <div className="flex items-center justify-between py-1">
                    <span className="text-neutral-400">Applicant</span>
                    <strong className="font-semibold text-neutral-100">{result.business_name}</strong>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-neutral-400">Scores attached</span>
                    <strong className="font-semibold text-[#3ecfbe]">
                      Loan {result.financial_score} • Eco {result.green_score}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-neutral-400">Requested facility</span>
                    <strong className="font-semibold text-neutral-100">
                      {formatLocalFromUsd(loanUsd, country)} ({months} mos @ {modalOffer.apr}%)
                    </strong>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block font-medium text-neutral-300">
                    What upgrade will this fund? (optional)
                  </label>
                  <input
                    type="text"
                    value={contactNote}
                    onChange={(e) => setContactNote(e.target.value)}
                    placeholder="e.g. 5kVA solar inverter to cut diesel costs"
                    className="w-full rounded-lg border border-[#2A2B2A] bg-[#141514] px-3 py-2 text-xs text-neutral-100 placeholder:text-neutral-500 focus:border-[#3ecfbe] focus:outline-none"
                  />
                </div>

                <button type="submit" className="nb-btn-primary font-cta w-full">
                  Confirm Pre-Match Interest
                </button>
                <p className="text-center text-[11px] text-neutral-500">
                  Demo mode: saves your interest locally without submitting a real loan application.
                </p>
              </form>
            ) : (
              <div className="mt-4 space-y-3 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#3ecfbe]/30 bg-[#3ecfbe]/10 text-[#3ecfbe]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <p className="font-cta text-sm font-semibold text-neutral-100">
                  Pre-Match Interest Logged!
                </p>
                <p className="text-xs text-neutral-400">
                  In production, your verified GreenBridge score ({result.financial_score}/100 Loan,{' '}
                  {result.green_score}/100 Eco) would be shared directly with {modalOffer.partner} to
                  fast-track approval.
                </p>
                <button
                  type="button"
                  onClick={() => setModalOffer(null)}
                  className="nb-btn-primary font-cta w-full"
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
