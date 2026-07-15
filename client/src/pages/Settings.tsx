import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useApp, API_BASE_URL } from '../context/AppContext';
import { 
  Save, 
  Settings as SettingsIcon, 
  Server, 
  Sparkles, 
  Database, 
  CheckCircle, 
  XCircle, 
  HelpCircle,
  RefreshCw
} from 'lucide-react';

const Settings: React.FC = () => {
  const { settings, servicesStatus, refreshSettings, refreshStats } = useApp();
  
  const [mongoUri, setMongoUri] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [pineconeKey, setPineconeKey] = useState('');
  const [pineconeIndex, setPineconeIndex] = useState('edugap');
  const [demoMode, setDemoMode] = useState(true);
  
  const [loading, setLoading] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Sync settings when context loads
  useEffect(() => {
    if (settings) {
      setMongoUri(settings.MONGODB_URI || '');
      setGeminiKey(settings.GEMINI_API_KEY || '');
      setPineconeKey(settings.PINECONE_API_KEY || '');
      setPineconeIndex(settings.PINECONE_INDEX || 'edugap');
      setDemoMode(settings.DEMO_MODE);
    }
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    
    try {
      const response = await axios.post(`${API_BASE_URL}/settings`, {
        MONGODB_URI: mongoUri,
        GEMINI_API_KEY: geminiKey,
        PINECONE_API_KEY: pineconeKey,
        PINECONE_INDEX: pineconeIndex,
        DEMO_MODE: demoMode
      });
      
      await refreshSettings();
      await refreshStats();
      
      setFeedback({
        type: 'success',
        message: response.data.message || 'Configuration updated successfully!'
      });
    } catch (err: any) {
      console.error(err);
      setFeedback({
        type: 'error',
        message: err.response?.data?.error || 'Failed to update configuration settings.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async () => {
    setTestingConnection(true);
    setFeedback(null);
    try {
      await refreshSettings();
      setFeedback({
        type: 'success',
        message: 'Services check complete! Review connection states below.'
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: 'Could not fetch connectivity states from server.'
      });
    } finally {
      setTestingConnection(false);
    }
  };

  const isDemo = demoMode;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Intro Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800">System Settings</h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure database connectivity, AI API models, and data vector indexes.
          </p>
        </div>
        <button
          onClick={handleTestConnection}
          disabled={testingConnection}
          className="flex items-center space-x-2 px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold shadow-sm transition-all disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${testingConnection ? 'animate-spin' : ''}`} />
          <span>Check Connection</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Settings Form Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft lg:col-span-2 space-y-6">
          <div className="flex items-center space-x-3 pb-4 border-b border-slate-100">
            <SettingsIcon className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold text-slate-800">API Credentials & Endpoints</h2>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            {/* Demo Mode Toggle */}
            <div className="bg-slate-50/50 border border-slate-200/60 p-4 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-sm font-semibold text-slate-800 block">Demo & Fallback Mode</span>
                <span className="text-xs text-slate-500 mt-0.5 block">
                  Uses preloaded local mock data to run the entire RAG pipeline offline. Disable to connect real keys.
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={demoMode}
                  onChange={(e) => setDemoMode(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>

            {/* MONGODB_URI */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
                <Database className="h-3.5 w-3.5 text-slate-400" />
                <span>MongoDB Connection URI</span>
              </label>
              <input
                type="text"
                value={mongoUri}
                onChange={(e) => setMongoUri(e.target.value)}
                placeholder="mongodb://localhost:27017/edugap"
                disabled={isDemo}
                className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all disabled:opacity-50 disabled:bg-slate-100"
              />
              <span className="text-[10px] text-slate-400">
                Local or Atlas MongoDB endpoint. Used to store course records, quiz scores, and generated summaries.
              </span>
            </div>

            {/* GEMINI_API_KEY */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
                <Sparkles className="h-3.5 w-3.5 text-slate-400" />
                <span>Gemini API Key</span>
              </label>
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder={settings?.GEMINI_API_KEY ? "••••••••••••••••••••••••••••" : "AIzaSy..."}
                disabled={isDemo}
                className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all disabled:opacity-50 disabled:bg-slate-100"
              />
              <span className="text-[10px] text-slate-400">
                API Key for Google Gemini. Used for text embeddings, content critique, and quiz MCQ generations.
              </span>
            </div>

            {/* PINECONE_API_KEY */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
                <Server className="h-3.5 w-3.5 text-slate-400" />
                <span>Pinecone API Key</span>
              </label>
              <input
                type="password"
                value={pineconeKey}
                onChange={(e) => setPineconeKey(e.target.value)}
                placeholder={settings?.PINECONE_API_KEY ? "••••••••••••••••••••••••••••" : "pcsk_..."}
                disabled={isDemo}
                className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all disabled:opacity-50 disabled:bg-slate-100"
              />
            </div>

            {/* PINECONE_INDEX */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
                <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
                <span>Pinecone Index Name</span>
              </label>
              <input
                type="text"
                value={pineconeIndex}
                onChange={(e) => setPineconeIndex(e.target.value)}
                placeholder="edugap"
                disabled={isDemo}
                className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all disabled:opacity-50 disabled:bg-slate-100"
              />
              <span className="text-[10px] text-slate-400">
                Index configured with 768 dimensions (or 1536) using Cosine distance metrics.
              </span>
            </div>

            {feedback && (
              <div
                className={`p-4 rounded-xl text-xs font-semibold flex items-center space-x-2 border ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200/60'
                    : 'bg-red-50 text-red-800 border-red-200/60'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}

            <div className="flex justify-end pt-3">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center space-x-2 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl text-xs font-bold shadow-md shadow-primary/20 hover:shadow-lg transition-all disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{loading ? 'Saving Settings...' : 'Save Configuration'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Integration Status Panel */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft space-y-6 h-fit">
          <div className="flex items-center space-x-3 pb-4 border-b border-slate-100">
            <Server className="h-5 w-5 text-accent" />
            <h2 className="text-base font-bold text-slate-800">Connection Status</h2>
          </div>

          <div className="space-y-5">
            {/* Status Item: MongoDB */}
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-slate-800 block">MongoDB Database</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Stores models & statistics</span>
              </div>
              <div className="flex items-center space-x-1">
                {servicesStatus?.db ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                    <span className="text-[10px] text-emerald-600 font-semibold uppercase">Connected</span>
                  </>
                ) : (
                  <>
                    <span className="h-2 w-2 rounded-full bg-slate-300"></span>
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">Offline</span>
                  </>
                )}
              </div>
            </div>

            {/* Status Item: Gemini */}
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Gemini API Service</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Calculates RAG & Bridge Notes</span>
              </div>
              <div className="flex items-center space-x-1">
                {servicesStatus?.gemini ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                    <span className="text-[10px] text-emerald-600 font-semibold uppercase">Connected</span>
                  </>
                ) : (
                  <>
                    <span className="h-2 w-2 rounded-full bg-slate-300"></span>
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">Offline</span>
                  </>
                )}
              </div>
            </div>

            {/* Status Item: Pinecone */}
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Pinecone Vector DB</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Retrieves context chunks</span>
              </div>
              <div className="flex items-center space-x-1">
                {servicesStatus?.pinecone ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                    <span className="text-[10px] text-emerald-600 font-semibold uppercase">Connected</span>
                  </>
                ) : (
                  <>
                    <span className="h-2 w-2 rounded-full bg-slate-300"></span>
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">Offline</span>
                  </>
                )}
              </div>
            </div>

            {/* Mode Banner */}
            <div className={`mt-6 p-4 rounded-xl border text-center ${
              isDemo 
                ? 'bg-amber-50/50 border-amber-200/50 text-amber-700' 
                : 'bg-emerald-50/50 border-emerald-200/50 text-emerald-700'
            }`}>
              <span className="text-xs font-extrabold block">
                {isDemo ? 'DEMO / SANDBOX MODE' : 'LIVE API INTEGRATION'}
              </span>
              <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                {isDemo 
                  ? 'Currently simulating all AI computations locally using high-fidelity pre-compiled models.'
                  : 'Connected directly to external AI databases. Executing live semantic chunk vectors and completions.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
