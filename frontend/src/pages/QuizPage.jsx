import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Sparkles, Award, CheckCircle, XCircle, Flame, ArrowRight, BookOpen, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAppStore, formatExamLabel } from '../store/appStore';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';

export default function QuizPage() {
  const { status, update } = useAuth();
  const navigate = useNavigate();
  const { examPreference } = useAppStore();

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [evaluated, setEvaluated] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  const [startTime, setStartTime] = useState(null);
  const [quizFinished, setQuizFinished] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [rewardsEarned, setRewardsEarned] = useState(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      navigate('/login');
    }
  }, [status, navigate]);

  const loadQuiz = () => {
    if (status !== 'authenticated') return;
    const targetExam = examPreference || 'UPSC';
    setLoading(true);
    setError(null);
    setQuizFinished(false);
    setSelectedIdx(null);
    setEvaluated(false);
    setCorrectCount(0);
    setCurrentIdx(0);
    setRewardsEarned(null);

    apiFetch(`/api/quiz/questions?exam=${targetExam}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load questions');
        return res.json();
      })
      .then((data) => {
        if (data.questions && data.questions.length > 0) {
          const validQuestions = data.questions.filter(
            (q) =>
              q.question &&
              Array.isArray(q.options) &&
              q.options.length >= 2 &&
              typeof q.correctAnswer === 'number' &&
              q.correctAnswer >= 0 &&
              q.explanation
          );
          if (validQuestions.length > 0) {
            setQuestions(validQuestions);
            setStartTime(Date.now());
          } else {
            setQuestions([]);
          }
        } else {
          setQuestions([]);
        }
      })
      .catch((err) => {
        setError('Could not compile quiz. Check your connection.');
        console.error('Quiz fetch error:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadQuiz();
  }, [status, examPreference]);

  const triggerAudioTone = (isSuccess) => {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      if (isSuccess) {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.38);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + 0.25);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      }
    } catch (e) {
      console.warn('Synth trigger failed:', e);
    }
  };

  const handleSelectOption = (idx) => {
    if (evaluated) return;
    setSelectedIdx(idx);
  };

  const handleEvaluate = () => {
    if (selectedIdx === null || evaluated) return;
    setEvaluated(true);
    const correct = selectedIdx === questions[currentIdx].correctAnswer;

    triggerAudioTone(correct);

    if (correct) {
      setCorrectCount((prev) => prev + 1);
      confetti({
        particleCount: 70,
        spread: 50,
        origin: { y: 0.75 }
      });
    }
  };

  const handleNext = () => {
    setSelectedIdx(null);
    setEvaluated(false);
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const handleClaimRewards = async () => {
    setClaiming(true);
    const elapsedSeconds = Math.round((Date.now() - startTime) / 1000);
    try {
      const res = await apiFetch('/api/quiz/attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          score: correctCount,
          totalQuestions: questions.length,
          completionTime: elapsedSeconds,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRewardsEarned({
          xp: data.xpAwarded,
          streak: data.streak,
          newBadges: data.newBadges || []
        });
        await update();
      }
    } catch (err) {
      console.error('Failed to log quiz attempt:', err);
    } finally {
      setClaiming(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-3 border-[#C85A32] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-[#8E8980] font-bold uppercase tracking-wider mt-3">Compiling Daily Quiz...</span>
      </div>
    );
  }

  return (
    <div className="page-shell flex-1 flex flex-col justify-center min-w-0">
      {error ? (
        <div className="p-8 rounded-2xl neo-card border border-[#D96B6B]/40 text-center flex flex-col items-center gap-3">
          <AlertCircle className="w-8 h-8 text-[#D96B6B]" />
          <p className="text-sm font-semibold text-[#EFECE6]">{error}</p>
          <button
            type="button"
            onClick={loadQuiz}
            className="min-h-[40px] mt-2 px-5 py-2 text-xs font-bold rounded-lg border border-[#D96B6B]/50 bg-[#D96B6B]/15 text-[#EFECE6] hover:bg-[#D96B6B]/25 transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : questions.length === 0 ? (
        <div className="p-10 rounded-2xl neo-card text-center flex flex-col items-center justify-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-[#181715] flex items-center justify-center border border-[#36332E]">
            <Brain className="w-7 h-7 text-[#C85A32]" />
          </div>
          <div>
            <h4 className="text-lg font-serif font-bold text-[#EFECE6]">No Quiz Today</h4>
            <p className="text-xs text-[#8E8980] max-w-md mx-auto mt-1.5 leading-relaxed">
              There are no current affairs MCQs logged for {formatExamLabel(examPreference)} in the last 7 days. Try reading articles or switching exam mode preferences first!
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="min-h-[40px] px-6 py-2.5 rounded-lg neo-btn-accent text-xs font-extrabold uppercase cursor-pointer"
          >
            Go to Briefings
          </button>
        </div>
      ) : !quizFinished ? (
        !questions[currentIdx] ? (
          <div className="p-8 rounded-2xl neo-card border border-[#D96B6B]/40 text-center flex flex-col items-center gap-3">
            <AlertCircle className="w-8 h-8 text-[#D96B6B]" />
            <p className="text-sm font-semibold text-[#EFECE6]">Could not compile quiz. Check your connection.</p>
            <button
              type="button"
              onClick={loadQuiz}
              className="min-h-[40px] mt-2 px-5 py-2 text-xs font-bold rounded-lg border border-[#D96B6B]/50 bg-[#D96B6B]/15 text-[#EFECE6] hover:bg-[#D96B6B]/25 transition-colors cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-6 w-full">
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2.5 bg-[#23211E] rounded-full overflow-hidden border border-[#36332E]">
                <div
                  className="h-full bg-[#C85A32] transition-all duration-300"
                  style={{ width: `${(currentIdx / questions.length) * 100}%` }}
                />
              </div>
              <span className="text-xs font-bold text-[#8E8980] font-mono shrink-0">
                {currentIdx + 1} / {questions.length}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#D4A359] flex items-center gap-1.5">
                <Flame className="w-4 h-4 fill-current" /> Streak Shield Engaged
              </span>
              <span className="text-xs font-bold text-[#8E8980]">XP Reward Level: Medium</span>
            </div>

            <div className="p-6 sm:p-8 rounded-2xl neo-card text-left">
              <span className="text-[11px] uppercase tracking-wider text-[#D4A359] font-extrabold block mb-2">
                Context: {questions[currentIdx].articleTitle}
              </span>
              <h3 className="text-lg sm:text-xl font-serif font-bold text-[#EFECE6] leading-snug mb-6 select-text">
                {questions[currentIdx].question}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {questions[currentIdx].options.map((option, idx) => {
                  const isSelected = selectedIdx === idx;
                  const isCorrect = idx === questions[currentIdx].correctAnswer;

                  let optionClass = 'border-[#36332E] bg-[#181715] text-[#D2CEC6] hover:border-[#4A453E]';

                  if (evaluated) {
                    if (isCorrect) {
                      optionClass = 'border-[#6D9F71] bg-[#6D9F71]/15 text-[#6D9F71]';
                    } else if (isSelected) {
                      optionClass = 'border-[#D96B6B] bg-[#D96B6B]/15 text-[#D96B6B]';
                    } else {
                      optionClass = 'border-[#36332E] bg-[#181715] text-[#8E8980]';
                    }
                  } else if (isSelected) {
                    optionClass = 'border-[#C85A32] bg-[#C85A32]/15 text-[#EFECE6]';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectOption(idx)}
                      disabled={evaluated}
                      className={`w-full min-h-[48px] p-4 rounded-xl text-left border transition-colors text-sm font-semibold flex items-center justify-between cursor-pointer ${optionClass}`}
                    >
                      <span>{option}</span>
                      {evaluated && isCorrect && <CheckCircle className="w-4 h-4 text-[#6D9F71] shrink-0 ml-2" />}
                      {evaluated && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-[#D96B6B] shrink-0 ml-2" />}
                    </button>
                  );
                })}
              </div>

              {evaluated && (
                <div className="mt-6 pt-5 border-t border-[#36332E]">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#D4A359] uppercase tracking-wider mb-2">
                    <BookOpen className="w-4 h-4" /> Explanation Brief
                  </div>
                  <p className="text-sm font-serif text-[#D2CEC6] leading-relaxed select-text">
                    {questions[currentIdx].explanation}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3">
              {!evaluated ? (
                <button
                  type="button"
                  onClick={handleEvaluate}
                  disabled={selectedIdx === null}
                  className={`min-h-[44px] px-7 py-2.5 rounded-xl font-extrabold text-xs uppercase flex items-center gap-2 transition-colors ${
                    selectedIdx !== null
                      ? 'neo-btn-accent cursor-pointer'
                      : 'bg-[#23211E] text-[#8E8980] border border-[#36332E] cursor-not-allowed opacity-60'
                  }`}
                >
                  Evaluate Answer
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-[44px] px-7 py-2.5 rounded-xl neo-btn-accent font-extrabold text-xs uppercase flex items-center gap-2 cursor-pointer"
                >
                  {currentIdx === questions.length - 1 ? 'Finish Quiz' : 'Next Question'} <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )
      ) : (
        <div className="p-8 rounded-2xl neo-card text-center flex flex-col items-center gap-6">
          <div className="w-16 h-16 rounded-full bg-[#C85A32]/15 flex items-center justify-center text-[#C85A32] border border-[#C85A32]/40">
            <Award className="w-8 h-8" />
          </div>

          <div>
            <h2 className="text-2xl font-serif font-bold text-[#EFECE6]">Daily Briefing Mastered!</h2>
            <p className="text-sm text-[#8E8980] mt-1">Excellent job on active recall. You are locking in the facts.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            <div className="p-4 rounded-xl bg-[#181715] border border-[#36332E]">
              <span className="text-xs text-[#8E8980] font-semibold uppercase tracking-wider block">Score Result</span>
              <span className="text-2xl font-black text-[#EFECE6] mt-1 block font-mono">
                {correctCount} / {questions.length}
              </span>
            </div>
            <div className="p-4 rounded-xl bg-[#181715] border border-[#36332E]">
              <span className="text-xs text-[#8E8980] font-semibold uppercase tracking-wider block">Accuracy Rate</span>
              <span className="text-2xl font-black text-[#6D9F71] mt-1 block font-mono">
                {Math.round((correctCount / questions.length) * 100)}%
              </span>
            </div>
          </div>

          {rewardsEarned ? (
            <div className="w-full p-5 rounded-xl bg-[#181715] border border-[#36332E] text-left space-y-3">
              <h4 className="text-xs font-extrabold uppercase text-[#D4A359] tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Rewards Awarded
              </h4>
              <div className="flex justify-between items-center text-sm text-[#EFECE6]">
                <span>XP Gained:</span>
                <span className="font-bold font-mono text-[#D4A359]">+{rewardsEarned.xp} XP</span>
              </div>
              <div className="flex justify-between items-center text-sm text-[#EFECE6]">
                <span>Current Study Streak:</span>
                <span className="font-bold font-mono text-[#D4A359] flex items-center gap-1">
                  <Flame className="w-4 h-4 fill-current text-[#D4A359]" /> {rewardsEarned.streak} Days
                </span>
              </div>
              {rewardsEarned.newBadges.length > 0 && (
                <div className="pt-2 border-t border-[#36332E]">
                  <span className="text-xs font-bold text-[#8E8980] block mb-1.5">Badges Unlocked:</span>
                  <div className="flex gap-2 flex-wrap">
                    {rewardsEarned.newBadges.map((badge, bIdx) => (
                      <span key={bIdx} className="px-2.5 py-1 rounded bg-[#D4A359]/15 border border-[#D4A359]/40 text-xs font-bold text-[#D4A359]">
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="w-full min-h-[44px] mt-2 py-3 neo-btn-accent text-xs font-extrabold uppercase rounded-xl cursor-pointer text-center flex items-center justify-center"
              >
                Return to Dashboard
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleClaimRewards}
              disabled={claiming}
              className="w-full min-h-[44px] py-3 neo-btn-accent font-extrabold text-sm uppercase rounded-xl cursor-pointer disabled:opacity-60"
            >
              {claiming ? 'Updating Database...' : 'Claim Study Rewards'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
