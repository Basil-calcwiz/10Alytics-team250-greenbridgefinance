import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import apiRoutes from './routes/apiRoutes.js';
import { isDbConnected } from './config/db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Middlewares
app.use(helmet());
app.use(cors({
  origin: '*', // Allow all origins for seamless hackathon frontend integration
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// API Routes
app.use('/api', apiRoutes);

// Root & Health Check
app.get('/', (req, res) => {
  res.json({
    project: 'GreenBridge Finance API',
    team: '10Alytics Hackathon - Team 250',
    status: 'online',
    version: '1.0.0',
    db_connected: isDbConnected(),
    endpoints: {
      assess: 'POST /api/assess',
      directory: 'GET /api/directory (supports ?country= & ?sector=)',
      publish: 'PATCH /api/directory/:id/publish',
      analytics: 'GET /api/analytics',
      health: 'GET /api/health'
    }
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    db_status: isDbConnected() ? 'connected' : 'memory_fallback'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.url} not found` });
});

// Start Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 GreenBridge Finance Backend running on port ${PORT}`);
  console.log(`🌐 Base URL: http://localhost:${PORT}`);
  console.log(`📋 API Docs: http://localhost:${PORT}/`);
  console.log(`====================================================`);
});

export default app;
