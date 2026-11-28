/**
 * Exact 1:1 mirror of backend/src/services/scoringService.js
 * Keeps the interactive "What-If" Score Simulator and offline fallback
 * 100% consistent with Noble's live Render API.
 */

export function deriveTier(finScore, greenScore) {
  const avg = (finScore + greenScore) / 2;
  if (avg >= 80 && greenScore >= 75) {
    return 'Tier 1 (Prime Green - 3.5% Concessionary Rate)';
  } else if (avg >= 65) {
    return 'Tier 2 (Transition Green - 6.0% Rate)';
  } else if (avg >= 50) {
    return 'Tier 3 (Seed Green - 8.5% Rate)';
  } else {
    return 'Emerging (Pre-Qualification Assistance)';
  }
}

/** "Tier 1 (Prime Green - 3.5%...)" -> "Tier 1" */
export function tierShort(tier = '') {
  const m = String(tier).match(/^(Tier \d|Emerging)/);
  return m ? m[0] : String(tier).split('(')[0].trim();
}

export function deriveGreenFiMedal(finScore, greenScore) {
  const avg = (finScore + greenScore) / 2;
  if (avg >= 80 && greenScore >= 75) return 'Gold';
  if (avg >= 65) return 'Silver';
  return 'Bronze';
}

export function deriveImpactTag(sector, cleanEnergy, wasteScore) {
  if (Number(cleanEnergy) >= 60) return 'Clean Energy & Solar Leader';
  if (Number(wasteScore) >= 65) return 'Zero Waste Circular Economy';
  if (sector?.toLowerCase().includes('agri')) return 'Climate-Smart Regenerative Agri';
  if (sector?.toLowerCase().includes('transport')) return 'Low-Carbon Fleet Mobility';
  if (sector?.toLowerCase().includes('tech')) return 'Energy-Efficient Green Tech';
  return 'Sustainable Operations';
}

export function generateRecommendations(inputs, finScore) {
  const recs = [];

  if (Number(inputs.renewable_energy_pct || 0) < 50) {
    recs.push(
      'Increase solar/renewable power adoption by 25% to boost Green Score by +12 points and unlock Tier 1 interest rate discounts.'
    );
  }
  if (Number(inputs.waste_reduction_score || 0) < 60) {
    recs.push(
      'Implement a closed-loop recycling policy to cut local disposal costs by up to 18%.'
    );
  }
  if (finScore < 70) {
    recs.push(
      'Restructure short-term liabilities to lower debt-to-revenue ratio below 0.35 for improved credit readiness.'
    );
  }
  if (!inputs.carbon_offset_active) {
    recs.push(
      'Enroll in verified carbon verification / tree planting offset programs to earn +10 green points.'
    );
  }

  if (recs.length === 0) {
    recs.push(
      'Maintain excellent sustainability reporting to access international syndicated ESG capital pools.'
    );
  }

  return recs;
}

export function mirrorCalculateScores(inputs) {
  const {
    sector = 'General',
    annual_revenue = 50000,
    monthly_expenses = 3000,
    existing_debt = 5000,
    credit_history_years = 2,
    renewable_energy_pct = 30,
    waste_reduction_score = 40,
    water_efficiency_score = 50,
    carbon_offset_active = false
  } = inputs;

  // Financial Score (0 - 100) — exact mirror of backend scoringService.js
  const annualExpenses = Number(monthly_expenses) * 12;
  const netIncome = Number(annual_revenue) - annualExpenses;
  const profitMargin = Number(annual_revenue) > 0 ? netIncome / Number(annual_revenue) : 0;
  const debtToRevenue = Number(annual_revenue) > 0 ? Number(existing_debt) / Number(annual_revenue) : 1;

  let finScore = 50;
  if (profitMargin > 0.3) finScore += 25;
  else if (profitMargin > 0.15) finScore += 18;
  else if (profitMargin > 0) finScore += 10;
  else finScore -= 15;

  if (debtToRevenue < 0.2) finScore += 15;
  else if (debtToRevenue < 0.5) finScore += 8;
  else finScore -= 12;

  finScore += Math.min(10, Number(credit_history_years) * 2.5);
  const financial_score = Math.min(100, Math.max(20, Math.round(finScore)));

  // Green Efficiency Score (0 - 100) — exact mirror of backend scoringService.js
  const cleanEnergyComponent = (Number(renewable_energy_pct) / 100) * 40;
  const wasteComponent = (Number(waste_reduction_score) / 100) * 30;
  const waterComponent = (Number(water_efficiency_score) / 100) * 20;
  const offsetBonus = carbon_offset_active ? 10 : 0;

  const rawGreen = cleanEnergyComponent + wasteComponent + waterComponent + offsetBonus;
  const green_score = Math.min(100, Math.max(15, Math.round(rawGreen)));

  return {
    financial_score,
    green_score,
    financing_tier: deriveTier(financial_score, green_score),
    impact_tag: deriveImpactTag(sector, renewable_energy_pct, waste_reduction_score),
    recommendations: generateRecommendations(inputs, financial_score)
  };
}

/**
 * Estimates tangible monthly cost savings (in USD base) & CO2 avoided (kg/mo)
 * from the delta between current inputs and simulated upgraded inputs.
 */
export function estimateMonthlyImpact(baseInputs, upgradedInputs) {
  const monthlyExp = Math.max(200, Number(baseInputs.monthly_expenses) || 2000);

  const energyDelta = Math.max(
    0,
    Number(upgradedInputs.renewable_energy_pct) - Number(baseInputs.renewable_energy_pct)
  );
  const wasteDelta = Math.max(
    0,
    Number(upgradedInputs.waste_reduction_score) - Number(baseInputs.waste_reduction_score)
  );
  const waterDelta = Math.max(
    0,
    Number(upgradedInputs.water_efficiency_score) - Number(baseInputs.water_efficiency_score)
  );
  const debtDelta = Math.max(
    0,
    Number(baseInputs.existing_debt) - Number(upgradedInputs.existing_debt)
  );
  const offsetAdded = !baseInputs.carbon_offset_active && upgradedInputs.carbon_offset_active;

  // Conservative operational savings estimate (in USD/month)
  const energySavingsUsd = monthlyExp * (energyDelta / 100) * 0.22;
  const wasteSavingsUsd = monthlyExp * (wasteDelta / 100) * 0.14;
  const waterSavingsUsd = monthlyExp * (waterDelta / 100) * 0.06;
  const interestSavingsUsd = (debtDelta * 0.08) / 12;

  const totalSavingsUsd = Math.round(
    energySavingsUsd + wasteSavingsUsd + waterSavingsUsd + interestSavingsUsd
  );

  // Conservative CO2e avoided (kg/month)
  const co2Kg = Math.round(
    energyDelta * 8.5 + wasteDelta * 4.2 + waterDelta * 1.5 + (offsetAdded ? 120 : 0)
  );

  return {
    monthlySavingsUsd: totalSavingsUsd,
    monthlyCo2Kg: co2Kg
  };
}
