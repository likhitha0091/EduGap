import { BridgeNotes, Analysis } from '../models/schemas.js';
import { generateBridgeNotes as aiGenerateBridgeNotes } from '../services/aiService.js';
import { getSettings } from '../config/settings.js';
import * as mockService from '../services/mockService.js';
import { findLatest, saveDoc } from '../utils/dbFallback.js';

export const generateNotes = async (req, res, next) => {
  try {
    const isDemo = getSettings().DEMO_MODE;
    const latestAnalysis = await findLatest(Analysis, 'analyses');

    if (!latestAnalysis && !isDemo) {
      return res.status(400).json({ error: 'Please run AI analysis before generating bridge notes.' });
    }

    const analysisId = latestAnalysis ? latestAnalysis._id : mockService.mockAnalysis._id;
    const weakTopics = latestAnalysis ? latestAnalysis.weakTopics : mockService.mockAnalysis.weakTopics;
    const improvedContent = latestAnalysis ? latestAnalysis.improvedContent : mockService.mockAnalysis.improvedContent;

    console.log('[EduGap Bridge Notes Controller] Generating ELI5 notes...');
    const notesContent = await aiGenerateBridgeNotes(weakTopics, improvedContent);

    const bridgeNotes = new BridgeNotes({
      analysisId: latestAnalysis ? latestAnalysis._id : null,
      notes: notesContent
    });

    const savedNotes = await saveDoc(bridgeNotes, 'bridgeNotes');
    console.log('[EduGap Bridge Notes Controller] Notes generated and saved.');

    res.status(200).json(savedNotes);
  } catch (err) {
    next(err);
  }
};

export const getLatestNotes = async (req, res, next) => {
  try {
    const isDemo = getSettings().DEMO_MODE;
    const notes = await findLatest(BridgeNotes, 'bridgeNotes');

    if (!notes && isDemo) {
      return res.status(200).json(mockService.mockBridgeNotes);
    }

    if (!notes) {
      return res.status(404).json({ error: 'No bridge notes found. Click Generate Bridge Notes to start.' });
    }

    res.status(200).json(notes);
  } catch (err) {
    next(err);
  }
};
