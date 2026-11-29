/**
 * Country localization helpers.
 * Users type amounts in their LOCAL currency; we convert to USD before calling
 * the backend (whose scoring thresholds are USD-scale). Rates are approximate.
 */

const make = (label, directoryValue, analyticsValue, code, code2, currency, symbol, rateToUsd, contextHint) => ({
  label,
  directoryValue,
  analyticsValue,
  code,
  flag: code2,
  currency,
  symbol,
  rateToUsd,
  contextHint
});

export const COUNTRY_PROFILES = {
  Nigeria: make('Nigeria', 'Nigeria', 'Nigeria', 'NGA', 'NG', 'NGN', '₦', 1600, 'Cutting diesel/generator costs and building a digital payment record helps most here'),
  UK: make('United Kingdom', 'UK', 'United Kingdom', 'GBR', 'GB', 'GBP', '£', 0.79, 'Grid efficiency, circular packaging and ESG reporting matter most here'),
  Kenya: make('Kenya', 'Kenya', 'Kenya', 'KEN', 'KE', 'KES', 'KSh ', 129, 'M-Pesa cashflow history, off-grid solar and climate-smart farming matter most here'),
  Ghana: make('Ghana', 'Ghana', 'Ghana', 'GHA', 'GH', 'GHS', '₵', 15.5, 'Mobile money history and Bank of Ghana SME green guidelines matter most here'),
  Rwanda: make('Rwanda', 'Rwanda', 'Rwanda', 'RWA', 'RW', 'RWF', 'RF ', 1360, 'National climate fund co-investment and clean mobility matter most here'),
  'South Africa': make('South Africa', 'South Africa', 'South Africa', 'ZAF', 'ZA', 'ZAR', 'R', 18.5, 'Load-shedding resilience (solar + storage) matters most here'),
  Egypt: make('Egypt', 'Egypt', 'Egypt', 'EGY', 'EG', 'EGP', 'E£', 48, 'Water and energy efficiency matter most here'),
  USA: make('United States', 'USA', 'United States', 'USA', 'US', 'USD', '$', 1, 'Energy efficiency and sustainability reporting matter most here'),
  India: make('India', 'India', 'India', 'IND', 'IN', 'INR', '₹', 83, 'Rooftop solar and digital (UPI) payment history matter most here'),
  Brazil: make('Brazil', 'Brazil', 'Brazil', 'BRA', 'BR', 'BRL', 'R$', 5, 'Agri-efficiency and renewable energy adoption matter most here'),
  Germany: make('Germany', 'Germany', 'Germany', 'DEU', 'DE', 'EUR', '€', 0.92, 'Energy efficiency and circular-economy practice matter most here'),
  Global: make('Other / Global', 'Global', 'Global', 'GLB', 'GL', 'USD', '$', 1, 'Amounts are entered in US dollars')
};

const ALIASES = { 'united kingdom': 'UK', 'great britain': 'UK', 'united states': 'USA', us: 'USA', 'other / global': 'Global', other: 'Global' };

export function normalizeCountryKey(countryName = '') {
  const lower = String(countryName).trim().toLowerCase();
  if (ALIASES[lower]) return ALIASES[lower];
  for (const [key, p] of Object.entries(COUNTRY_PROFILES)) {
    if (
      key.toLowerCase() === lower ||
      p.directoryValue.toLowerCase() === lower ||
      p.analyticsValue.toLowerCase() === lower ||
      p.code.toLowerCase() === lower
    ) {
      return key;
    }
  }
  return 'Global';
}

export function getCountryProfile(countryName) {
  return COUNTRY_PROFILES[normalizeCountryKey(countryName)] || COUNTRY_PROFILES.Global;
}

export const usdToLocal = (usd, country) =>
  Math.round(Number(usd || 0) * getCountryProfile(country).rateToUsd);

export const localToUsd = (local, country) =>
  Math.round(Number(local || 0) / getCountryProfile(country).rateToUsd);

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

export function formatLocal(localAmount, country) {
  const p = getCountryProfile(country);
  const n = Math.round(Number(localAmount || 0));
  return `${p.symbol}${n >= 1_000_000 ? compact.format(n) : n.toLocaleString()}`;
}

export const formatLocalFromUsd = (usd, country) => formatLocal(usdToLocal(usd, country), country);

export const formatUsd = (usd) => `$${Math.round(Number(usd || 0)).toLocaleString()}`;

export function getAnalyticsGreenFiTier(greenReadinessScore) {
  const score = Number(greenReadinessScore || 0);
  if (score >= 55) {
    return {
      label: 'Gold',
      color:
        'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-700'
    };
  }
  if (score >= 30) {
    return {
      label: 'Silver',
      color:
        'bg-slate-200 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600'
    };
  }
  return {
    label: 'Bronze',
    color:
      'bg-orange-100 text-orange-900 border-orange-300 dark:bg-orange-950/70 dark:text-orange-300 dark:border-orange-700'
  };
}
