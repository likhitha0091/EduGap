import { getSettings, getServicesStatus, saveSettings } from '../config/settings.js';

export const getSettingsData = async (req, res, next) => {
  try {
    const settings = getSettings();
    const status = getServicesStatus();

    // Send values but mask keys slightly for cleaner visual display if desired
    const maskedSettings = {
      MONGODB_URI: settings.MONGODB_URI,
      GEMINI_API_KEY: settings.GEMINI_API_KEY ? `${settings.GEMINI_API_KEY.slice(0, 6)}...${settings.GEMINI_API_KEY.slice(-4)}` : '',
      PINECONE_API_KEY: settings.PINECONE_API_KEY ? `${settings.PINECONE_API_KEY.slice(0, 6)}...${settings.PINECONE_API_KEY.slice(-4)}` : '',
      PINECONE_INDEX: settings.PINECONE_INDEX,
      DEMO_MODE: settings.DEMO_MODE
    };

    res.status(200).json({
      settings: maskedSettings,
      rawSettings: settings, // We can also provide raws for form editing on localhost
      status
    });
  } catch (err) {
    next(err);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const { MONGODB_URI, GEMINI_API_KEY, PINECONE_API_KEY, PINECONE_INDEX, DEMO_MODE } = req.body;
    
    // Resolve key strings: if key is masked e.g. "AIzaSy...abcd", and matches current settings, don't update it.
    const current = getSettings();
    const updatedSettings = {
      MONGODB_URI: MONGODB_URI || '',
      GEMINI_API_KEY: (GEMINI_API_KEY && GEMINI_API_KEY.includes('...')) ? current.GEMINI_API_KEY : (GEMINI_API_KEY || ''),
      PINECONE_API_KEY: (PINECONE_API_KEY && PINECONE_API_KEY.includes('...')) ? current.PINECONE_API_KEY : (PINECONE_API_KEY || ''),
      PINECONE_INDEX: PINECONE_INDEX || 'edugap',
      DEMO_MODE: DEMO_MODE === true || DEMO_MODE === 'true'
    };

    const status = await saveSettings(updatedSettings);

    const maskedSettings = {
      MONGODB_URI: updatedSettings.MONGODB_URI,
      GEMINI_API_KEY: updatedSettings.GEMINI_API_KEY ? `${updatedSettings.GEMINI_API_KEY.slice(0, 6)}...${updatedSettings.GEMINI_API_KEY.slice(-4)}` : '',
      PINECONE_API_KEY: updatedSettings.PINECONE_API_KEY ? `${updatedSettings.PINECONE_API_KEY.slice(0, 6)}...${updatedSettings.PINECONE_API_KEY.slice(-4)}` : '',
      PINECONE_INDEX: updatedSettings.PINECONE_INDEX,
      DEMO_MODE: updatedSettings.DEMO_MODE
    };

    res.status(200).json({
      message: 'Configuration updated and services re-initialized.',
      settings: maskedSettings,
      status
    });
  } catch (err) {
    next(err);
  }
};
