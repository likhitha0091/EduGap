import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Papa from 'papaparse';
import { useApp, API_BASE_URL } from '../context/AppContext';
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle,
  AlertTriangle,
  Users,
  Award,
  BookOpen,
  TrendingUp
} from 'lucide-react';

interface QuizFile {
  _id: string;
  fileName: string;
  totalStudents: number;
  averageScore: number;
  maxScore: number;
  students: Array<{ studentName: string; score: number; percentage: number }>;
  questionPerformance: Array<{
    questionIndex: number;
    questionText: string;
    topic: string;
    averageScore: number;
    percentage: number;
  }>;
  weakTopics: Array<{
    topic: string;
    averageScore: number;
    percentage: number;
    questionText: string;
  }>;
  uploadedAt: string;
}

const QuizResults: React.FC = () => {
  const { refreshStats } = useApp();
  const [quizzes, setQuizzes] = useState<QuizFile[]>([]);
  const [processing, setProcessing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Active quiz to show details
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);

  const fetchQuizzes = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/quizzes`);
      setQuizzes(response.data);
      if (response.data.length > 0 && !activeQuizId) {
        setActiveQuizId(response.data[0]._id);
      }
    } catch (err) {
      console.error('Error fetching quiz history:', err);
    }
  };

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const activeQuiz = quizzes.find((q) => q._id === activeQuizId);

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setProcessing(true);
    setFeedback(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const rows = results.data as Array<Record<string, string>>;
          if (rows.length === 0) {
            throw new Error('CSV is empty or invalid.');
          }

          const isBlacklistedTopic = (topicName: string) => {
            if (!topicName) return true;
            const clean = topicName.trim().toLowerCase().replace(/[\s_-]/g, '');
            const blacklistedCleans = [
              'studentname', 'studentid', 'questionid', 'marks', 'score', 'points',
              'maxmarks', 'maxscore', 'status', 'result', 'outcome',
              'correctanswer', 'correctoption', 'selectedanswer', 'selectedoption',
              'csvheader', 'databasefield', 'metadata'
            ];
            return blacklistedCleans.includes(clean);
          };

          const headers = Object.keys(rows[0]);
          
          const findHeader = (patterns: RegExp[]) => {
            return headers.find(h => patterns.some(pattern => pattern.test(h)));
          };

          const topicHeader = findHeader([/topic/i, /concept/i, /learning/i]);
          const studentNameHeader = findHeader([/name/i, /student/i, /user/i, /student_name/i]);
          const marksHeader = findHeader([/marks/i, /score/i, /points/i, /grade/i]);
          const maxMarksHeader = findHeader([/max.*marks/i, /max.*score/i, /max_marks/i, /max_score/i, /out.*of/i]);
          const statusHeader = findHeader([/status/i, /result/i, /outcome/i]);

          if (!topicHeader) {
            throw new Error(
              'Could not find a Topic column. Please ensure one column header is named "Topic" or similar.'
            );
          }

          if (!studentNameHeader) {
            throw new Error(
              'Could not find a student name column. Please ensure one column header is named "Student Name" or similar.'
            );
          }

          const studentsMap: Record<string, { totalScore: number; maxScore: number }> = {};
          const topicsMap: Record<string, { totalScore: number; maxScore: number; attempts: number; failures: number }> = {};

          rows.forEach((row) => {
            const sName = row[studentNameHeader] || 'Unknown Student';
            const cleanSName = sName.trim();
            if (!cleanSName) return;

            const rawTopic = row[topicHeader] || '';
            const cleanTopic = rawTopic.trim();
            
            // Filter invalid / blacklisted topics
            if (!cleanTopic || isBlacklistedTopic(cleanTopic)) {
              return;
            }

            const marksVal = marksHeader ? parseFloat(row[marksHeader]) : NaN;
            const marks = isNaN(marksVal) ? 0 : marksVal;

            const maxMarksVal = maxMarksHeader ? parseFloat(row[maxMarksHeader]) : NaN;
            const maxMarks = isNaN(maxMarksVal) ? 10 : maxMarksVal;

            const statusVal = (statusHeader ? row[statusHeader] : '') || '';
            const cleanStatus = statusVal.trim().toLowerCase();

            // Accumulate student scores
            if (!studentsMap[cleanSName]) {
              studentsMap[cleanSName] = { totalScore: 0, maxScore: 0 };
            }
            studentsMap[cleanSName].totalScore += marks;
            studentsMap[cleanSName].maxScore += maxMarks;

            // Accumulate topic scores
            if (!topicsMap[cleanTopic]) {
              topicsMap[cleanTopic] = { totalScore: 0, maxScore: 0, attempts: 0, failures: 0 };
            }
            topicsMap[cleanTopic].totalScore += marks;
            topicsMap[cleanTopic].maxScore += maxMarks;
            topicsMap[cleanTopic].attempts += 1;

            // Determine failure
            let isFailure = false;
            if (cleanStatus) {
              if (['fail', 'failed', 'incorrect', 'wrong', '0'].includes(cleanStatus)) {
                isFailure = true;
              }
            } else {
              if (maxMarks > 0 && (marks / maxMarks) < 0.6) {
                isFailure = true;
              }
            }
            if (isFailure) {
              topicsMap[cleanTopic].failures += 1;
            }
          });

          // Build students array
          const parsedStudents = Object.keys(studentsMap).map((name) => {
            const data = studentsMap[name];
            const percentage = data.maxScore > 0 ? (data.totalScore / data.maxScore) * 100 : 0;
            return {
              studentName: name,
              score: parseFloat(data.totalScore.toFixed(1)),
              percentage: parseFloat(percentage.toFixed(1))
            };
          });

          // Calculate global averages
          const totalStudents = parsedStudents.length;
          const globalAvgSum = parsedStudents.reduce((sum, s) => sum + s.percentage, 0);
          const globalAveragePercentage = totalStudents > 0
            ? parseFloat((globalAvgSum / totalStudents).toFixed(1))
            : 0;

          // Find maximum score across students
          const maxScoreTotal = Object.values(studentsMap).reduce((max, s) => Math.max(max, s.maxScore), 0);

          // Calculate topic performances
          const questionPerformance = Object.keys(topicsMap).map((topic, index) => {
            const data = topicsMap[topic];
            const percentage = data.maxScore > 0 ? (data.totalScore / data.maxScore) * 100 : 0;
            const avgScore = data.attempts > 0 ? (data.totalScore / data.attempts) : 0;

            return {
              questionIndex: index + 1,
              questionText: `Evaluation question covering the core principles of ${topic}.`,
              topic,
              averageScore: parseFloat(avgScore.toFixed(1)),
              percentage: parseFloat(percentage.toFixed(1))
            };
          });

          // Calculate weak topics (score average < 70% OR failure rate >= 30%)
          const weakTopics = Object.keys(topicsMap).map((topic) => {
            const data = topicsMap[topic];
            const percentage = data.maxScore > 0 ? (data.totalScore / data.maxScore) * 100 : 0;
            const failurePercentage = data.attempts > 0 ? (data.failures / data.attempts) * 100 : 0;

            return {
              topic,
              averageScore: Math.round(percentage), // as average score percentage out of 100
              failurePercentage: Math.round(failurePercentage), // failure percentage out of 100
              percentage: parseFloat(percentage.toFixed(1)), // keep original percentage for compatibility
              questionText: `Evaluation question covering the core principles of ${topic}.`
            };
          }).filter((t) => t.percentage < 70 || t.failurePercentage >= 30);

          // Build post payload
          const payload = {
            fileName: file.name,
            totalStudents,
            averageScore: globalAveragePercentage,
            maxScore: maxScoreTotal,
            students: parsedStudents,
            questionPerformance,
            weakTopics
          };

          // Send to API
          const response = await axios.post(`${API_BASE_URL}/quizzes/upload`, payload);

          setFeedback({
            type: 'success',
            message: response.data.message || 'Quiz CSV parsed and results synchronized!'
          });

          // Reload items
          await fetchQuizzes();
          await refreshStats();
        } catch (err: any) {
          console.error(err);
          setFeedback({
            type: 'error',
            message: err.message || 'Error processing CSV file configuration.'
          });
        } finally {
          setProcessing(false);
        }
      },
      error: (error) => {
        setFeedback({
          type: 'error',
          message: `CSV parsing error: ${error.message}`
        });
        setProcessing(false);
      }
    });
  };

  // isDemo toggle is read from settings context if needed

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-800">Quiz Results</h1>
        <p className="text-sm text-slate-500 mt-1">
          Upload student grades CSV files. The analyzer evaluates averages to pinpoint gaps in understanding.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* CSV Uploader & Sample Instructions */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft lg:col-span-1 space-y-6 h-fit">
          <h2 className="text-base font-bold text-slate-800 pb-3 border-b border-slate-100 flex items-center space-x-2">
            <UploadCloud className="h-5 w-5 text-primary" />
            <span>Upload Results CSV</span>
          </h2>

          <div className="border-2 border-dashed border-slate-200 hover:border-accent/50 transition-all rounded-xl p-8 text-center bg-slate-50/50 cursor-pointer relative">
            <input
              type="file"
              accept=".csv"
              onChange={handleCsvUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <FileSpreadsheet className="h-10 w-10 text-slate-400 mx-auto mb-3" />
            <span className="text-xs font-semibold text-slate-700 block">
              {processing ? 'Analyzing CSV Fields...' : 'Select or drop CSV here'}
            </span>
            <span className="text-[10px] text-slate-400 block mt-1">Spreadsheets up to 5MB</span>
          </div>

          {feedback && (
            <div
              className={`p-3.5 rounded-xl text-xs font-semibold flex items-center space-x-2 border ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200/60'
                  : 'bg-red-50 text-red-800 border-red-200/60'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
              ) : (
                <AlertTriangle className="h-4.5 w-4.5 text-red-500 shrink-0" />
              )}
              <span className="truncate">{feedback.message}</span>
            </div>
          )}

          {/* CSV File Structure Guide */}
          <div className="bg-slate-50 p-4 border border-slate-200/60 rounded-xl space-y-3.5 text-xs text-slate-600">
            <span className="font-extrabold text-slate-800 flex items-center space-x-1">
              <TrendingUp className="h-4 w-4 text-primary" />
              <span>Required CSV Headers Mapping</span>
            </span>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Format your spreadsheet with student name as the first column, followed by evaluation scores (0 to 10 points) under specific topic column headings:
            </p>
            <pre className="p-2 bg-slate-900 text-white rounded-md text-[9px] font-mono leading-tight select-all">
              Student Name,State Render Side-Effects,Context API Performance Optimization
              Alice Johnson,9,4
              Bob Smith,3,2
            </pre>
          </div>
        </div>

        {/* Aggregate statistics and details */}
        <div className="lg:col-span-2 space-y-8">
          {/* History selection toolbar if multiple files */}
          {quizzes.length > 1 && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-soft flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Select Assessment Batch:</span>
              <select
                value={activeQuizId || ''}
                onChange={(e) => setActiveQuizId(e.target.value)}
                className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 p-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {quizzes.map((q) => (
                  <option key={q._id} value={q._id}>
                    {q.fileName} ({new Date(q.uploadedAt).toLocaleDateString()})
                  </option>
                ))}
              </select>
            </div>
          )}

          {activeQuiz ? (
            <div className="space-y-8">
              {/* Analytics metrics summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {/* Score */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft flex items-center space-x-4">
                  <div className="bg-primary/10 p-3 rounded-xl">
                    <Award className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Average Score</span>
                    <span className="text-xl font-extrabold text-slate-800 block">{activeQuiz.averageScore.toFixed(1)}%</span>
                  </div>
                </div>

                {/* Submissions */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft flex items-center space-x-4">
                  <div className="bg-accent/10 p-3 rounded-xl">
                    <Users className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Student Count</span>
                    <span className="text-xl font-extrabold text-slate-800 block">{activeQuiz.totalStudents}</span>
                  </div>
                </div>

                {/* Weak topics count */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft flex items-center space-x-4">
                  <div className="bg-red-50 p-3 rounded-xl border border-red-100">
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Weak Topics</span>
                    <span className="text-xl font-extrabold text-slate-800 block text-red-500">{activeQuiz.weakTopics.length}</span>
                  </div>
                </div>
              </div>

              {/* Topic level scorecard with progress bar */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
                <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center space-x-2">
                  <BookOpen className="h-4.5 w-4.5 text-primary" />
                  <span>Topic-wise Class Performance</span>
                </h3>

                <div className="space-y-5">
                  {activeQuiz.questionPerformance.map((perf, idx) => {
                    const isWeak = perf.percentage < 70;
                    return (
                      <div key={idx} className="space-y-1.5">
                        <div className="flex justify-between items-start text-xs font-semibold">
                          <div className="space-y-0.5">
                            <span className="text-slate-800 block">{perf.topic}</span>
                            <span className="text-[10px] text-slate-400 font-medium block">{perf.questionText}</span>
                          </div>
                          <div className="text-right">
                            <span className={`font-bold block ${isWeak ? 'text-red-500' : 'text-slate-700'}`}>
                              {perf.percentage}%
                            </span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">
                              Avg: {perf.averageScore}/10 pts
                            </span>
                          </div>
                        </div>
                        {/* Progress Bar background */}
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200/30">
                          <div
                            style={{ width: `${perf.percentage}%` }}
                            className={`h-full rounded-full transition-all duration-500 ${
                              isWeak ? 'bg-red-500' : 'bg-emerald-500'
                            }`}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Individual Student Scores List */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
                <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center space-x-2">
                  <Users className="h-4.5 w-4.5 text-accent" />
                  <span>Student Rankings & Performance</span>
                </h3>

                <div className="overflow-hidden border border-slate-100 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 font-bold uppercase text-[10px] text-slate-500 border-b border-slate-100">
                        <th className="py-2.5 px-4">Student Name</th>
                        <th className="py-2.5 px-4">Total Score</th>
                        <th className="py-2.5 px-4">Percentage</th>
                        <th className="py-2.5 px-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-600">
                      {activeQuiz.students.map((student, idx) => {
                        const failed = student.percentage < 70;
                        return (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="py-2.5 px-4 font-semibold text-slate-700">{student.studentName}</td>
                            <td className="py-2.5 px-4 font-medium">{student.score} pts</td>
                            <td className="py-2.5 px-4">{student.percentage}%</td>
                            <td className="py-2.5 px-4 text-right">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border inline-block ${
                                  failed
                                    ? 'bg-red-50 text-red-700 border-red-200/40'
                                    : 'bg-emerald-50 text-emerald-700 border-emerald-200/40'
                                }`}
                              >
                                {failed ? 'Needs Review' : 'Proficient'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-slate-400 shadow-soft text-xs">
              No quiz data active. Please upload a student assessment CSV to see analytics reports.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizResults;
