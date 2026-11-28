import { query, isDbConnected, memoryStore } from '../config/db.js';

/**
 * GET /api/analytics
 * Returns country comparison metrics for Screen 2 (Country & Lender Radar)
 */
export const getCountryAnalytics = async (req, res) => {
  try {
    if (isDbConnected()) {
      try {
        const sql = `
          SELECT * FROM country_analytics
          ORDER BY capital_deployment_score DESC;
        `;
        const result = await query(sql);
        if (result && result.rows && result.rows.length > 0) {
          return res.json({
            count: result.rows.length,
            source: 'PostgreSQL - Global Findex / Climate Resilience Metrics',
            countries: result.rows
          });
        }
      } catch (dbErr) {
        console.warn('⚠️ Database query error in getCountryAnalytics, using memory fallback:', dbErr.message);
      }
    }

    return res.json({
      count: memoryStore.countryAnalytics.length,
      source: 'Global Findex 2025 & ND-GAIN Macro Benchmark Dataset',
      countries: memoryStore.countryAnalytics
    });
  } catch (err) {
    console.error('Error in getCountryAnalytics:', err);
    res.status(500).json({ error: 'Internal server error fetching analytics' });
  }
};
