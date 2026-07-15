import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SETTINGS_FILE_PATH = path.join(__dirname, 'settings.json');

// Memory cache for active settings and clients
let currentSettings = {
  MONGODB_URI: '',
  GEMINI_API_KEY: '',
  PINECONE_API_KEY: '',
  PINECONE_INDEX: 'edugap',
  DEMO_MODE: true // Start in demo mode by default to ensure out of box functionality
};

let servicesStatus = {
  db: false,
  gemini: false,
  pinecone: false
};

// Client instances
let geminiClient = null;
let pineconeClient = null;

// Read settings from disk or env
export const loadSettings = () => {
  try {
    if (fs.existsSync(SETTINGS_FILE_PATH)) {
      const data = fs.readFileSync(SETTINGS_FILE_PATH, 'utf8');
      const saved = JSON.parse(data);
      currentSettings = { ...currentSettings, ...saved };
    } else {
      // Fallback to process.env
      currentSettings.MONGODB_URI = process.env.MONGODB_URI || '';
      currentSettings.GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
      currentSettings.PINECONE_API_KEY = process.env.PINECONE_API_KEY || '';
      currentSettings.PINECONE_INDEX = process.env.PINECONE_INDEX || 'edugap';
      currentSettings.DEMO_MODE = process.env.DEMO_MODE === 'true' || (process.env.DEMO_MODE === undefined && !currentSettings.MONGODB_URI);
    }
  } catch (err) {
    console.error('Error reading settings file:', err);
  }
  return currentSettings;
};

// Initialize clients based on current settings
export const initializeServices = async () => {
  loadSettings();
  const { MONGODB_URI, GEMINI_API_KEY, PINECONE_API_KEY, DEMO_MODE } = currentSettings;

  console.log(`[EduGap] Initializing services. Demo Mode: ${DEMO_MODE}`);

  if (DEMO_MODE) {
    servicesStatus = { db: true, gemini: true, pinecone: true };
    console.log('[EduGap] Services initialized in DEMO MODE.');
    return servicesStatus;
  }

  // 1. Initialize MongoDB
  if (MONGODB_URI) {
    try {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
      await mongoose.connect(MONGODB_URI);
      servicesStatus.db = true;
      console.log('[EduGap] MongoDB connected successfully.');
    } catch (err) {
      console.error('[EduGap] MongoDB connection failed:', err.message);
      servicesStatus.db = false;
    }
  } else {
    servicesStatus.db = false;
  }

  // 2. Initialize Gemini API
  if (GEMINI_API_KEY) {
    try {
      geminiClient = new GoogleGenerativeAI(GEMINI_API_KEY);
      // Simple verification call with model list (or dummy check)
      servicesStatus.gemini = true;
      console.log('[EduGap] Gemini API client configured.');
    } catch (err) {
      console.error('[EduGap] Gemini API configuration failed:', err.message);
      servicesStatus.gemini = false;
      geminiClient = null;
    }
  } else {
    servicesStatus.gemini = false;
    geminiClient = null;
  }

  // 3. Initialize Pinecone
  if (PINECONE_API_KEY) {
    try {
      pineconeClient = new Pinecone({ apiKey: PINECONE_API_KEY });
      servicesStatus.pinecone = true;
      console.log('[EduGap] Pinecone client configured.');
    } catch (err) {
      console.error('[EduGap] Pinecone configuration failed:', err.message);
      servicesStatus.pinecone = false;
      pineconeClient = null;
    }
  } else {
    servicesStatus.pinecone = false;
    pineconeClient = null;
  }

  return servicesStatus;
};

// Save settings to disk and reinitialize services
export const saveSettings = async (newSettings) => {
  try {
    currentSettings = { ...currentSettings, ...newSettings };
    // Cast DEMO_MODE to boolean
    currentSettings.DEMO_MODE = currentSettings.DEMO_MODE === true || currentSettings.DEMO_MODE === 'true';
    
    fs.writeFileSync(SETTINGS_FILE_PATH, JSON.stringify(currentSettings, null, 2), 'utf8');
    console.log('[EduGap] Settings saved to disk.');
    
    return await initializeServices();
  } catch (err) {
    console.error('[EduGap] Error saving settings:', err);
    throw err;
  }
};

// Getters
export const getSettings = () => currentSettings;
export const getServicesStatus = () => servicesStatus;
export const getGemini = () => {
  if (currentSettings.DEMO_MODE) return null;
  return geminiClient;
};
export const getPinecone = () => {
  if (currentSettings.DEMO_MODE) return null;
  return pineconeClient;
};
