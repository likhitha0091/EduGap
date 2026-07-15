import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// API base URL
export const API_BASE_URL = 'http://localhost:5000/api';

export interface WorkflowStats {
  courseUploaded: boolean;
  quizUploaded: boolean;
  weakTopicsDetected: boolean;
  analysisCompleted: boolean;
  bridgeNotesGenerated: boolean;
  quizGenerated: boolean;
}

export interface Stats {
  coursesCount: number;
  quizzesCount: number;
  averageScore: number;
  weakTopicsCount: number;
  latestWeakTopics: string[];
  workflow: WorkflowStats;
}

export interface Settings {
  MONGODB_URI: string;
  GEMINI_API_KEY: string;
  PINECONE_API_KEY: string;
  PINECONE_INDEX: string;
  DEMO_MODE: boolean;
}

interface AppContextType {
  stats: Stats;
  settings: Settings | null;
  servicesStatus: { db: boolean; gemini: boolean; pinecone: boolean } | null;
  loadingStats: boolean;
  refreshStats: () => Promise<void>;
  refreshSettings: () => Promise<void>;
  updateSettingsState: (newSettings: Settings) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stats, setStats] = useState<Stats>({
    coursesCount: 0,
    quizzesCount: 0,
    averageScore: 0,
    weakTopicsCount: 0,
    latestWeakTopics: [],
    workflow: {
      courseUploaded: false,
      quizUploaded: false,
      weakTopicsDetected: false,
      analysisCompleted: false,
      bridgeNotesGenerated: false,
      quizGenerated: false
    }
  });

  const [settings, setSettings] = useState<Settings | null>(null);
  const [servicesStatus, setServicesStatus] = useState<{ db: boolean; gemini: boolean; pinecone: boolean } | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  const refreshStats = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/dashboard/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  const refreshSettings = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/settings`);
      setSettings(response.data.rawSettings);
      setServicesStatus(response.data.status);
    } catch (error) {
      console.error('Error fetching configuration settings:', error);
    }
  };

  const updateSettingsState = (newSettings: Settings) => {
    setSettings(newSettings);
  };

  // Load stats and settings on mount
  useEffect(() => {
    refreshStats();
    refreshSettings();
    
    // Poll stats every 15 seconds to keep sidebar synced
    const interval = setInterval(refreshStats, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <AppContext.Provider
      value={{
        stats,
        settings,
        servicesStatus,
        loadingStats,
        refreshStats,
        refreshSettings,
        updateSettingsState
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
