import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useApp, API_BASE_URL } from '../context/AppContext';
import {
  GraduationCap,
  Sparkles,
  Play,
  CheckCircle,
  XCircle,
  HelpCircle,
  Award,
  ArrowRight,
  User,
  RotateCcw
} from 'lucide-react';

interface Question {
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  topic: string;
}

interface QuizData {
  _id: string;
  questions: Question[];
}

interface AttemptResultItem {
  questionText: string;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
}

interface SubmissionResult {
  score: number;
  maxScore: number;
  results: AttemptResultItem[];
}

const RemedialQuiz: React.FC = () => {
  const { refreshStats } = useApp();
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  // Take quiz states
  const [studentName, setStudentName] = useState('Student User');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchLatestQuiz = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/remedial-quiz/latest`);
      setQuiz(response.data);
    } catch (err) {
      console.log('No existing quiz found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLatestQuiz();
  }, []);

  const handleGenerateQuiz = async () => {
    setGenerating(true);
    setQuiz(null);
    setResult(null);
    setSelectedAnswers({});
    try {
      const response = await axios.post(`${API_BASE_URL}/remedial-quiz/generate`);
      setQuiz(response.data);
      await refreshStats();
    } catch (err) {
      console.error('Error generating quiz:', err);
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectOption = (qIdx: number, optIdx: number) => {
    if (result) return; // Read-only if already submitted
    setSelectedAnswers((prev) => ({
      ...prev,
      [qIdx]: optIdx
    }));
  };

  const handleSubmitQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quiz) return;

    // Verify all 5 questions answered
    const answeredCount = Object.keys(selectedAnswers).length;
    if (answeredCount < quiz.questions.length) {
      alert(`Please answer all ${quiz.questions.length} questions before submitting.`);
      return;
    }

    setSubmitting(true);
    try {
      // Map selections to positional index array
      const answersArray = quiz.questions.map((_, idx) => selectedAnswers[idx]);
      const response = await axios.post(`${API_BASE_URL}/remedial-quiz/${quiz._id}/submit`, {
        studentName,
        answers: answersArray
      });
      setResult(response.data);
      await refreshStats();
    } catch (err) {
      console.error('Error submitting quiz answers:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetakeQuiz = () => {
    setResult(null);
    setSelectedAnswers({});
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Intro Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800">Remedial Quiz</h1>
          <p className="text-sm text-slate-500 mt-1">
            Evaluate your knowledge using a personalized 5-question multiple choice test created from your weak topics.
          </p>
        </div>

        {quiz && (
          <button
            onClick={handleGenerateQuiz}
            disabled={generating}
            className="flex items-center space-x-2 px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold shadow-sm transition-all"
          >
            <RotateCcw className={`h-3.5 w-3.5 ${generating ? 'animate-spin' : ''}`} />
            <span>Generate New Quiz</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading quiz content...</div>
      ) : quiz ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quiz Taking Form */}
          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={handleSubmitQuiz} className="space-y-6">
              {quiz.questions.map((q, qIdx) => (
                <div
                  key={qIdx}
                  className={`bg-white rounded-2xl border p-6 shadow-soft space-y-4 transition-all ${
                    result
                      ? result.results[qIdx].isCorrect
                        ? 'border-emerald-200'
                        : 'border-red-200'
                      : selectedAnswers[qIdx] !== undefined
                      ? 'border-primary/20 bg-slate-50/20'
                      : 'border-slate-200/80'
                  }`}
                >
                  {/* Topic badge and index */}
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold">
                    <span>QUESTION #{qIdx + 1}</span>
                    <span className="uppercase tracking-wider px-2 py-0.5 bg-slate-100 rounded text-slate-500 font-semibold">
                      {q.topic}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-800 leading-relaxed select-all">
                    {q.questionText}
                  </h3>

                  {/* MCQ Options */}
                  <div className="grid grid-cols-1 gap-2.5 pt-2">
                    {q.options.map((option, optIdx) => {
                      const isSelected = selectedAnswers[qIdx] === optIdx;
                      const isCorrect = q.correctOptionIndex === optIdx;
                      
                      let optionStyle = 'border-slate-200/60 hover:bg-slate-50';
                      if (isSelected) optionStyle = 'border-primary bg-primary/5 text-primary';
                      
                      if (result) {
                        // Showing grading feedback states
                        if (isCorrect) optionStyle = 'border-emerald-500 bg-emerald-50 text-emerald-800 font-semibold';
                        else if (isSelected) optionStyle = 'border-red-400 bg-red-50 text-red-800';
                        else optionStyle = 'border-slate-200 opacity-60';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={result !== null}
                          onClick={() => handleSelectOption(qIdx, optIdx)}
                          className={`w-full text-left p-3.5 rounded-xl border text-xs transition-all flex items-center justify-between ${optionStyle}`}
                        >
                          <span className="leading-snug select-all">{option}</span>
                          
                          {/* Checked/graded icons */}
                          {result && isCorrect && (
                            <CheckCircle className="h-4.5 w-4.5 text-emerald-500 shrink-0 ml-3" />
                          )}
                          {result && isSelected && !isCorrect && (
                            <XCircle className="h-4.5 w-4.5 text-red-500 shrink-0 ml-3" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Detailed explanation critique box */}
                  {result && (
                    <div className={`p-4 rounded-xl text-xs border mt-4 leading-relaxed ${
                      result.results[qIdx].isCorrect
                        ? 'bg-emerald-50/50 border-emerald-100 text-emerald-800'
                        : 'bg-red-50/30 border-red-100 text-slate-600'
                    }`}>
                      <span className="font-extrabold flex items-center mb-1">
                        <HelpCircle className="h-3.5 w-3.5 mr-1.5 shrink-0" />
                        Explanation Critique
                      </span>
                      <p className="select-all">{q.explanation}</p>
                    </div>
                  )}
                </div>
              ))}

              {/* Submit panel */}
              {!result && (
                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex items-center space-x-2 px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-xl text-xs font-bold shadow-md shadow-primary/20 transition-all disabled:opacity-50"
                  >
                    <span>{submitting ? 'Submitting Responses...' : 'Submit Answers'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Sidebar parameters (Student name and score card) */}
          <div className="space-y-6 lg:col-span-1">
            {/* Student metadata setup */}
            {!result && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft space-y-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wide block">
                  Assessment Taker
                </span>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    Student Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="Student User"
                      className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-semibold"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Score Card banner */}
            {result && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft text-center space-y-5">
                <div className="bg-primary/10 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto">
                  <Award className="h-8 w-8 text-primary" />
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wide block">
                    Quiz Score Result
                  </span>
                  <span className="text-3xl font-extrabold text-slate-800 block">
                    {result.score} / {result.maxScore}
                  </span>
                  <span className="text-[10px] text-slate-500 font-semibold block mt-0.5">
                    Percentage: {((result.score / result.maxScore) * 100).toFixed(0)}%
                  </span>
                </div>

                <div className={`p-3 rounded-xl border text-[11px] font-semibold leading-relaxed ${
                  result.score >= 4 
                    ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
                    : 'bg-amber-50 border-amber-100 text-amber-800'
                }`}>
                  {result.score >= 4 
                    ? '🎉 Excellent performance! Concept gaps bridged successfully.'
                    : '💡 Study the ELI5 Bridge Notes again to address remaining queries.'}
                </div>

                <button
                  onClick={handleRetakeQuiz}
                  className="w-full flex items-center justify-center space-x-2 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold shadow-sm transition-all"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Try Quiz Again</span>
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-soft max-w-xl mx-auto space-y-4">
          <GraduationCap className="h-10 w-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Remedial Quiz Generated Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            Quiz MCQ questions require AI gap analysis first. Click the button below to initiate generation.
          </p>
          <button
            onClick={handleGenerateQuiz}
            disabled={generating}
            className="inline-flex items-center space-x-2 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl text-xs font-bold shadow-md shadow-primary/20 transition-all disabled:opacity-50"
          >
            {generating ? (
              <Sparkles className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4 fill-white" />
            )}
            <span>{generating ? 'Generating Quiz...' : 'Generate Quiz MCQs'}</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default RemedialQuiz;
