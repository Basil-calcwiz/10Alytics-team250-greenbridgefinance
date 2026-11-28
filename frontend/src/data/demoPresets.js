/**
 * One-click sample profiles. Amounts are USD-equivalent (the scale the backend
 * scoring uses); the form displays them in the user's local currency.
 */
export const DEMO_PERSONAS = [
  {
    id: 'nigeria-sme',
    badge: 'Small business • Nigeria',
    title: 'Ilorin Agro-Bakery',
    payload: {
      business_name: 'Ilorin Sunrise Agro-Bakery',
      user_type: 'SME',
      country: 'Nigeria',
      sector: 'Agriculture',
      annual_revenue: 42000,
      monthly_expenses: 2450,
      existing_debt: 7500,
      credit_history_years: 3,
      renewable_energy_pct: 35,
      waste_reduction_score: 48,
      water_efficiency_score: 55,
      carbon_offset_active: false
    }
  },
  {
    id: 'uk-sme',
    badge: 'Small business • UK',
    title: 'London Eco-Cafe',
    payload: {
      business_name: 'Camden GreenLeaf Eco-Cafe',
      user_type: 'SME',
      country: 'UK',
      sector: 'Retail & Food Services',
      annual_revenue: 120000,
      monthly_expenses: 6500,
      existing_debt: 14000,
      credit_history_years: 5,
      renewable_energy_pct: 82,
      waste_reduction_score: 88,
      water_efficiency_score: 76,
      carbon_offset_active: true
    }
  },
  {
    id: 'individual',
    badge: 'Personal • Nigeria',
    title: 'Lagos Freelancer',
    payload: {
      business_name: 'Adebayo Clean Home Studio',
      user_type: 'Individual',
      country: 'Nigeria',
      sector: 'Freelancer',
      annual_revenue: 14400,
      monthly_expenses: 850,
      existing_debt: 1800,
      credit_history_years: 2,
      renewable_energy_pct: 55,
      waste_reduction_score: 62,
      water_efficiency_score: 60,
      carbon_offset_active: false
    }
  }
];

export const SECTORS = [
  'Agriculture',
  'Clean Energy',
  'Waste Management & Recycling',
  'Transport & Logistics',
  'Manufacturing / Textile',
  'Retail & Food Services',
  'Green Tech'
];

export const PERSONAL_SECTORS = [
  'Salaried Worker',
  'Freelancer',
  'Student',
  'Household / Family',
  'Trader / Self-employed'
];
