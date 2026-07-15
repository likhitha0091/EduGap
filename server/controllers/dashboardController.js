import { Course, StudentQuiz, Analysis, BridgeNotes, GeneratedQuiz } from '../models/schemas.js';
import { getSettings } from '../config/settings.js';
import * as mockService from '../services/mockService.js';
import { countDocs, findLatest } from '../utils/dbFallback.js';

export const getStats = async (req, res, next) => {
  try {
    const isDemo = getSettings().DEMO_MODE;
    
    // Get doc counts using fallback helper
    const coursesCount = await countDocs(Course, 'courses');
    const quizzesCount = await countDocs(StudentQuiz, 'quizzes');
    const analysisCount = await countDocs(Analysis, 'analyses');
    const notesCount = await countDocs(BridgeNotes, 'bridgeNotes');
    const genQuizCount = await countDocs(GeneratedQuiz, 'remedialQuizzes');

    let stats = {
      coursesCount,
      quizzesCount,
      averageScore: 0,
      weakTopicsCount: 0,
      latestWeakTopics: [],
      workflow: {
        courseUploaded: coursesCount > 0,
        quizUploaded: quizzesCount > 0,
        weakTopicsDetected: false,
        analysisCompleted: analysisCount > 0,
        bridgeNotesGenerated: notesCount > 0,
        quizGenerated: genQuizCount > 0
      }
    };

    // Retrieve latest quiz details using fallback helper
    const latestQuiz = await findLatest(StudentQuiz, 'quizzes');
    
    if (latestQuiz) {
      stats.averageScore = latestQuiz.averageScore;
      stats.weakTopicsCount = latestQuiz.weakTopics.length;
      stats.latestWeakTopics = latestQuiz.weakTopics.map(t => t.topic);
      stats.workflow.weakTopicsDetected = latestQuiz.weakTopics.length > 0;
    } else if (isDemo) {
      // Setup default mock metrics if list is empty in Demo Mode
      stats.coursesCount = coursesCount || 1;
      stats.quizzesCount = quizzesCount || 1;
      stats.averageScore = mockService.mockQuiz.averageScore;
      stats.weakTopicsCount = mockService.mockQuiz.weakTopics.length;
      stats.latestWeakTopics = mockService.mockQuiz.weakTopics.map(t => t.topic);
      
      stats.workflow = {
        courseUploaded: true,
        quizUploaded: true,
        weakTopicsDetected: true,
        analysisCompleted: analysisCount > 0,
        bridgeNotesGenerated: notesCount > 0,
        quizGenerated: genQuizCount > 0
      };
    }

    return res.status(200).json(stats);
  } catch (err) {
    next(err);
  }
};
