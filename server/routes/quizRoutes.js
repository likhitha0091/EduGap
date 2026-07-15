import express from 'express';
import { uploadQuizResults, getQuizzes } from '../controllers/quizController.js';

const router = express.Router();

router.post('/upload', uploadQuizResults);
router.get('/', getQuizzes);

export default router;
