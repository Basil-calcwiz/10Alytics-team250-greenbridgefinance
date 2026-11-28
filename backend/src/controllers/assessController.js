import { randomUUID } from 'crypto';
import { query, isDbConnected, memoryStore } from '../config/db.js';
import { calculateScores } from '../services/scoringService.js';

export const handleAssess = async (req, res) => {
  try {
    const {
      business_name,
      user_type = 'SME',
      country = 'Nigeria',
      sector = 'General',
      annual_revenue,
      monthly_expenses,
      existing_debt,
      credit_history_years,
      renewable_energy_pct,
      waste_reduction_score,
      water_efficiency_score,
      carbon_offset_active
    } = req.body;

    if (!business_name) {
      return res.status(400).json({ error: 'business_name is required' });
    }

    // Calculate Scores & Recommendations
    const scoredResult = await calculateScores(req.body);

    const assessmentId = randomUUID();
    const createdAt = new Date().toISOString();

    const assessmentData = {
      id: assessmentId,
      business_name,
      user_type,
      country,
      sector,
      financial_score: scoredResult.financial_score,
      green_score: scoredResult.green_score,
      financing_tier: scoredResult.financing_tier,
      impact_tag: scoredResult.impact_tag,
      is_published: false,
      recommendations: scoredResult.recommendations,
      raw_inputs: req.body,
      created_at: createdAt
    };

    // Attempt PostgreSQL persistence
    if (isDbConnected()) {
      try {
        const sql = `
          INSERT INTO assessments (
            id, business_name, user_type, country, sector,
            financial_score, green_score, financing_tier, impact_tag,
            is_published, raw_inputs, recommendations, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
          RETURNING *;
        `;
        const values = [
          assessmentId,
          business_name,
          user_type,
          country,
          sector,
          scoredResult.financial_score,
          scoredResult.green_score,
          scoredResult.financing_tier,
          scoredResult.impact_tag,
          false,
          JSON.stringify(req.body),
          JSON.stringify(scoredResult.recommendations),
          createdAt
        ];
        const dbResult = await query(sql, values);
        if (dbResult && dbResult.rows && dbResult.rows[0]) {
          return res.status(201).json(dbResult.rows[0]);
        }
      } catch (dbErr) {
        console.warn('⚠️ Could not save assessment to PostgreSQL. Storing in memory fallback:', dbErr.message);
      }
    }

    // Memory Store Fallback
    memoryStore.assessments.unshift(assessmentData);

    return res.status(201).json({
      id: assessmentData.id,
      business_name: assessmentData.business_name,
      user_type: assessmentData.user_type,
      country: assessmentData.country,
      sector: assessmentData.sector,
      financial_score: assessmentData.financial_score,
      green_score: assessmentData.green_score,
      financing_tier: assessmentData.financing_tier,
      impact_tag: assessmentData.impact_tag,
      recommendations: assessmentData.recommendations,
      is_published: assessmentData.is_published,
      created_at: assessmentData.created_at
    });
  } catch (err) {
    console.error('Error handling assessment:', err);
    res.status(500).json({ error: 'Internal server error processing assessment' });
  }
};
