import express from 'express';
import { generateQuiz, getLatestQuiz, submitAttempt } from '../controllers/remedialQuizController.js';

const router = express.Router();

router.post('/generate', generateQuiz);
router.get('/latest', getLatestQuiz);
router.post('/:id/submit', submitAttempt);

export default router;
