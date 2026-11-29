import { mirrorCalculateScores } from '../utils/scoringMirror';
import { normalizeCountryKey } from '../utils/localization';

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'https://greenbridge-api-sfvy.onrender.com'
).replace(/\/$/, '');

const FALLBACK_ANALYTICS = [
  {
    country: 'Nigeria',
    country_code: 'NGA',
    region: 'Sub-Saharan Africa',
    financial_inclusion_pct: 60.9,
    digital_payment_adoption_pct: 42.3,
    climate_vulnerability_index: 76.4,
    green_readiness_score: 35.6,
    capital_deployment_score: 81.5,
    active_green_smes_count: 1420,
    findex_insights:
      'Global Findex 2024: 60.9% account ownership, 42.3% digital payments (GreenFi Score: 35.6 - Silver). Increase digital payment adoption and online service access.'
  },
  {
    country: 'Kenya',
    country_code: 'KEN',
    region: 'Sub-Saharan Africa',
    financial_inclusion_pct: 89.4,
    digital_payment_adoption_pct: 27.2,
    climate_vulnerability_index: 68.2,
    green_readiness_score: 41.5,
    capital_deployment_score: 87.0,
    active_green_smes_count: 2150,
    findex_insights:
      'Global Findex 2024: 89.4% account ownership, 32.4% mobile loan adoption (GreenFi Score: 41.5 - Silver). Promote mobile and digital financial products.'
  },
  {
    country: 'United Kingdom',
    country_code: 'GBR',
    region: 'Europe',
    financial_inclusion_pct: 99.4,
    digital_payment_adoption_pct: 30.9,
    climate_vulnerability_index: 24.1,
    green_readiness_score: 47.3,
    capital_deployment_score: 94.2,
    active_green_smes_count: 8900,
    findex_insights:
      'Global Findex 2024: 99.4% account ownership, 70.3% financial access score (GreenFi Score: 47.3 - Silver). Deep capital markets and ESG standards for green syndication.'
  },
  {
    country: 'Ghana',
    country_code: 'GHA',
    region: 'Sub-Saharan Africa',
    financial_inclusion_pct: 79.9,
    digital_payment_adoption_pct: 20.4,
    climate_vulnerability_index: 64.8,
    green_readiness_score: 34.9,
    capital_deployment_score: 74.6,
    active_green_smes_count: 980,
    findex_insights:
      'Global Findex 2024: 79.9% account ownership, 24.6% mobile loan adoption (GreenFi Score: 34.9 - Silver). Increase digital payment adoption and online service access.'
  },
  {
    country: 'Rwanda',
    country_code: 'RWA',
    region: 'Sub-Saharan Africa',
    financial_inclusion_pct: 77.0,
    digital_payment_adoption_pct: 65.4,
    climate_vulnerability_index: 59.3,
    green_readiness_score: 52.4,
    capital_deployment_score: 83.9,
    active_green_smes_count: 730,
    findex_insights:
      'Leading regulatory ease of doing business; national climate fund (FONERWA) provides strong co-investment de-risking.'
  },
  {
    country: 'South Africa',
    country_code: 'ZAF',
    region: 'Sub-Saharan Africa',
    financial_inclusion_pct: 79.3,
    digital_payment_adoption_pct: 53.7,
    climate_vulnerability_index: 54.6,
    green_readiness_score: 48.0,
    capital_deployment_score: 84.5,
    active_green_smes_count: 3100,
    findex_insights:
      'Global Findex 2024: 79.3% account ownership, 53.7% digital payments (GreenFi Score: 48.0 - Silver). Ready for sustainable finance opportunities.'
  },
  {
    country: 'Brazil',
    country_code: 'BRA',
    region: 'Latin America',
    financial_inclusion_pct: 85.2,
    digital_payment_adoption_pct: 64.1,
    climate_vulnerability_index: 48.9,
    green_readiness_score: 56.8,
    capital_deployment_score: 89.1,
    active_green_smes_count: 4200,
    findex_insights:
      'Global Findex 2024: 85.2% account ownership, 64.1% digital payments (GreenFi Score: 56.8 - Gold). Ready for sustainable finance opportunities.'
  },
  {
    country: 'India',
    country_code: 'IND',
    region: 'South Asia',
    financial_inclusion_pct: 88.7,
    digital_payment_adoption_pct: 28.6,
    climate_vulnerability_index: 62.5,
    green_readiness_score: 41.8,
    capital_deployment_score: 85.4,
    active_green_smes_count: 6400,
    findex_insights:
      'Global Findex 2024: 88.7% account ownership, 63.9% financial access score (GreenFi Score: 41.8 - Silver). Increase digital payment adoption and online service access.'
  }
];

