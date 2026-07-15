import React from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Brain,
  LayoutDashboard,
  BookOpen,
  BarChart3,
  Cpu,
  FileText,
  Settings as SettingsIcon,
  CheckCircle2,
  Circle,
  Sparkles,
  GraduationCap
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const { stats } = useApp();
  const { workflow } = stats;

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Course Material', path: '/course-material', icon: BookOpen },
    { name: 'Quiz Results', path: '/quiz-results', icon: BarChart3 },
    { name: 'AI Analysis', path: '/analysis', icon: Cpu },
    { name: 'Bridge Notes', path: '/bridge-notes', icon: FileText },
    { name: 'Remedial Quiz', path: '/remedial-quiz', icon: GraduationCap },
    { name: 'Settings', path: '/settings', icon: SettingsIcon },
  ];

  const workflowSteps = [
    { label: 'Course Uploaded', active: workflow.courseUploaded },
    { label: 'Quiz Uploaded', active: workflow.quizUploaded },
    { label: 'Weak Topics Detected', active: workflow.weakTopicsDetected },
    { label: 'AI Analysis Completed', active: workflow.analysisCompleted },
    { label: 'Bridge Notes Generated', active: workflow.bridgeNotesGenerated },
    { label: 'Quiz Generated', active: workflow.quizGenerated },
  ];

  return (
    <aside className="w-64 bg-sidebar text-slate-300 flex flex-col h-screen fixed left-0 top-0 z-20 border-r border-slate-800">
      {/* Top Brand Logo */}
      <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
        <div className="bg-primary/20 p-2 rounded-xl border border-primary/30">
          <Brain className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="font-extrabold text-white text-lg tracking-tight leading-none flex items-center">
            EduGap
          </h1>
          <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block mt-1">
            AI Learning Intelligence
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group text-sm font-medium ${
                  isActive
                    ? 'bg-primary text-white shadow-lg shadow-primary/20'
                    : 'hover:bg-slate-800 hover:text-white text-slate-400'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0 transition-transform group-hover:scale-110" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}

        {/* Workflow Progress Sidebar Widget */}
        <div className="pt-6 mt-6 border-t border-slate-800">
          <h2 className="text-[11px] font-bold text-slate-500 uppercase tracking-widest px-4 mb-4">
            Workflow Progress
          </h2>
          <div className="space-y-3 px-4">
            {workflowSteps.map((step, idx) => (
              <div key={idx} className="flex items-center space-x-3 text-xs">
                {step.active ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 text-slate-600 shrink-0" />
                )}
                <span className={`${step.active ? 'text-slate-200 font-medium' : 'text-slate-500'}`}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40 text-center">
        <div className="flex items-center justify-center space-x-1.5 text-xs text-slate-500 mb-1">
          <span>Version 1.0</span>
          <span className="text-slate-700">•</span>
          <span className="flex items-center text-primary-light font-medium bg-primary/10 px-1.5 py-0.5 rounded-md">
            <Sparkles className="h-3 w-3 mr-1 text-primary animate-pulse" />
            Gemini AI
          </span>
        </div>
        <p className="text-[9px] text-slate-600">Powered by Gemini & Pinecone</p>
      </div>
    </aside>
  );
};

export default Sidebar;
