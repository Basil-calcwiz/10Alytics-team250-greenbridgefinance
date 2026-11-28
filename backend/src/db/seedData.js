export const initialAssessments = [
  {
    id: "e4a78121-6dc3-4a11-82e4-966141a02b01",
    business_name: "Kano Agro-Solar Ltd",
    user_type: "SME",
    country: "Nigeria",
    sector: "Agriculture",
    financial_score: 84,
    green_score: 92,
    financing_tier: "Tier 1 (Prime Green)",
    impact_tag: "Solar Cold-Chain & Irrigation",
    is_published: true,
    recommendations: [
      "Expand solar cold-hub storage capacity to qualify for $50k climate grant",
      "Apply for 4.5% concessionary green debt facility"
    ],
    created_at: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: "e4a78121-6dc3-4a11-82e4-966141a02b02",
    business_name: "Nairobi EcoWaste Solutions",
    user_type: "SME",
    country: "Kenya",
    sector: "Waste Management & Recycling",
    financial_score: 78,
    green_score: 88,
    financing_tier: "Tier 1 (Prime Green)",
    impact_tag: "Zero Waste Circular Plastics",
    is_published: true,
    recommendations: [
      "Acquire automated polymer sorting line to boost throughput by 35%",
      "Issue tokenized carbon credit proofs for verified recycling volume"
    ],
    created_at: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: "e4a78121-6dc3-4a11-82e4-966141a02b03",
    business_name: "Bristol BioThermal Energy",
    user_type: "SME",
    country: "UK",
    sector: "Clean Energy",
    financial_score: 91,
    green_score: 95,
    financing_tier: "Tier 1 (Prime Green)",
    impact_tag: "Biomass District Heating",
    is_published: true,
    recommendations: [
      "Leverage UK Infrastructure Bank green guarantees to expand grid connection",
      "Refinance commercial debt to 3.2% green bond coupon"
    ],
    created_at: new Date(Date.now() - 86400000 * 4).toISOString()
  },
  {
    id: "e4a78121-6dc3-4a11-82e4-966141a02b04",
    business_name: "Lagos CleanMobility Logistics",
    user_type: "SME",
    country: "Nigeria",
    sector: "Transport & Logistics",
    financial_score: 72,
    green_score: 81,
    financing_tier: "Tier 2 (Transition)",
    impact_tag: "Electric 2-Wheeler Fleet",
    is_published: true,
    recommendations: [
      "Increase fleet electrification from 40% to 75% to unlock Tier 1 rates",
      "Partner with battery-swapping station networks to cut downtime"
    ],
    created_at: new Date(Date.now() - 86400000 * 1).toISOString()
  },
  {
    id: "e4a78121-6dc3-4a11-82e4-966141a02b05",
    business_name: "Rift Valley Organic Organics",
    user_type: "Individual",
    country: "Kenya",
    sector: "Agriculture",
    financial_score: 69,
    green_score: 85,
    financing_tier: "Tier 2 (Transition)",
    impact_tag: "Regenerative Farming",
    is_published: true,
    recommendations: [
      "Formalize cooperative accounting to improve credit readiness score by +12 pts",
      "Access micro-irrigation subsidies"
    ],
    created_at: new Date(Date.now() - 86400000 * 5).toISOString()
  },
  {
    id: "e4a78121-6dc3-4a11-82e4-966141a02b06",
    business_name: "Manchester CleanTex Refurb",
    user_type: "SME",
    country: "UK",
    sector: "Manufacturing / Textile",
    financial_score: 86,
    green_score: 79,
    financing_tier: "Tier 2 (Transition)",
    impact_tag: "Circular Fashion Recycling",
    is_published: true,
    recommendations: [
      "Switch processing boilers to heat-pumps to achieve Tier 1 Green badge",
      "Apply for British Business Bank sustainable growth loan"
    ],
    created_at: new Date().toISOString()
  }
];

export const countryAnalyticsData = [
  {
    country: "Nigeria",
    country_code: "NGA",
    region: "Sub-Saharan Africa",
    financial_inclusion_pct: 45.3,
    digital_payment_adoption_pct: 38.7,
    climate_vulnerability_index: 76.4,
    green_readiness_score: 52.1,
    capital_deployment_score: 81.5,
    active_green_smes_count: 1420,
    findex_insights: "High mobile money momentum; severe climate exposure in agro-zones creates prime opportunity for blended-finance green facilities."
  },
  {
    country: "Kenya",
    country_code: "KEN",
    region: "Sub-Saharan Africa",
    financial_inclusion_pct: 79.2,
    digital_payment_adoption_pct: 72.8,
    climate_vulnerability_index: 68.2,
    green_readiness_score: 69.4,
    capital_deployment_score: 87.0,
    active_green_smes_count: 2150,
    findex_insights: "Global leader in mobile financial inclusion (M-Pesa); vibrant off-grid solar and climate-smart agriculture ecosystem."
  },
  {
    country: "United Kingdom",
    country_code: "GBR",
    region: "Europe",
    financial_inclusion_pct: 99.1,
    digital_payment_adoption_pct: 96.4,
    climate_vulnerability_index: 24.1,
    green_readiness_score: 91.8,
    capital_deployment_score: 94.2,
    active_green_smes_count: 8900,
    findex_insights: "Deep capital markets and stringent ESG reporting standards; high appetite for international green asset syndication."
  },
  {
    country: "Ghana",
    country_code: "GHA",
    region: "Sub-Saharan Africa",
    financial_inclusion_pct: 68.2,
    digital_payment_adoption_pct: 60.1,
    climate_vulnerability_index: 64.8,
    green_readiness_score: 61.3,
    capital_deployment_score: 74.6,
    active_green_smes_count: 980,
    findex_insights: "Rapid mobile interoperability adoption; growing SME green bond guidelines by Bank of Ghana."
  },
  {
    country: "Rwanda",
    country_code: "RWA",
    region: "Sub-Saharan Africa",
    financial_inclusion_pct: 77.0,
    digital_payment_adoption_pct: 65.4,
    climate_vulnerability_index: 59.3,
    green_readiness_score: 73.2,
    capital_deployment_score: 83.9,
    active_green_smes_count: 730,
    findex_insights: "Leading regulatory ease of doing business; national climate fund (FONERWA) provides strong co-investment de-risking."
  }
];
