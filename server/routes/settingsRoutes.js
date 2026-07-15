import express from 'express';
import { getSettingsData, updateSettings } from '../controllers/settingsController.js';

const router = express.Router();

router.get('/', getSettingsData);
router.post('/', updateSettings);

export default router;
