import { query, isDbConnected, memoryStore } from '../config/db.js';

/**
 * GET /api/directory
 * Returns published green businesses with optional filters: ?country=&sector=
 */
export const getDirectory = async (req, res) => {
  try {
    const { country, sector } = req.query;

    if (isDbConnected()) {
      try {
        let sql = `
          SELECT id, business_name, user_type, country, sector, 
                 financial_score, green_score, financing_tier, impact_tag, 
                 is_published, recommendations, created_at
          FROM assessments
          WHERE is_published = true
        `;
        const params = [];

        if (country) {
          params.push(country);
          sql += ` AND LOWER(country) = LOWER($${params.length})`;
        }
        if (sector) {
          params.push(`%${sector}%`);
          sql += ` AND LOWER(sector) LIKE LOWER($${params.length})`;
        }

        sql += ` ORDER BY green_score DESC, created_at DESC;`;

        const result = await query(sql, params);
        if (result && result.rows) {
          return res.json({
            count: result.rows.length,
            businesses: result.rows
          });
        }
      } catch (dbErr) {
        console.warn('⚠️ Database query error in getDirectory, falling back to memory store:', dbErr.message);
      }
    }

    // In-memory Fallback
    let items = memoryStore.assessments.filter((a) => a.is_published === true);

    if (country) {
      items = items.filter((a) => a.country.toLowerCase() === country.toLowerCase());
    }
    if (sector) {
      items = items.filter((a) => a.sector.toLowerCase().includes(sector.toLowerCase()));
    }

    // Sort by green_score descending
    items.sort((a, b) => b.green_score - a.green_score);

    return res.json({
      count: items.length,
      businesses: items
    });
  } catch (err) {
    console.error('Error in getDirectory:', err);
    res.status(500).json({ error: 'Internal server error fetching directory' });
  }
};

/**
 * PATCH /api/directory/:id/publish
 * Sets is_published = true for the given assessment ID
 */
export const publishBusiness = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: 'Assessment ID is required' });
    }

    if (isDbConnected()) {
      try {
        const sql = `
          UPDATE assessments
          SET is_published = true
          WHERE id = $1
          RETURNING id, business_name, user_type, country, sector, 
                    financial_score, green_score, financing_tier, impact_tag, 
                    is_published, created_at;
        `;
        const result = await query(sql, [id]);
        if (result && result.rows.length > 0) {
          return res.json({
            success: true,
            message: 'Business verified badge published to directory successfully',
            assessment: result.rows[0]
          });
        }
      } catch (dbErr) {
        console.warn('⚠️ DB update error in publishBusiness, using memory store:', dbErr.message);
      }
    }

    // In-memory fallback
    const target = memoryStore.assessments.find((a) => a.id === id);
    if (!target) {
      return res.status(404).json({ error: 'Assessment not found with id ' + id });
    }

    target.is_published = true;

    return res.json({
      success: true,
      message: 'Business verified badge published to directory successfully (in-memory)',
      assessment: target
    });
  } catch (err) {
    console.error('Error in publishBusiness:', err);
    res.status(500).json({ error: 'Internal server error publishing assessment' });
  }
};

/**
 * GET /api/directory/:id
 * Retrieve details for a single assessment / business
 */
export const getBusinessById = async (req, res) => {
  try {
    const { id } = req.params;

    if (isDbConnected()) {
      try {
        const sql = `SELECT * FROM assessments WHERE id = $1;`;
        const result = await query(sql, [id]);
        if (result && result.rows.length > 0) {
          return res.json(result.rows[0]);
        }
      } catch (dbErr) {
        console.warn('⚠️ DB error in getBusinessById:', dbErr.message);
      }
    }

    const item = memoryStore.assessments.find((a) => a.id === id);
    if (!item) {
      return res.status(404).json({ error: 'Assessment not found' });
    }

    return res.json(item);
  } catch (err) {
    console.error('Error in getBusinessById:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};
