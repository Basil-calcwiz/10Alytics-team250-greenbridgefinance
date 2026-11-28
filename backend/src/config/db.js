import pg from 'pg';
import dotenv from 'dotenv';
import { initialAssessments, countryAnalyticsData } from '../db/seedData.js';

dotenv.config();

const { Pool } = pg;

let pool = null;
let isConnected = false;

// In-memory store fallback
export const memoryStore = {
  assessments: [...initialAssessments],
  countryAnalytics: [...countryAnalyticsData]
};

if (process.env.DATABASE_URL) {
  try {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' || process.env.DATABASE_URL.includes('supabase')
        ? { rejectUnauthorized: false }
        : false,
      connectionTimeoutMillis: 5000
    });

    pool.on('error', (err) => {
      console.warn('⚠️ PostgreSQL pool error. Using in-memory store fallback:', err.message);
      isConnected = false;
    });

    // Test connection
    pool.query('SELECT NOW()')
      .then(() => {
        isConnected = true;
        console.log('✅ Connected to PostgreSQL database successfully.');
      })
      .catch((err) => {
        console.warn('⚠️ Could not connect to PostgreSQL database. Operating in resilient IN-MEMORY fallback mode:', err.message);
        isConnected = false;
      });
  } catch (err) {
    console.warn('⚠️ DB pool initialization failed, using in-memory store:', err.message);
  }
} else {
  console.log('ℹ️ No DATABASE_URL specified. Running with fast in-memory store & seeded data.');
}

export const query = async (text, params) => {
  if (isConnected && pool) {
    try {
      return await pool.query(text, params);
    } catch (err) {
      console.warn('⚠️ Database query failed, checking fallback:', err.message);
      throw err;
    }
  }
  return null;
};

export const isDbConnected = () => isConnected;
export default pool;
