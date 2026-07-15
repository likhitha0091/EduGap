import express from 'express';
import { generateNotes, getLatestNotes } from '../controllers/bridgeNotesController.js';

const router = express.Router();

router.post('/generate', generateNotes);
router.get('/latest', getLatestNotes);

export default router;
