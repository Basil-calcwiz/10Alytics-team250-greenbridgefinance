import pg from 'pg';
import dotenv from 'dotenv';
import { initialAssessments, countryAnalyticsData } from './seedData.js';

dotenv.config();

const { Client } = pg;

async function runSeed() {
  if (!process.env.DATABASE_URL) {
    console.error('❌ Error: DATABASE_URL is not defined in .env');
    process.exit(1);
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('Connecting to database for seeding...');
    await client.connect();

    // 1. Seed assessments
    console.log('Seeding initial verified assessments...');
    for (const item of initialAssessments) {
      await client.query(`
        INSERT INTO assessments (
          id, business_name, user_type, country, sector,
          financial_score, green_score, financing_tier, impact_tag,
          is_published, recommendations, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        ON CONFLICT (id) DO NOTHING;
      `, [
        item.id,
        item.business_name,
        item.user_type,
        item.country,
        item.sector,
        item.financial_score,
        item.green_score,
        item.financing_tier,
        item.impact_tag,
        item.is_published,
        JSON.stringify(item.recommendations),
        item.created_at
      ]);
    }
    console.log(`✅ Seeded ${initialAssessments.length} sample businesses.`);

    // 2. Seed country analytics
    console.log('Seeding country analytics...');
    for (const c of countryAnalyticsData) {
      await client.query(`
        INSERT INTO country_analytics (
          country, country_code, region, financial_inclusion_pct,
          digital_payment_adoption_pct, climate_vulnerability_index,
          green_readiness_score, capital_deployment_score, active_green_smes_count,
          findex_insights
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        ON CONFLICT (country) DO UPDATE SET
          financial_inclusion_pct = EXCLUDED.financial_inclusion_pct,
          digital_payment_adoption_pct = EXCLUDED.digital_payment_adoption_pct,
          climate_vulnerability_index = EXCLUDED.climate_vulnerability_index,
          green_readiness_score = EXCLUDED.green_readiness_score,
          capital_deployment_score = EXCLUDED.capital_deployment_score,
          active_green_smes_count = EXCLUDED.active_green_smes_count,
          findex_insights = EXCLUDED.findex_insights;
      `, [
        c.country,
        c.country_code,
        c.region,
        c.financial_inclusion_pct,
        c.digital_payment_adoption_pct,
        c.climate_vulnerability_index,
        c.green_readiness_score,
        c.capital_deployment_score,
        c.active_green_smes_count,
        c.findex_insights
      ]);
    }
    console.log(`✅ Seeded ${countryAnalyticsData.length} country benchmarks.`);
    console.log('🎉 Seeding completed successfully!');
  } catch (err) {
    console.error('❌ Seeding failed:', err);
  } finally {
    await client.end();
  }
}

runSeed();
