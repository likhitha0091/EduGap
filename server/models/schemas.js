import mongoose from 'mongoose';

// Course Schema (PDF Upload and Chunks Metadata)
const CourseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  fileName: { type: String, required: true },
  fileSize: { type: Number, required: true },
  chunksCount: { type: Number, required: true },
  textLength: { type: Number, required: true },
  uploadedAt: { type: Date, default: Date.now }
});

// StudentQuiz Schema (CSV Upload Results)
const StudentQuizSchema = new mongoose.Schema({
  fileName: { type: String, required: true },
  totalStudents: { type: Number, required: true },
  averageScore: { type: Number, required: true },
  maxScore: { type: Number, required: true },
  students: [{
    studentName: { type: String, required: true },
    score: { type: Number, required: true },
    percentage: { type: Number, required: true }
  }],
  questionPerformance: [{
    questionIndex: { type: Number, required: true },
    questionText: { type: String, required: true },
    topic: { type: String, required: true },
    averageScore: { type: Number, required: true },
    percentage: { type: Number, required: true }
  }],
  weakTopics: [{
    topic: { type: String, required: true },
    averageScore: { type: Number, required: true },
    failurePercentage: { type: Number, required: true },
    percentage: { type: Number },
    questionText: { type: String }
  }],
  uploadedAt: { type: Date, default: Date.now }
});

// AI Analysis Schema (RAG critique & improved notes)
const AnalysisSchema = new mongoose.Schema({
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'StudentQuiz' },
  weakTopics: [{ type: String }],
  critique: {
    missingExamples: [{ topic: String, critiqueText: String }],
    complexExplanations: [{ topic: String, critiqueText: String }],
    missingPracticalUnderstanding: [{ topic: String, critiqueText: String }]
  },
  improvedContent: [{
    topic: String,
    simplifiedExplanation: String,
    realWorldAnalogy: String,
    example: String,
    codeExample: String
  }],
  createdAt: { type: Date, default: Date.now }
});

// BridgeNotes Schema (ELI5 notes)
const BridgeNotesSchema = new mongoose.Schema({
  analysisId: { type: mongoose.Schema.Types.ObjectId, ref: 'Analysis', required: true },
  notes: [{
    topic: { type: String, required: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    bullets: [{ type: String }],
    highlightedConcepts: [{ type: String }]
  }],
  createdAt: { type: Date, default: Date.now }
});

// GeneratedQuiz Schema (Remedial 5 MCQ Quiz)
const GeneratedQuizSchema = new mongoose.Schema({
  analysisId: { type: mongoose.Schema.Types.ObjectId, ref: 'Analysis', required: true },
  questions: [{
    questionText: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctOptionIndex: { type: Number, required: true },
    explanation: { type: String, required: true },
    topic: { type: String, required: true }
  }],
  attempts: [{
    studentName: { type: String, default: 'Student User' },
    answers: [{ type: Number }], // Selected index for each question
    score: { type: Number },
    maxScore: { type: Number, default: 5 },
    submittedAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

export const Course = mongoose.model('Course', CourseSchema);
export const StudentQuiz = mongoose.model('StudentQuiz', StudentQuizSchema);
export const Analysis = mongoose.model('Analysis', AnalysisSchema);
export const BridgeNotes = mongoose.model('BridgeNotes', BridgeNotesSchema);
export const GeneratedQuiz = mongoose.model('GeneratedQuiz', GeneratedQuizSchema);