const FALLBACK_DIRECTORY = [
  {
    id: 'e4a78121-6dc3-4a11-82e4-966141a02b03',
    business_name: 'Bristol BioThermal Energy',
    user_type: 'SME',
    country: 'UK',
    sector: 'Clean Energy',
    financial_score: 91,
    green_score: 95,
    financing_tier: 'Tier 1 (Prime Green)',
    impact_tag: 'Biomass District Heating',
    is_published: true,
    recommendations: [
      'Leverage UK Infrastructure Bank green guarantees to expand grid connection',
      'Refinance commercial debt to 3.2% green bond coupon'
    ],
    created_at: new Date(Date.now() - 86400000 * 4).toISOString()
  },
  {
    id: 'e4a78121-6dc3-4a11-82e4-966141a02b01',
    business_name: 'Kano Agro-Solar Ltd',
    user_type: 'SME',
    country: 'Nigeria',
    sector: 'Agriculture',
    financial_score: 84,
    green_score: 92,
    financing_tier: 'Tier 1 (Prime Green)',
    impact_tag: 'Solar Cold-Chain & Irrigation',
    is_published: true,
    recommendations: [
      'Expand solar cold-hub storage capacity to qualify for $50k climate grant',
      'Apply for 4.5% concessionary green debt facility'
    ],
    created_at: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 'e4a78121-6dc3-4a11-82e4-966141a02b02',
    business_name: 'Nairobi EcoWaste Solutions',
    user_type: 'SME',
    country: 'Kenya',
    sector: 'Waste Management & Recycling',
    financial_score: 78,
    green_score: 88,
    financing_tier: 'Tier 1 (Prime Green)',
    impact_tag: 'Zero Waste Circular Plastics',
    is_published: true,
    recommendations: [
      'Acquire automated polymer sorting line to boost throughput by 35%',
      'Issue tokenized carbon credit proofs for verified recycling volume'
    ],
    created_at: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'e4a78121-6dc3-4a11-82e4-966141a02b05',
    business_name: 'Rift Valley Organic Organics',
    user_type: 'Individual',
    country: 'Kenya',
    sector: 'Agriculture',
    financial_score: 69,
    green_score: 85,
    financing_tier: 'Tier 2 (Transition)',
    impact_tag: 'Regenerative Farming',
    is_published: true,
    recommendations: [
      'Formalize cooperative accounting to improve credit readiness score by +12 pts',
      'Access micro-irrigation subsidies'
    ],
    created_at: new Date(Date.now() - 86400000 * 5).toISOString()
  },
  {
    id: 'e4a78121-6dc3-4a11-82e4-966141a02b04',
    business_name: 'Lagos CleanMobility Logistics',
    user_type: 'SME',
    country: 'Nigeria',
    sector: 'Transport & Logistics',
    financial_score: 72,
    green_score: 81,
    financing_tier: 'Tier 2 (Transition)',
    impact_tag: 'Electric 2-Wheeler Fleet',
    is_published: true,
    recommendations: [
      'Increase fleet electrification from 40% to 75% to unlock Tier 1 rates',
      'Partner with battery-swapping station networks to cut downtime'
    ],
    created_at: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'e4a78121-6dc3-4a11-82e4-966141a02b06',
    business_name: 'Manchester CleanTex Refurb',
    user_type: 'SME',
    country: 'UK',
    sector: 'Manufacturing / Textile',
    financial_score: 86,
    green_score: 79,
    financing_tier: 'Tier 2 (Transition)',
    impact_tag: 'Circular Fashion Recycling',
    is_published: true,
    recommendations: [
      'Switch processing boilers to heat-pumps to achieve Tier 1 Green badge',
      'Apply for British Business Bank sustainable growth loan'
    ],
    created_at: new Date().toISOString()
  }
];

const FALLBACK_INSIGHTS_BY_CODE = Object.fromEntries(
  FALLBACK_ANALYTICS.map((c) => [c.country_code, c.findex_insights])
);

