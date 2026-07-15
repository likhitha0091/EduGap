import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';

// Pages
import Dashboard from './pages/Dashboard';
import CourseMaterial from './pages/CourseMaterial';
import QuizResults from './pages/QuizResults';
import Analysis from './pages/Analysis';
import BridgeNotes from './pages/BridgeNotes';
import RemedialQuiz from './pages/RemedialQuiz';
import Settings from './pages/Settings';

const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/course-material" element={<CourseMaterial />} />
            <Route path="/quiz-results" element={<QuizResults />} />
            <Route path="/analysis" element={<Analysis />} />
            <Route path="/bridge-notes" element={<BridgeNotes />} />
            <Route path="/remedial-quiz" element={<RemedialQuiz />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </Layout>
      </Router>
    </AppProvider>
  );
};

export default App;
