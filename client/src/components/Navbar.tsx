import React from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Search, Bell, AlertCircle } from 'lucide-react';

const Navbar: React.FC = () => {
  const location = useLocation();
  const { settings } = useApp();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'Dashboard';
      case '/course-material':
        return 'Course Material';
      case '/quiz-results':
        return 'Quiz Results';
      case '/analysis':
        return 'AI Analysis';
      case '/bridge-notes':
        return 'Bridge Notes';
      case '/settings':
        return 'Settings';
      default:
        return 'EduGap';
    }
  };

  const isDemoMode = settings?.DEMO_MODE ?? true;

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
      {/* Page Title */}
      <div className="flex items-center space-x-4">
        <h2 className="text-xl font-bold text-slate-800">{getPageTitle()}</h2>
        
        {/* Demo Mode Alert Banner */}
        {isDemoMode && (
          <div className="flex items-center space-x-1 bg-amber-50 text-amber-700 px-3 py-1 rounded-full text-xs font-semibold border border-amber-200/60 shadow-sm">
            <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
            <span>Demo Mode (Mocking AI)</span>
          </div>
        )}
      </div>

      {/* Right Navbar Controls */}
      <div className="flex items-center space-x-6">
        {/* Mock Search Box */}
        <div className="relative w-64 hidden md:block">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search resources..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-slate-400"
            disabled
          />
        </div>

        {/* Action Icons */}
        <button className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-colors">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-primary rounded-full ring-2 ring-white"></span>
        </button>

        {/* Profile Avatar */}
        <div className="flex items-center space-x-3 pl-4 border-l border-slate-200">
          <div className="text-right">
            <span className="text-xs font-semibold text-slate-700 block">Instructor Account</span>
            <span className="text-[10px] text-slate-400 font-medium block">Lead Faculty</span>
          </div>
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white font-bold text-sm shadow-md ring-2 ring-primary/10">
            IN
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