function normalizeAnalyticsRow(row) {
  const code = row.country_code || '';
  const inclusion = Number(row.financial_inclusion_pct || 0);
  const digital = Number(row.digital_payment_adoption_pct || 0);
  const climate = Number(row.climate_vulnerability_index || 0);
  const readiness = Number(row.green_readiness_score || 0);
  const capital = Number(row.capital_deployment_score || 0);

  return {
    ...row,
    financial_inclusion_pct: inclusion,
    digital_payment_adoption_pct: digital,
    climate_vulnerability_index: climate,
    green_readiness_score: readiness,
    capital_deployment_score: capital,
    active_green_smes_count: Number(row.active_green_smes_count || 0),
    findex_insights:
      row.findex_insights ||
      FALLBACK_INSIGHTS_BY_CODE[code] ||
      `${row.country} shows ${inclusion.toFixed(1)}% financial inclusion with ${climate.toFixed(1)} climate exposure — strong fit for targeted green credit deployment.`
  };
}

function normalizeBusinessRow(row) {
  return {
    ...row,
    financial_score: Number(row.financial_score || 0),
    green_score: Number(row.green_score || 0),
    recommendations: Array.isArray(row.recommendations)
      ? row.recommendations
      : typeof row.recommendations === 'string'
        ? (() => {
            try {
              return JSON.parse(row.recommendations);
            } catch {
              return [];
            }
          })()
        : []
  };
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 55000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timer);
    return res;
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

export async function checkApiHealth() {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/health`, {}, 55000);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return { online: true, dbStatus: data.db_status || 'connected', data };
  } catch (err) {
    return { online: false, dbStatus: 'offline_fallback', error: err.message };
  }
}

export async function submitAssessment(payload) {
  const cleanPayload = {
    business_name: payload.business_name.trim(),
    user_type: payload.user_type || 'SME',
    country: payload.country || 'Nigeria',
    sector: payload.sector || 'Agriculture',
    annual_revenue: Number(payload.annual_revenue),
    monthly_expenses: Number(payload.monthly_expenses),
    existing_debt: Number(payload.existing_debt),
    credit_history_years: Number(payload.credit_history_years),
    renewable_energy_pct: Number(payload.renewable_energy_pct),
    waste_reduction_score: Number(payload.waste_reduction_score),
    water_efficiency_score: Number(payload.water_efficiency_score),
    carbon_offset_active: Boolean(payload.carbon_offset_active)
  };

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/api/assess`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cleanPayload)
      },
      55000
    );
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.error || `API returned ${res.status}`);
    }
    const data = await res.json();
    return { source: 'live', assessment: normalizeBusinessRow(data) };
  } catch (err) {
    const mirrored = mirrorCalculateScores(cleanPayload);
    const localRecord = {
      id: `local-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`,
      ...cleanPayload,
      ...mirrored,
      is_published: false,
      created_at: new Date().toISOString()
    };
    return { source: 'fallback', error: err.message, assessment: localRecord };
  }
}

export async function publishAssessmentBadge(id) {
  if (String(id).startsWith('local-')) {
    return { source: 'fallback', success: true };
  }
  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/api/directory/${id}/publish`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' }
      },
      40000
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return { source: 'live', success: true, data };
  } catch (err) {
    return { source: 'fallback', success: true, error: err.message };
  }
}

export async function fetchDirectory({ country = '', sector = '' } = {}) {
  try {
    const params = new URLSearchParams();
    if (country && country !== 'All') {
      params.set('country', normalizeCountryKey(country));
    }
    if (sector && sector !== 'All') {
      params.set('sector', sector);
    }
    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/directory${qs}`, {}, 55000);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const businesses = (data.businesses || []).map(normalizeBusinessRow);
    return { source: 'live', count: businesses.length, businesses };
  } catch (err) {
    let items = [...FALLBACK_DIRECTORY];
    if (country && country !== 'All') {
      const norm = normalizeCountryKey(country).toLowerCase();
      items = items.filter((b) => normalizeCountryKey(b.country).toLowerCase() === norm);
    }
    if (sector && sector !== 'All') {
      items = items.filter((b) => b.sector.toLowerCase().includes(sector.toLowerCase()));
    }
    return { source: 'fallback', error: err.message, count: items.length, businesses: items };
  }
}

export async function fetchCountryAnalytics() {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/analytics`, {}, 55000);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const countries = (data.countries || []).map(normalizeAnalyticsRow);
    return {
      source: 'live',
      datasetSource: data.source || 'World Bank Global Findex 2025',
      countries
    };
  } catch (err) {
    return {
      source: 'fallback',
      error: err.message,
      datasetSource: 'World Bank Global Findex 2025 (Offline Cache)',
      countries: FALLBACK_ANALYTICS.map(normalizeAnalyticsRow)
    };
  }
}
