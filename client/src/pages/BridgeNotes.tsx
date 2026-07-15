import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useApp, API_BASE_URL } from '../context/AppContext';
import {
  FileText,
  Sparkles,
  Printer,
  CheckCircle,
  Play,
  Bookmark
} from 'lucide-react';

interface NoteItem {
  topic: string;
  title: string;
  content: string;
  bullets: string[];
  highlightedConcepts: string[];
}

interface BridgeNotesData {
  _id: string;
  notes: NoteItem[];
}

const BridgeNotes: React.FC = () => {
  const { refreshStats } = useApp();
  const [notesData, setNotesData] = useState<BridgeNotesData | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchLatestNotes = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/bridge-notes/latest`);
      setNotesData(response.data);
    } catch (err) {
      console.log('No existing bridge notes found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLatestNotes();
  }, []);

  const handleGenerateNotes = async () => {
    setGenerating(true);
    setFeedback(null);
    try {
      const response = await axios.post(`${API_BASE_URL}/bridge-notes/generate`);
      setNotesData(response.data);
      await refreshStats();
      setFeedback('Bridge notes successfully generated! Enjoy reading.');
    } catch (err: any) {
      console.error(err);
      setFeedback(err.response?.data?.error || 'Failed to generate bridge notes.');
    } finally {
      setGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300 print:bg-white print:text-black">
      {/* Intro Header (hide in print mode) */}
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800">Bridge Notes</h1>
          <p className="text-sm text-slate-500 mt-1">
            Personalized study guides created by Gemini in "Explain Like I'm Five" style to simplify weak topics.
          </p>
        </div>

        {notesData && (
          <div className="flex items-center space-x-3">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-2 px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold shadow-sm transition-all"
            >
              <Printer className="h-4 w-4" />
              <span>Print Guide</span>
            </button>
            <button
              onClick={handleGenerateNotes}
              disabled={generating}
              className="flex items-center space-x-2 px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-xl text-xs font-semibold shadow-md shadow-primary/20 transition-all disabled:opacity-50"
            >
              {generating ? (
                <Sparkles className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span>{generating ? 'Regenerating...' : 'Refresh Guide'}</span>
            </button>
          </div>
        )}
      </div>

      {feedback && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center space-x-2 print:hidden">
          <CheckCircle className="h-4 w-4 text-emerald-500" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Reading pane */}
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Fetching study guides...</div>
      ) : notesData ? (
        <div className="space-y-8">
          {notesData.notes.map((note, index) => (
            <article
              key={index}
              className="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-soft space-y-6 print:border-none print:shadow-none print:p-0"
            >
              {/* Header Title with highlight concepts */}
              <div className="space-y-3 pb-4 border-b border-slate-100 print:border-slate-300">
                <div className="flex items-center space-x-2 text-primary font-bold text-xs uppercase tracking-wider print:text-black">
                  <Bookmark className="h-4 w-4" />
                  <span>Weak Topic Review: {note.topic}</span>
                </div>
                <h2 className="text-xl md:text-2xl font-extrabold text-slate-800 print:text-black">{note.title}</h2>
              </div>

              {/* Simplified ELI5 Explanation text */}
              <div className="prose max-w-none text-xs text-slate-600 leading-relaxed space-y-4 print:text-black select-all">
                {note.content.split('\n\n').map((para, pIdx) => (
                  <p key={pIdx}>{para}</p>
                ))}
              </div>

              {/* Bullet Points takeaway cards */}
              <div className="bg-slate-50 border border-slate-200/60 p-5 rounded-xl space-y-3 print:bg-white print:border-slate-300">
                <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wide block">
                  💡 Key Takeaways & Rules
                </span>
                <ul className="space-y-2.5 text-xs text-slate-500 list-disc pl-4 print:text-black">
                  {note.bullets.map((bullet, bIdx) => (
                    <li key={bIdx} className="leading-relaxed select-all">
                      {bullet}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Tag concepts */}
              <div className="flex flex-wrap items-center gap-2 pt-2 print:hidden">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mr-2">
                  Highlighted Concepts:
                </span>
                {note.highlightedConcepts.map((concept, cIdx) => (
                  <span
                    key={cIdx}
                    className="text-[10px] font-bold text-accent bg-accent-light px-2.5 py-0.5 rounded-full border border-accent/10 hover:bg-accent/10 transition-colors cursor-help"
                  >
                    {concept}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-soft max-w-xl mx-auto space-y-4 print:hidden">
          <FileText className="h-10 w-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Bridge Notes Generated Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            Personalized ELI5 summaries require AI analysis first. Click the button below to initiate.
          </p>
          <button
            onClick={handleGenerateNotes}
            disabled={generating}
            className="inline-flex items-center space-x-2 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl text-xs font-bold shadow-md shadow-primary/20 transition-all disabled:opacity-50"
          >
            {generating ? (
              <Sparkles className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4 fill-white" />
            )}
            <span>{generating ? 'Generating Notes...' : 'Generate Bridge Notes'}</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default BridgeNotes;
