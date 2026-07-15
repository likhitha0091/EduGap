import { StudentQuiz } from '../models/schemas.js';
import { getSettings } from '../config/settings.js';
import * as mockService from '../services/mockService.js';
import { saveDoc, findMany } from '../utils/dbFallback.js';

export const uploadQuizResults = async (req, res, next) => {
  try {
    const isDemo = getSettings().DEMO_MODE;
    
    if (isDemo) {
      const mockDbQuiz = new StudentQuiz({
        fileName: req.body.fileName || mockService.mockQuiz.fileName,
        totalStudents: req.body.totalStudents || mockService.mockQuiz.totalStudents,
        averageScore: req.body.averageScore || mockService.mockQuiz.averageScore,
        maxScore: req.body.maxScore || mockService.mockQuiz.maxScore,
        students: req.body.students || mockService.mockQuiz.students,
        questionPerformance: req.body.questionPerformance || mockService.mockQuiz.questionPerformance,
        weakTopics: req.body.weakTopics || mockService.mockQuiz.weakTopics,
        uploadedAt: new Date()
      });
      
      const savedQuiz = await saveDoc(mockDbQuiz, 'quizzes');
      return res.status(201).json({
        message: 'Quiz results processed and saved (DEMO MODE)',
        quiz: savedQuiz
      });
    }

    const {
      fileName,
      totalStudents,
      averageScore,
      maxScore,
      students,
      questionPerformance,
      weakTopics
    } = req.body;

    if (!fileName || !students || !questionPerformance) {
      return res.status(400).json({ error: 'Missing required quiz result data.' });
    }

    const quizResult = new StudentQuiz({
      fileName,
      totalStudents,
      averageScore,
      maxScore,
      students,
      questionPerformance,
      weakTopics
    });

    const savedQuiz = await saveDoc(quizResult, 'quizzes');

    res.status(201).json({
      message: 'Quiz results processed and saved successfully.',
      quiz: savedQuiz
    });
  } catch (err) {
    next(err);
  }
};

export const getQuizzes = async (req, res, next) => {
  try {
    const isDemo = getSettings().DEMO_MODE;
    const quizzes = await findMany(StudentQuiz, 'quizzes');
    
    if (quizzes.length === 0 && isDemo) {
      return res.status(200).json([mockService.mockQuiz]);
    }
    
    res.status(200).json(quizzes);
  } catch (err) {
    next(err);
  }
};
