import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import axios from 'axios';
import { API_BASE_URL } from '../context/AppContext';
import {
  BookOpen,
  BarChart3,
  AlertTriangle,
  Cpu,
  ArrowRight,
  Upload,
  Play,
  CheckCircle,
  TrendingUp,
  Sparkles,
  Info
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const { stats, refreshStats, settings } = useApp();
  const navigate = useNavigate();
  const [analyzing, setAnalyzing] = React.useState(false);

  const handleRunAnalysis = async () => {
    setAnalyzing(true);
    try {
      await axios.post(`${API_BASE_URL}/analysis/analyze`);
      await axios.post(`${API_BASE_URL}/bridge-notes/generate`);
      await axios.post(`${API_BASE_URL}/remedial-quiz/generate`);
      await refreshStats();
      navigate('/analysis');
    } catch (err) {
      console.error('Error running quick analysis:', err);
    } finally {
      setAnalyzing(false);
    }
  };

  const workflow = stats.workflow;
  const isDemo = settings?.DEMO_MODE ?? true;

  const timelineSteps = [
    { label: 'Upload PDF', done: workflow.courseUploaded, desc: 'Provide syllabus texts' },
    { label: 'Upload CSV', done: workflow.quizUploaded, desc: 'Input quiz marks' },
    { label: 'Detect Weak Topics', done: workflow.weakTopicsDetected, desc: 'Flag low averages' },
    { label: 'Retrieve course (RAG)', done: workflow.analysisCompleted, desc: 'Pinecone vectors lookup' },
    { label: 'AI Critique', done: workflow.analysisCompleted, desc: 'Gemini checks gaps' },
    { label: 'Generate Bridge Notes', done: workflow.bridgeNotesGenerated, desc: 'ELI5 summaries' },
    { label: 'Generate Remedial Quiz', done: workflow.quizGenerated, desc: '5 MCQ evaluation' }
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-sidebar to-[#1E293B] rounded-3xl p-8 text-white relative overflow-hidden shadow-lg border border-slate-800">
        {/* Background gradient shapes */}
        <div className="absolute right-0 top-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute left-1/3 bottom-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl -ml-20 -mb-20"></div>
        
        <div className="max-w-2xl relative z-10 space-y-4">
          <div className="inline-flex items-center space-x-1.5 bg-primary/20 text-primary-light px-3 py-1 rounded-full text-xs font-semibold border border-primary/20">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>EduGap AI Optimizer</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Welcome to EduGap 👋
          </h1>
          <p className="text-slate-300 text-sm font-medium leading-relaxed">
            EduGap is an AI-driven educational framework that automatically connects course materials with student quiz performance to find gaps. RAG embeddings vector searches retrieve missing conceptual explanations, generating ELI5 Bridge Notes and Remedial MCQs to improve understanding.
          </p>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Course Materials */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft flex items-center space-x-4">
          <div className="bg-primary/10 p-3.5 rounded-xl border border-primary/10">
            <BookOpen className="h-6 w-6 text-primary" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-textSec uppercase tracking-wider block">Course Materials</span>
            <span className="text-2xl font-extrabold text-slate-800 block mt-0.5">{stats.coursesCount}</span>
            <span className="text-[10px] text-emerald-500 font-bold flex items-center mt-0.5">
              {stats.coursesCount > 0 ? 'Documents Active' : 'Waiting for Upload'}
            </span>
          </div>
        </div>

        {/* Card 2: Quiz Results */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft flex items-center space-x-4">
          <div className="bg-accent/10 p-3.5 rounded-xl border border-accent/10">
            <BarChart3 className="h-6 w-6 text-accent" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-textSec uppercase tracking-wider block">Student Quizzes</span>
            <span className="text-2xl font-extrabold text-slate-800 block mt-0.5">{stats.quizzesCount}</span>
            <span className="text-[10px] text-textSec font-bold block mt-0.5">
              Avg Score: <strong className="text-primary font-bold">{stats.averageScore.toFixed(1)}%</strong>
            </span>
          </div>
        </div>

        {/* Card 3: Weak Topics */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft flex items-center space-x-4">
          <div className="bg-red-50 p-3.5 rounded-xl border border-red-100">
            <AlertTriangle className="h-6 w-6 text-red-500" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-textSec uppercase tracking-wider block">Weak Topics</span>
            <span className="text-2xl font-extrabold text-slate-800 block mt-0.5">{stats.weakTopicsCount}</span>
            <span className="text-[10px] text-red-500 font-bold block mt-0.5">
              {stats.weakTopicsCount > 0 ? 'Remediation Required' : 'All Topics Stable'}
            </span>
          </div>
        </div>

        {/* Card 4: AI Status */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft flex items-center space-x-4">
          <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-100">
            <Cpu className="h-6 w-6 text-emerald-500" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-textSec uppercase tracking-wider block">AI Framework</span>
            <span className="text-sm font-extrabold text-slate-800 block mt-1 uppercase tracking-tight">
              {isDemo ? 'Demo Mode active' : 'Live API Active'}
            </span>
            <span className="text-[10px] text-emerald-500 font-bold flex items-center mt-0.5">
              Gemini & Pinecone
            </span>
          </div>
        </div>
      </div>

      {/* Quick Actions & Workflow Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4 lg:col-span-1">
          <h2 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center space-x-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <span>Quick Actions</span>
          </h2>
          <div className="space-y-3.5 pt-1">
            <Link
              to="/course-material"
              className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-100 hover:border-slate-200 rounded-xl transition-all group"
            >
              <div className="flex items-center space-x-3">
                <BookOpen className="h-4.5 w-4.5 text-primary" />
                <span className="text-xs font-semibold text-slate-700">Upload Course Material</span>
              </div>
              <Upload className="h-4 w-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <Link
              to="/quiz-results"
              className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-100 hover:border-slate-200 rounded-xl transition-all group"
            >
              <div className="flex items-center space-x-3">
                <BarChart3 className="h-4.5 w-4.5 text-accent" />
                <span className="text-xs font-semibold text-slate-700">Upload Quiz Results</span>
              </div>
              <Upload className="h-4 w-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <button
              onClick={handleRunAnalysis}
              disabled={analyzing}
              className="w-full flex items-center justify-between p-3.5 bg-primary/5 hover:bg-primary/10 border border-primary/15 hover:border-primary/25 rounded-xl transition-all group disabled:opacity-50"
            >
              <div className="flex items-center space-x-3">
                <Play className="h-4.5 w-4.5 text-primary" />
                <span className="text-xs font-bold text-primary">{analyzing ? 'Analyzing...' : 'Run Full Analysis'}</span>
              </div>
              <ArrowRight className="h-4 w-4 text-primary group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Workflow Timeline */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft lg:col-span-2 space-y-4">
          <h2 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center space-x-2">
            <TrendingUp className="h-4 w-4 text-accent" />
            <span>Workflow Timeline</span>
          </h2>

          <div className="pt-2 relative pl-4 border-l border-slate-100 space-y-6">
            {timelineSteps.map((step, idx) => (
              <div key={idx} className="relative flex items-start space-x-4">
                {/* Dot */}
                <div
                  className={`absolute -left-[25px] top-1 h-[18px] w-[18px] rounded-full border-4 flex items-center justify-center ${
                    step.done
                      ? 'bg-emerald-500 border-white ring-2 ring-emerald-500/10'
                      : 'bg-white border-slate-200 ring-2 ring-slate-100'
                  }`}
                >
                  {step.done && <CheckCircle className="h-2 w-2 text-white fill-white" />}
                </div>

                <div className="flex-1">
                  <span
                    className={`text-xs font-bold ${
                      step.done ? 'text-slate-800' : 'text-slate-400'
                    }`}
                  >
                    {step.label}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">{step.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Application Overview */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-4">
        <h2 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center space-x-2">
          <Info className="h-4.5 w-4.5 text-slate-500" />
          <span>EduGap RAG Architecture Overview</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          <div className="space-y-2">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs font-bold text-slate-700 flex items-center space-x-2">
              <span className="bg-primary/10 text-primary h-5 w-5 rounded-full flex items-center justify-center">1</span>
              <span>Vector Ingest Pipeline</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed pl-1">
              Course text extracted from PDF is broken into smart, sliding overlapping semantic chunks. Using Gemini text-embedding models, vectors are generated and indexed directly in Pinecone database.
            </p>
          </div>

          <div className="space-y-2">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs font-bold text-slate-700 flex items-center space-x-2">
              <span className="bg-accent/10 text-accent h-5 w-5 rounded-full flex items-center justify-center">2</span>
              <span>Quiz Aggregator</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed pl-1">
              Student CSV records are parsed dynamically. The system maps scores to specific questions, averages total marks, and identifies areas with performance under 70% as gaps or weak topics.
            </p>
          </div>

          <div className="space-y-2">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs font-bold text-slate-700 flex items-center space-x-2">
              <span className="bg-emerald-50 text-emerald-600 h-5 w-5 rounded-full flex items-center justify-center">3</span>
              <span>RAG Analysis & Remediation</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed pl-1">
              Using the identified weak topics, RAG query vector searches search Pinecone for relevant course text. Chunks are sent to Gemini to analyze coverage gaps, producing ELI5 study notes and tailored MCQ quizzes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
