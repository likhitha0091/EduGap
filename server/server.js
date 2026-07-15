import express from 'express';
import cors from 'cors';
import { initializeServices } from './config/settings.js';

// Route imports
import dashboardRoutes from './routes/dashboardRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import quizRoutes from './routes/quizRoutes.js';
import analysisRoutes from './routes/analysisRoutes.js';
import bridgeNotesRoutes from './routes/bridgeNotesRoutes.js';
import remedialQuizRoutes from './routes/remedialQuizRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend Vite development server (usually on port 5173)
app.use(cors({
  origin: '*', // For local demonstration, open CORS is robust
  credentials: true
}));

// Request body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Attach API Routes
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/bridge-notes', bridgeNotesRoutes);
app.use('/api/remedial-quiz', remedialQuizRoutes);
app.use('/api/settings', settingsRoutes);

// Root Ping Route
app.get('/ping', (req, res) => {
  res.status(200).json({ status: 'healthy', app: 'EduGap API Server' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[EduGap Express Error Handler]:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error'
  });
});

// Initialize DB and AI Clients, then listen
const startServer = async () => {
  try {
    const status = await initializeServices();
    console.log(`[EduGap] Service statuses: MongoDB=${status.db}, Gemini=${status.gemini}, Pinecone=${status.pinecone}`);
    
    app.listen(PORT, () => {
      console.log(`🚀 EduGap API Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Critical: Failed to initialize server services:', err);
    process.exit(1);
  }
};

startServer();
