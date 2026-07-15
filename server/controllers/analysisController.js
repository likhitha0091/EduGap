import { Analysis, Course, StudentQuiz } from '../models/schemas.js';
import { runRAGAnalysis, filterValidTopics } from '../services/aiService.js';
import { getSettings } from '../config/settings.js';
import * as mockService from '../services/mockService.js';
import { findLatest, saveDoc } from '../utils/dbFallback.js';

export const runAnalysis = async (req, res, next) => {
  try {
    const isDemo = getSettings().DEMO_MODE;
    
    // Find latest course and quiz using fallback helper
    const latestCourse = await findLatest(Course, 'courses');
    const latestQuiz = await findLatest(StudentQuiz, 'quizzes');

    if (!latestQuiz && !isDemo) {
      return res.status(400).json({ error: 'Please upload student quiz results (CSV) before running AI analysis.' });
    }
    if (!latestCourse && !isDemo) {
      return res.status(400).json({ error: 'Please upload course materials (PDF) before running AI analysis.' });
    }

    const rawWeakTopics = latestQuiz 
      ? latestQuiz.weakTopics.map(t => t.topic)
      : mockService.mockQuiz.weakTopics.map(t => t.topic);
    
    const weakTopics = filterValidTopics(rawWeakTopics);

    const courseId = latestCourse ? latestCourse._id : mockService.mockCourse._id;
    const quizId = latestQuiz ? latestQuiz._id : mockService.mockQuiz._id;

    console.log(`[EduGap Analysis Controller] Starting RAG analysis on weak topics:`, weakTopics);
    
    // Trigger Gemini + Pinecone analysis
    const analysisResult = await runRAGAnalysis(weakTopics, courseId);
    
    // Save to database
    const analysis = new Analysis({
      courseId: latestCourse ? latestCourse._id : null,
      quizId: latestQuiz ? latestQuiz._id : null,
      weakTopics,
      critique: analysisResult.critique,
      improvedContent: analysisResult.improvedContent
    });
    
    const savedAnalysis = await saveDoc(analysis, 'analyses');
    console.log('[EduGap Analysis Controller] AI Analysis completed and saved.');

    res.status(200).json(savedAnalysis);
  } catch (err) {
    next(err);
  }
};

export const getLatestAnalysis = async (req, res, next) => {
  try {
    const isDemo = getSettings().DEMO_MODE;
    const analysis = await findLatest(Analysis, 'analyses');
    
    if (!analysis && isDemo) {
      return res.status(200).json(mockService.mockAnalysis);
    }
    
    if (!analysis) {
      return res.status(404).json({ error: 'No analysis records found. Click Run Analysis to start.' });
    }
    
    res.status(200).json(analysis);
  } catch (err) {
    next(err);
  }
};
