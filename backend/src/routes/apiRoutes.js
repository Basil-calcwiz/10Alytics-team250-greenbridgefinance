import express from 'express';
import { handleAssess } from '../controllers/assessController.js';
import { getDirectory, publishBusiness, getBusinessById } from '../controllers/directoryController.js';
import { getCountryAnalytics } from '../controllers/analyticsController.js';

const router = express.Router();

// Screen 1: Check Score
router.post('/assess', handleAssess);

// Screen 3: Verified Green Directory
router.get('/directory', getDirectory);
router.patch('/directory/:id/publish', publishBusiness);
router.get('/directory/:id', getBusinessById);

// Screen 2: Country & Lender Radar
router.get('/analytics', getCountryAnalytics);

export default router;
