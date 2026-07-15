import { GeneratedQuiz, Analysis } from '../models/schemas.js';
import { generateRemedialQuiz as aiGenerateQuiz } from '../services/aiService.js';
import { getSettings } from '../config/settings.js';
import * as mockService from '../services/mockService.js';
import { findLatest, saveDoc, findById } from '../utils/dbFallback.js';

export const generateQuiz = async (req, res, next) => {
  try {
    const isDemo = getSettings().DEMO_MODE;
    const latestAnalysis = await findLatest(Analysis, 'analyses');

    if (!latestAnalysis && !isDemo) {
      return res.status(400).json({ error: 'Please run AI analysis before generating a quiz.' });
    }

    const analysisId = latestAnalysis ? latestAnalysis._id : mockService.mockAnalysis._id;
    const weakTopics = latestAnalysis ? latestAnalysis.weakTopics : mockService.mockAnalysis.weakTopics;
    const improvedContent = latestAnalysis ? latestAnalysis.improvedContent : mockService.mockAnalysis.improvedContent;

    console.log('[EduGap Remedial Quiz Controller] Generating 5 MCQ quiz...');
    const questions = await aiGenerateQuiz(weakTopics, improvedContent);

    const remedialQuiz = new GeneratedQuiz({
      analysisId: latestAnalysis ? latestAnalysis._id : null,
      questions
    });

    const savedQuiz = await saveDoc(remedialQuiz, 'remedialQuizzes');
    console.log('[EduGap Remedial Quiz Controller] Quiz generated and saved.');

    res.status(200).json(savedQuiz);
  } catch (err) {
    next(err);
  }
};

export const getLatestQuiz = async (req, res, next) => {
  try {
    const isDemo = getSettings().DEMO_MODE;
    const quiz = await findLatest(GeneratedQuiz, 'remedialQuizzes');

    if (!quiz && isDemo) {
      return res.status(200).json(mockService.mockQuizMCQ);
    }

    if (!quiz) {
      return res.status(404).json({ error: 'No generated quizzes found. Click Generate Quiz to start.' });
    }

    res.status(200).json(quiz);
  } catch (err) {
    next(err);
  }
};

export const submitAttempt = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { studentName, answers } = req.body; // Array of selected option indices

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ error: 'Answers must be an array of selected option indices.' });
    }

    const quiz = await findById(GeneratedQuiz, id, 'remedialQuizzes');
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found.' });
    }

    // Calculate score
    let score = 0;
    const results = quiz.questions.map((q, idx) => {
      const isCorrect = answers[idx] === q.correctOptionIndex;
      if (isCorrect) score += 1;
      return {
        questionText: q.questionText,
        selectedAnswer: q.options[answers[idx]] || 'None',
        correctAnswer: q.options[q.correctOptionIndex],
        isCorrect,
        explanation: q.explanation
      };
    });

    // Save attempt (works for both Mongoose document instance and memory objects)
    const newAttempt = {
      studentName: studentName || 'Student User',
      answers,
      score,
      maxScore: quiz.questions.length,
      submittedAt: new Date()
    };

    if (quiz.attempts) {
      quiz.attempts.push(newAttempt);
    } else {
      quiz.attempts = [newAttempt];
    }

    if (quiz.save) {
      try {
        await quiz.save();
      } catch (err) {
        console.warn('[EduGap Remedial Quiz Controller] Mongoose quiz save failed, using memory mutation:', err.message);
      }
    }

    res.status(200).json({
      message: 'Quiz submitted successfully.',
      score,
      maxScore: quiz.questions.length,
      results
    });
  } catch (err) {
    next(err);
  }
};
