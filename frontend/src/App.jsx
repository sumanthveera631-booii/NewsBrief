import { Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import ArticlePage from './pages/ArticlePage';
import QuizPage from './pages/QuizPage';
import RevisionPage from './pages/RevisionPage';
import SearchPage from './pages/SearchPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';

import AppLayout from './components/AppLayout';

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/onboarding" element={<OnboardingPage />} />
      
      {/* Protected routes wrapped in the responsive AppLayout */}
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="/revision" element={<RevisionPage />} />
        <Route path="/bookmarks" element={<ProfilePage defaultTab="bookmarks" />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
      
      {/* Article has a specific full width layout */}
      <Route path="/article/:id" element={<ArticlePage />} />

      {/* Admin dashboard */}
      <Route path="/admin" element={<AdminPage />} />
    </Routes>
  );
}

export default App;
