import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, BookOpen, Brain, Award, Flame, Play, ArrowRight, Check, Zap } from 'lucide-react';
import WatchDemoModal from '../components/WatchDemoModal';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { status } = useAuth();
  const navigate = useNavigate();
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  const handleStartLearning = () => {
    if (status === 'authenticated') {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  const handleExploreFeatures = () => {
    const el = document.getElementById('features-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#181715] text-[#D2CEC6] flex flex-col justify-between selection:bg-[#C85A32]/30 overflow-x-hidden">
      <header className="sticky top-0 z-40 w-full px-4 sm:px-6 lg:px-10 py-4 glass-panel border-b flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-lg bg-[#C85A32] flex items-center justify-center">
            <span className="font-serif font-bold text-xl text-[#EFECE6]">N</span>
          </div>
          <span className="font-serif font-bold text-xl tracking-tight text-[#EFECE6]">
            News<span className="text-[#C85A32]">Brief</span>
          </span>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={handleExploreFeatures}
            className="hidden sm:inline-flex min-h-[40px] items-center px-3 text-sm font-semibold text-[#8E8980] hover:text-[#EFECE6] transition-colors cursor-pointer"
          >
            Features
          </button>
          {status === 'authenticated' ? (
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="min-h-[40px] px-5 py-2 text-sm font-extrabold rounded-lg neo-btn-accent cursor-pointer"
            >
              Go to Dashboard
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="min-h-[40px] px-5 py-2 text-sm font-bold rounded-lg neo-btn cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 w-full flex flex-col items-center justify-center text-center px-4 sm:px-6 lg:px-10 py-12 md:py-20 z-10">
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#23211E] border border-[#36332E] text-[#D4A359] text-xs font-bold uppercase tracking-wider mb-6">
          <Sparkles className="w-3.5 h-3.5 text-[#C85A32]" /> Daily Editorial Exam Intelligence
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold leading-[1.12] mb-6 text-[#EFECE6]">
          Master Current Affairs<br />
          <span className="text-[#C85A32]">In 15 Seconds Flat.</span>
        </h1>

        <p className="text-base sm:text-lg font-serif text-[#D2CEC6] max-w-2xl leading-relaxed mb-10">
          The AI-powered, gamified learning companion for UPSC, Banking, and SSC CGL exams. Multi-mode summaries, interactive active recall quizzes, and automated revision loops.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full sm:w-auto mb-16">
          <button
            type="button"
            onClick={handleStartLearning}
            className="w-full sm:w-auto min-h-[44px] px-8 py-3.5 text-sm font-extrabold rounded-xl neo-btn-accent flex items-center justify-center gap-2 cursor-pointer"
          >
            START LEARNING <ArrowRight className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setIsDemoOpen(true)}
            className="w-full sm:w-auto min-h-[44px] px-8 py-3.5 text-sm font-bold rounded-xl neo-btn flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current text-[#D4A359]" /> WATCH DEMO
          </button>
        </div>

        <section id="features-section" className="w-full pt-14 border-t border-[#36332E] scroll-mt-24">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-4xl font-serif font-bold mb-3 text-[#EFECE6]">Engineered For Top Aspirants</h2>
            <p className="text-[#8E8980] text-sm sm:text-base max-w-xl mx-auto">
              Everything you need to digest daily briefs, pass validation quizzes, and master long-term retention.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="h-full p-6 rounded-2xl neo-card text-left flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#C85A32]/15 border border-[#C85A32]/40 flex items-center justify-center text-[#C85A32] mb-4">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-serif font-bold text-[#EFECE6] mb-2">15-Sec Summaries</h3>
                <p className="text-sm font-serif text-[#D2CEC6] leading-relaxed">
                  Toggle dynamically between bulleted points, 100-word summaries, or deep dives depending on your focus and time available.
                </p>
              </div>
              <div className="mt-5 text-xs font-bold text-[#C85A32] flex items-center gap-1.5">
                Kindle focus-mode reader <Zap className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="h-full p-6 rounded-2xl neo-card text-left flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#D4A359]/15 border border-[#D4A359]/40 flex items-center justify-center text-[#D4A359] mb-4">
                  <Brain className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-serif font-bold text-[#EFECE6] mb-2">Gamified Active Recall</h3>
                <p className="text-sm font-serif text-[#D2CEC6] leading-relaxed">
                  Flashcard quizzes generated from daily news. Earn XP, maintain daily streaks, and learn with interactive explanations.
                </p>
              </div>
              <div className="mt-5 text-xs font-bold text-[#D4A359] flex items-center gap-1.5">
                Audio cues &amp; confetti validation <Flame className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="h-full p-6 rounded-2xl neo-card text-left flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#6D9F71]/15 border border-[#6D9F71]/40 flex items-center justify-center text-[#6D9F71] mb-4">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-serif font-bold text-[#EFECE6] mb-2">Intelligent Revision</h3>
                <p className="text-sm font-serif text-[#D2CEC6] leading-relaxed">
                  Automatically schedules articles for daily, weekly, and monthly recall reviews. Build streaks and unlock exam-ready badges.
                </p>
              </div>
              <div className="mt-5 text-xs font-bold text-[#6D9F71] flex items-center gap-1.5">
                Systematic Spaced Repetition <Check className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="w-full py-8 px-6 text-center text-xs text-[#8E8980] border-t border-[#36332E] bg-[#23211E]">
        <p>© 2026 NewsBrief Inc. All rights reserved. Designed for elite academic focus.</p>
      </footer>

      <WatchDemoModal isOpen={isDemoOpen} onClose={() => setIsDemoOpen(false)} />
    </div>
  );
}
