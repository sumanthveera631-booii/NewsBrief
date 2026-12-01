import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, CheckCircle, Sparkles, Clock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAppStore } from '../store/appStore';
import { apiFetch } from '../utils/api';

export default function OnboardingPage() {
  const { status, update } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const { setExamPreference } = useAppStore();

  const [exam, setExam] = useState('UPSC');
  const [level, setLevel] = useState('Beginner');
  const [goal, setGoal] = useState(15);

  useEffect(() => {
    if (status === 'unauthenticated') {
      navigate('/login');
    }
  }, [status, navigate]);

  if (status !== 'authenticated') return null;

  const handleNext = () => setStep((prev) => Math.min(3, prev + 1));
  const handleBack = () => setStep((prev) => Math.max(1, prev - 1));

  const handleComplete = async () => {
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/user/onboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examPreference: exam,
          prepLevel: level,
          dailyGoal: Number(goal),
        }),
      });

      if (res.ok) {
        setExamPreference(exam);
        await update();
        navigate('/dashboard');
      } else {
        console.error('Failed to submit onboarding details');
      }
    } catch (err) {
      console.error('Error during onboarding submission:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const steps = [
    {
      title: 'Target Examination',
      subtitle: 'Select your active syllabus focus to curate and score relevant articles.',
      content: (
        <div className="space-y-3.5">
          {[
            { id: 'UPSC', title: 'UPSC Civil Services', desc: 'Detailed coverage of Indian Polity, Economy, History, and current policy reviews.' },
            { id: 'BANKING', title: 'Banking (RBI Grade B / SBI)', desc: 'Heavy emphasis on banking regulations, monetary policy, and macro economy briefs.' },
            { id: 'SSC', title: 'SSC CGL & Govt Exams', desc: 'Focus on national achievements, general awareness, appointments, and quick briefs.' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setExam(item.id)}
              className={`w-full min-h-[72px] p-5 text-left rounded-xl border transition-colors cursor-pointer ${
                exam === item.id
                  ? 'border-[#C85A32] bg-[#C85A32]/15'
                  : 'border-[#36332E] bg-[#181715] hover:border-[#4A453E]'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-serif font-bold text-base sm:text-lg text-[#EFECE6]">{item.title}</span>
                {exam === item.id ? (
                  <CheckCircle className="w-5 h-5 text-[#C85A32] shrink-0" />
                ) : (
                  <div className="w-5 h-5 rounded-full border border-[#36332E] shrink-0" />
                )}
              </div>
              <p className="text-xs text-[#8E8980] leading-relaxed">{item.desc}</p>
            </button>
          ))}
        </div>
      )
    },
    {
      title: 'Preparation Level',
      subtitle: 'Helps the AI system fine-tune the complexity of generated summaries and MCQs.',
      content: (
        <div className="space-y-3.5">
          {[
            { id: 'Beginner', title: 'Beginner', desc: 'Just starting out. AI explanations will be simple and focus on core concepts.' },
            { id: 'Intermediate', title: 'Intermediate', desc: 'Comfortable with basics. Summaries assume some prior syllabus knowledge.' },
            { id: 'Advanced', title: 'Advanced', desc: 'Deep revision mode. Content will include critical linkages and analytical briefs.' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLevel(item.id)}
              className={`w-full min-h-[72px] p-5 text-left rounded-xl border transition-colors cursor-pointer ${
                level === item.id
                  ? 'border-[#C85A32] bg-[#C85A32]/15'
                  : 'border-[#36332E] bg-[#181715] hover:border-[#4A453E]'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-serif font-bold text-base sm:text-lg text-[#EFECE6]">{item.title}</span>
                {level === item.id ? (
                  <CheckCircle className="w-5 h-5 text-[#C85A32] shrink-0" />
                ) : (
                  <div className="w-5 h-5 rounded-full border border-[#36332E] shrink-0" />
                )}
              </div>
              <p className="text-xs text-[#8E8980] leading-relaxed">{item.desc}</p>
            </button>
          ))}
        </div>
      )
    },
    {
      title: 'Daily Study Goal',
      subtitle: 'Setting realistic goals builds consistency streaks. Start small, finish big.',
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {[15, 30, 60].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setGoal(mins)}
                className={`py-5 px-3 rounded-xl border text-center transition-colors cursor-pointer ${
                  goal === mins
                    ? 'border-[#C85A32] bg-[#C85A32]/15'
                    : 'border-[#36332E] bg-[#181715] hover:border-[#4A453E]'
                }`}
              >
                <Clock className={`w-7 h-7 mx-auto mb-2.5 ${goal === mins ? 'text-[#C85A32]' : 'text-[#8E8980]'}`} />
                <span className="block font-extrabold text-2xl text-[#EFECE6]">{mins}</span>
                <span className="text-xs text-[#8E8980] font-medium">Min / Day</span>
              </button>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-[#181715] border border-[#36332E] flex gap-3 text-xs text-[#8E8980] items-start">
            <ShieldCheck className="w-5 h-5 text-[#6D9F71] shrink-0" />
            <div>
              <span className="font-bold text-[#EFECE6] block mb-1">Consistency Streak Shield</span>
              Completing just one summary or quiz attempt per day keeps your daily streak active and locks in XP multipliers.
            </div>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen w-full bg-[#181715] text-[#D2CEC6] flex items-center justify-center p-4 sm:p-6 overflow-x-hidden">
      <div className="w-full sm:w-[600px] flex flex-col gap-5">
        <div className="flex justify-between items-center px-2">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#C85A32]/15 text-[#C85A32]">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="text-xs uppercase tracking-widest text-[#D4A359] font-bold">Personalized Onboarding</span>
          </div>
          <span className="text-xs text-[#8E8980] font-bold">Step {step} of 3</span>
        </div>

        <div className="w-full h-1.5 bg-[#23211E] rounded-full overflow-hidden border border-[#36332E]">
          <div className="h-full bg-[#C85A32] transition-all duration-300" style={{ width: `${(step / 3) * 100}%` }} />
        </div>

        <div className="p-6 md:p-8 rounded-2xl neo-card flex flex-col min-h-[440px] justify-between">
          <div>
            <h2 className="text-2xl font-serif font-bold text-[#EFECE6] mb-1">
              {steps[step - 1].title}
            </h2>
            <p className="text-xs text-[#8E8980] leading-relaxed mb-6">
              {steps[step - 1].subtitle}
            </p>
            {steps[step - 1].content}
          </div>

          <div className="flex justify-between gap-4 mt-8 pt-6 border-t border-[#36332E]">
            {step > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                disabled={submitting}
                className="min-h-[40px] px-5 py-2.5 rounded-lg neo-btn flex items-center gap-2 font-bold text-sm cursor-pointer disabled:opacity-50"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="min-h-[40px] px-6 py-2.5 rounded-lg neo-btn-accent flex items-center gap-2 font-extrabold text-sm cursor-pointer"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleComplete}
                disabled={submitting}
                className="min-h-[40px] px-6 py-2.5 rounded-lg neo-btn-accent flex items-center gap-2 font-extrabold text-sm cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Setting Profile...' : 'Complete Account'} <CheckCircle className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
