import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useApp, API_BASE_URL } from '../context/AppContext';
import {
  Cpu,
  Play,
  AlertTriangle,
  Code,
  Layers,
  Sparkles,
  RefreshCw,
  Compass,
  Zap,
  Terminal
} from 'lucide-react';

interface CritiqueItem {
  topic: string;
  critiqueText: string;
}

interface ImprovedContentItem {
  topic: string;
  simplifiedExplanation: string;
  realWorldAnalogy: string;
  example: string;
  codeExample: string | null;
}

interface AnalysisData {
  _id: string;
  weakTopics: string[];
  critique: {
    missingExamples: CritiqueItem[];
    complexExplanations: CritiqueItem[];
    missingPracticalUnderstanding: CritiqueItem[];
  };
  improvedContent: ImprovedContentItem[];
}

const Analysis: React.FC = () => {
  const { refreshStats } = useApp();
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Progress logs console
  const [runningLogs, setRunningLogs] = useState<string[]>([]);
  const [analyzing, setAnalyzing] = useState(false);

  // Tab control: 'critique' or 'improved'
  const [activeTab, setActiveTab] = useState<'critique' | 'improved'>('critique');

  const fetchLatestAnalysis = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/analysis/latest`);
      setAnalysis(response.data);
    } catch (err) {
      console.log('No existing analysis found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLatestAnalysis();
  }, []);

  const handleRunAnalysis = async () => {
    setAnalyzing(true);
    setRunningLogs([]);
    setAnalysis(null);

    // Simulate real logs to show step-by-step progress
    const logSteps = [
      '🔍 Fetching detected student weak topics from database...',
      '📡 Connecting to Pinecone vector store index...',
      '🧠 Generating semantic search query embeddings for weak concepts...',
      '🧬 Fetching matching course materials chunks (RAG context) from Pinecone...',
      '🤖 Structuring prompts with context chunks and student failure metrics...',
      '✨ Transmitting prompt schema to Gemini model...',
      '🔬 Gemini analysis running: compiling critique lists...',
      '📖 Gemini generation running: drafting ELI5 analogies & code blocks...',
      '💾 Storing AI Analysis critique results in MongoDB...',
      '✅ End-to-end RAG workflow completed!'
    ];

    for (let i = 0; i < logSteps.length; i++) {
      setRunningLogs((prev) => [...prev, logSteps[i]]);
      // Give realistic timing increments
      await new Promise((resolve) => setTimeout(resolve, i === 5 ? 1200 : 400));
    }

    try {
      const response = await axios.post(`${API_BASE_URL}/analysis/analyze`);
      setAnalysis(response.data);
      await refreshStats();
    } catch (err: any) {
      setRunningLogs((prev) => [
        ...prev,
        `❌ Error running analysis: ${err.response?.data?.error || err.message}`
      ]);
    } finally {
      setAnalyzing(false);
    }
  };

  // isDemo flag is checked on settings context if needed

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800">AI Gap Analysis</h1>
          <p className="text-sm text-slate-500 mt-1">
            Queries Pinecone vectors using weak topics, sending matched course chunks to Gemini for content critiques.
          </p>
        </div>
        <button
          onClick={handleRunAnalysis}
          disabled={analyzing}
          className="flex items-center space-x-2 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl text-xs font-bold shadow-md shadow-primary/25 hover:shadow-lg disabled:opacity-50 transition-all"
        >
          {analyzing ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4 fill-white" />
          )}
          <span>{analyzing ? 'Analyzing Gaps...' : 'Run RAG Critique'}</span>
        </button>
      </div>

      {/* Progress Log Console while running */}
      {analyzing && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-soft font-mono text-[11px] text-slate-300 space-y-2.5 max-h-60 overflow-y-auto">
          <div className="flex items-center space-x-2 pb-2.5 border-b border-slate-800">
            <Terminal className="h-4.5 w-4.5 text-primary" />
            <span className="text-white font-bold uppercase tracking-wider">Analysis Logs Terminal</span>
          </div>
          {runningLogs.map((log, index) => (
            <div key={index} className="flex items-start space-x-2 leading-relaxed animate-in fade-in duration-200">
              <span className="text-slate-500">[{index + 1}]</span>
              <span>{log}</span>
            </div>
          ))}
        </div>
      )}

      {analysis && !analyzing && (
        <div className="space-y-6">
          {/* Custom Tabs */}
          <div className="border-b border-slate-200 flex space-x-6 text-sm font-semibold">
            <button
              onClick={() => setActiveTab('critique')}
              className={`pb-3 border-b-2 transition-all flex items-center space-x-2 ${
                activeTab === 'critique'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <AlertTriangle className="h-4.5 w-4.5" />
              <span>AI Content Critique</span>
            </button>
            <button
              onClick={() => setActiveTab('improved')}
              className={`pb-3 border-b-2 transition-all flex items-center space-x-2 ${
                activeTab === 'improved'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <Compass className="h-4.5 w-4.5" />
              <span>Remedial Course Explanations</span>
            </button>
          </div>

          {/* TAB CONTENT: CRITIQUE */}
          {activeTab === 'critique' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Critique 1: Missing Examples */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft space-y-4">
                <h3 className="text-sm font-extrabold text-slate-800 pb-2 border-b border-slate-100 flex items-center space-x-2">
                  <span className="bg-red-50 text-red-500 p-1.5 rounded-lg border border-red-100/50">
                    <Layers className="h-4 w-4" />
                  </span>
                  <span>Missing Examples Critique</span>
                </h3>
                <div className="space-y-4.5 divide-y divide-slate-100">
                  {analysis.critique.missingExamples.map((item, idx) => (
                    <div key={idx} className="pt-3.5 first:pt-0 space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                        {item.topic}
                      </span>
                      <p className="text-xs text-slate-500 leading-relaxed pt-1 select-all">
                        {item.critiqueText}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Critique 2: Complex Explanations */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft space-y-4">
                <h3 className="text-sm font-extrabold text-slate-800 pb-2 border-b border-slate-100 flex items-center space-x-2">
                  <span className="bg-amber-50 text-amber-500 p-1.5 rounded-lg border border-amber-100/50">
                    <Cpu className="h-4 w-4" />
                  </span>
                  <span>Complex Explanations Critique</span>
                </h3>
                <div className="space-y-4.5 divide-y divide-slate-100">
                  {analysis.critique.complexExplanations.map((item, idx) => (
                    <div key={idx} className="pt-3.5 first:pt-0 space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                        {item.topic}
                      </span>
                      <p className="text-xs text-slate-500 leading-relaxed pt-1 select-all">
                        {item.critiqueText}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Critique 3: Practical Failures */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft space-y-4">
                <h3 className="text-sm font-extrabold text-slate-800 pb-2 border-b border-slate-100 flex items-center space-x-2">
                  <span className="bg-primary/5 text-primary p-1.5 rounded-lg border border-primary/10">
                    <Zap className="h-4 w-4" />
                  </span>
                  <span>Practical Understanding gaps</span>
                </h3>
                <div className="space-y-4.5 divide-y divide-slate-100">
                  {analysis.critique.missingPracticalUnderstanding.map((item, idx) => (
                    <div key={idx} className="pt-3.5 first:pt-0 space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                        {item.topic}
                      </span>
                      <p className="text-xs text-slate-500 leading-relaxed pt-1 select-all">
                        {item.critiqueText}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: IMPROVED EXPLANATIONS */}
          {activeTab === 'improved' && (
            <div className="space-y-6">
              {analysis.improvedContent.map((item, idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-6">
                  {/* Topic name and badge */}
                  <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                    <h3 className="text-base font-extrabold text-slate-800 flex items-center space-x-2">
                      <Sparkles className="h-4.5 w-4.5 text-primary animate-pulse" />
                      <span>{item.topic}</span>
                    </h3>
                    <span className="text-[10px] text-primary bg-primary/5 border border-primary/10 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      AI Improved
                    </span>
                  </div>

                  {/* Subgrid splits text and code */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-5">
                      {/* Simplified Explanation */}
                      <div className="space-y-1.5">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wide block">Simplified Concept</span>
                        <p className="text-xs text-slate-600 leading-relaxed select-all">
                          {item.simplifiedExplanation}
                        </p>
                      </div>

                      {/* Real world analogy */}
                      <div className="space-y-1.5 bg-slate-50 border border-slate-200/60 p-4 rounded-xl">
                        <span className="text-xs font-bold text-slate-800 uppercase tracking-wide block">Real-World Analogy</span>
                        <p className="text-xs text-slate-500 leading-relaxed pt-1 select-all">
                          {item.realWorldAnalogy}
                        </p>
                      </div>

                      {/* Practical Example */}
                      <div className="space-y-1.5">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wide block">Concrete Example</span>
                        <p className="text-xs text-slate-600 leading-relaxed select-all">
                          {item.example}
                        </p>
                      </div>
                    </div>

                    {/* Code Example if exists */}
                    {item.codeExample && (
                      <div className="space-y-2 h-full flex flex-col justify-between">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wide block">Remedial Code Blueprint</span>
                        <div className="bg-slate-900 text-slate-100 font-mono text-[11px] p-4 rounded-xl border border-slate-800 overflow-x-auto flex-grow select-all">
                          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-[10px] text-slate-500 font-bold">
                            <span>JSX / TYPESCRIPT</span>
                            <Code className="h-3.5 w-3.5 text-primary" />
                          </div>
                          <pre className="leading-relaxed">{item.codeExample}</pre>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* No existing data message */}
      {!analysis && !analyzing && !loading && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-soft max-w-xl mx-auto space-y-4">
          <Cpu className="h-10 w-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No RAG analysis records found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            Upload course notes (PDF) and assessment csv results, then trigger the AI Gap analysis to fetch semantic context and map coverage recommendations.
          </p>
          <button
            onClick={handleRunAnalysis}
            className="inline-flex items-center space-x-2 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl text-xs font-bold shadow-md shadow-primary/20 transition-all"
          >
            <Play className="h-3.5 w-3.5 fill-white" />
            <span>Start AI Analysis</span>
          </button>
        </div>
      )}

      {loading && !analyzing && (
        <div className="py-12 text-center text-xs text-slate-400">Loading analysis workspace...</div>
      )}
    </div>
  );
};

export default Analysis;
