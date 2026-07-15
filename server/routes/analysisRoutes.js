import express from 'express';
import { runAnalysis, getLatestAnalysis } from '../controllers/analysisController.js';

const router = express.Router();

router.post('/analyze', runAnalysis);
router.get('/latest', getLatestAnalysis);

export default router;
