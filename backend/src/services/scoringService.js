/**
 * GreenBridge Scoring Engine
 * Evaluates Financial Qualification Score (0-100) and Green Efficiency Score (0-100).
 * Plugs in external ML service (Ifeyinwa's model) when ML_API_URL is available,
 * with resilient deterministic fallback.
 */

export const calculateScores = async (inputs) => {
  const {
    business_name = "Enterprise",
    user_type = "SME",
    country = "Nigeria",
    sector = "General",
    annual_revenue = 50000,
    monthly_expenses = 3000,
    existing_debt = 5000,
    credit_history_years = 2,
    renewable_energy_pct = 30,
    waste_reduction_score = 40,
    water_efficiency_score = 50,
    carbon_offset_active = false
  } = inputs;

  // 1. Check if external ML API is set up (Ifeyinwa's endpoint)
  if (process.env.ML_API_URL) {
    try {
      const response = await fetch(process.env.ML_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inputs),
        signal: AbortSignal.timeout(3000) // 3-second timeout
      });

      if (response.ok) {
        const mlResult = await response.json();
        console.log('🤖 ML Model prediction received successfully:', mlResult);
        return {
          financial_score: Math.min(100, Math.max(0, Math.round(mlResult.financial_score))),
          green_score: Math.min(100, Math.max(0, Math.round(mlResult.green_score))),
          financing_tier: mlResult.financing_tier || deriveTier(mlResult.financial_score, mlResult.green_score),
          impact_tag: mlResult.impact_tag || deriveImpactTag(sector, renewable_energy_pct, waste_reduction_score),
          recommendations: mlResult.recommendations || generateRecommendations(inputs, mlResult.financial_score, mlResult.green_score)
        };
      }
    } catch (err) {
      console.warn('⚠️ ML service unavailable, using smart heuristic engine fallback:', err.message);
    }
  }

  // 2. High-performance Rule-based / Heuristic Scoring Model
  // Financial Score (0 - 100)
  const annualExpenses = Number(monthly_expenses) * 12;
  const netIncome = Number(annual_revenue) - annualExpenses;
  const profitMargin = Number(annual_revenue) > 0 ? (netIncome / Number(annual_revenue)) : 0;
  const debtToRevenue = Number(annual_revenue) > 0 ? (Number(existing_debt) / Number(annual_revenue)) : 1;

  let finScore = 50; // base score
  if (profitMargin > 0.3) finScore += 25;
  else if (profitMargin > 0.15) finScore += 18;
  else if (profitMargin > 0) finScore += 10;
  else finScore -= 15;

  if (debtToRevenue < 0.2) finScore += 15;
  else if (debtToRevenue < 0.5) finScore += 8;
  else finScore -= 12;

  finScore += Math.min(10, Number(credit_history_years) * 2.5);
  const financial_score = Math.min(100, Math.max(20, Math.round(finScore)));

  // Green Efficiency Score (0 - 100)
  const cleanEnergyComponent = (Number(renewable_energy_pct) / 100) * 40;
  const wasteComponent = (Number(waste_reduction_score) / 100) * 30;
  const waterComponent = (Number(water_efficiency_score) / 100) * 20;
  const offsetBonus = carbon_offset_active ? 10 : 0;

  const rawGreen = cleanEnergyComponent + wasteComponent + waterComponent + offsetBonus;
  const green_score = Math.min(100, Math.max(15, Math.round(rawGreen)));

  // Derived Financing Tier
  const financing_tier = deriveTier(financial_score, green_score);

  // Derived Impact Tag
  const impact_tag = deriveImpactTag(sector, renewable_energy_pct, waste_reduction_score);

  // Actionable Steps
  const recommendations = generateRecommendations(inputs, financial_score, green_score);

  return {
    financial_score,
    green_score,
    financing_tier,
    impact_tag,
    recommendations
  };
};

function deriveTier(finScore, greenScore) {
  const avg = (finScore + greenScore) / 2;
  if (avg >= 80 && greenScore >= 75) {
    return "Tier 1 (Prime Green - 3.5% Concessionary Rate)";
  } else if (avg >= 65) {
    return "Tier 2 (Transition Green - 6.0% Rate)";
  } else if (avg >= 50) {
    return "Tier 3 (Seed Green - 8.5% Rate)";
  } else {
    return "Emerging (Pre-Qualification Assistance)";
  }
}

function deriveImpactTag(sector, cleanEnergy, wasteScore) {
  if (Number(cleanEnergy) >= 60) return "Clean Energy & Solar Leader";
  if (Number(wasteScore) >= 65) return "Zero Waste Circular Economy";
  if (sector?.toLowerCase().includes("agri")) return "Climate-Smart Regenerative Agri";
  if (sector?.toLowerCase().includes("transport")) return "Low-Carbon Fleet Mobility";
  if (sector?.toLowerCase().includes("tech")) return "Energy-Efficient Green Tech";
  return "Sustainable Operations";
}

function generateRecommendations(inputs, finScore, greenScore) {
  const recs = [];

  if (Number(inputs.renewable_energy_pct || 0) < 50) {
    recs.push("Increase solar/renewable power adoption by 25% to boost Green Score by +12 points and unlock Tier 1 interest rate discounts.");
  }
  if (Number(inputs.waste_reduction_score || 0) < 60) {
    recs.push("Implement a closed-loop recycling policy to cut local disposal costs by up to 18%.");
  }
  if (finScore < 70) {
    recs.push("Restructure short-term liabilities to lower debt-to-revenue ratio below 0.35 for improved credit readiness.");
  }
  if (!inputs.carbon_offset_active) {
    recs.push("Enroll in verified carbon verification / tree planting offset programs to earn +10 green points.");
  }

  if (recs.length === 0) {
    recs.push("Maintain excellent sustainability reporting to access international syndicated ESG capital pools.");
  }

  return recs;
}
