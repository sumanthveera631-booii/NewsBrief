import { useState } from 'react';
import { X, Play } from 'lucide-react';

const DEMO_STEPS = [
  {
    title: 'Set Your Goal',
    desc: 'Choose between 15m, 30m, or 60m daily reading targets.'
  },
  {
    title: 'Daily Briefings',
    desc: 'Read highly compressed, exam-focused news summaries.'
  },
  {
    title: 'Test & Revise',
    desc: 'Take MCQs and use AI-generated flashcards for spaced repetition.'
  }
];

export default function WatchDemoModal({ isOpen, onClose }) {
  const [activeStep, setActiveStep] = useState(0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#181715]/85 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full sm:w-[540px] neo-card-elevated p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#C85A32]/15 flex items-center justify-center border border-[#C85A32]/40">
              <Play className="w-4 h-4 text-[#C85A32] fill-[#C85A32] ml-0.5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-[#EFECE6]">How to use NewsBrief</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[40px] min-w-[40px] p-2 rounded-lg bg-[#181715] border border-[#36332E] hover:border-[#4A453E] transition-colors text-[#EFECE6] cursor-pointer flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setActiveStep((prev) => (prev + 1) % DEMO_STEPS.length)}
          className="w-full aspect-video rounded-xl bg-[#181715] border border-[#36332E] mb-5 flex flex-col items-center justify-center relative overflow-hidden group cursor-pointer px-6 text-center"
        >
          <div className="w-12 h-12 rounded-full bg-[#23211E] border border-[#36332E] flex items-center justify-center group-hover:border-[#C85A32] transition-colors">
            <span className="font-extrabold text-lg text-[#D4A359]">{activeStep + 1}</span>
          </div>
          <span className="mt-4 font-serif font-bold text-base text-[#EFECE6]">{DEMO_STEPS[activeStep].title}</span>
          <span className="mt-1 text-xs text-[#D2CEC6] max-w-xs leading-relaxed">{DEMO_STEPS[activeStep].desc}</span>
          <span className="mt-3 text-[10px] uppercase tracking-wider font-bold text-[#C85A32]">
            Click to preview next step
          </span>
        </button>

        <div className="space-y-2.5 mb-6">
          {DEMO_STEPS.map((step, idx) => (
            <button
              key={step.title}
              type="button"
              onClick={() => setActiveStep(idx)}
              className={`w-full min-h-[40px] text-left flex items-start gap-3 p-3 rounded-lg border transition-colors cursor-pointer ${
                activeStep === idx
                  ? 'border-[#C85A32] bg-[#C85A32]/15'
                  : 'border-[#36332E] bg-[#181715] hover:border-[#4A453E]'
              }`}
            >
              <div className="w-6 h-6 rounded-md bg-[#23211E] flex items-center justify-center mt-0.5 shrink-0 border border-[#36332E]">
                <span className="text-xs font-bold text-[#EFECE6]">{idx + 1}</span>
              </div>
              <div>
                <h4 className="font-bold text-sm text-[#EFECE6]">{step.title}</h4>
                <p className="text-xs text-[#8E8980] mt-0.5 leading-relaxed">{step.desc}</p>
              </div>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] py-3 rounded-xl neo-btn-accent font-extrabold text-sm tracking-wide cursor-pointer"
        >
          Got it, let&apos;s start
        </button>
      </div>
    </div>
  );
}
